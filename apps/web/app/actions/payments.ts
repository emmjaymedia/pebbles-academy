"use server";

import { and, eq, gt, inArray } from "@/lib/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, s, randomToken } from "@/lib/db";
import { getUser, requireUser } from "@/lib/auth";
import { getCohort } from "@/lib/catalogue";

/**
 * Payments run in TEST mode: no money moves. The checkout UI is real; the provider
 * (Paystack / Flutterwave) is plugged into `confirmPayment` when keys are configured.
 */

function reference() {
  return `PB-${randomToken(6).replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase()}`;
}

export async function reserveSeatAction(form: FormData) {
  const slug = String(form.get("slug") ?? "");
  const user = await getUser();
  if (!user) redirect(`/signup?next=${encodeURIComponent(`/cohorts/${slug}`)}`);
  const cohort = await getCohort(slug);
  if (!cohort) redirect("/cohorts");

  const [existing] = await db
    .select()
    .from(s.cohortSeats)
    .where(
      and(
        eq(s.cohortSeats.cohortId, cohort.id),
        eq(s.cohortSeats.userId, user.id),
        inArray(s.cohortSeats.status, ["held", "paid", "waitlisted"]),
      ),
    )
    .limit(1);
  if (existing?.status === "paid") redirect(`/my-cohorts?seat=${existing.id}`);
  if (existing && (existing.status === "waitlisted" || (existing.heldUntil && existing.heldUntil > new Date())))
    redirect(existing.status === "waitlisted" ? "/my-cohorts" : `/checkout?cohort=${cohort.slug}`);

  if (cohort.seatsLeft === 0) {
    await db.insert(s.cohortSeats).values({ cohortId: cohort.id, userId: user.id, status: "waitlisted" });
    redirect("/my-cohorts?waitlisted=1");
  }
  await db.insert(s.cohortSeats).values({
    cohortId: cohort.id,
    userId: user.id,
    status: "held",
    heldUntil: new Date(Date.now() + 24 * 3600_000),
  });
  redirect(`/checkout?cohort=${cohort.slug}`);
}

export type PayState = { error?: string };

export async function payAction(_: PayState, form: FormData): Promise<PayState> {
  const user = await requireUser("/plans");
  const method = String(form.get("method") ?? "card") as "card" | "bank_transfer" | "ussd";
  const planId = form.get("plan") ? String(form.get("plan")) : null;
  const cohortSlug = form.get("cohort") ? String(form.get("cohort")) : null;
  const outcome = String(form.get("outcome") ?? "success"); // test-mode switch

  if (method === "card") {
    const number = String(form.get("cardNumber") ?? "").replace(/\s/g, "");
    if (!/^\d{12,19}$/.test(number)) return { error: "Enter the long number on the front of your card." };
    if (!/^\d{2}\s*\/\s*\d{2}$/.test(String(form.get("expiry") ?? ""))) return { error: "Enter the expiry date as MM / YY." };
    if (!/^\d{3,4}$/.test(String(form.get("cvv") ?? ""))) return { error: "Enter the 3-digit code on the back of your card." };
  }

  let amount = 0;
  let purpose = "";
  if (planId) {
    const [plan] = await db.select().from(s.plans).where(eq(s.plans.id, planId)).limit(1);
    if (!plan) return { error: "That plan isn’t available." };
    amount = plan.priceKobo;
    purpose = `subscription:${plan.id}`;
  } else if (cohortSlug) {
    const cohort = await getCohort(cohortSlug);
    if (!cohort) return { error: "That cohort isn’t available." };
    const [seat] = await db
      .select()
      .from(s.cohortSeats)
      .where(and(eq(s.cohortSeats.cohortId, cohort.id), eq(s.cohortSeats.userId, user.id), eq(s.cohortSeats.status, "held"), gt(s.cohortSeats.heldUntil, new Date())))
      .limit(1);
    if (!seat) return { error: "Your seat hold has expired. Go back and reserve again." };
    amount = cohort.priceKobo;
    purpose = `cohort:${cohort.id}`;
  } else return { error: "Nothing to pay for." };

  const ref = reference();
  const pending = method !== "card";
  const failed = outcome === "fail";
  await db.insert(s.payments).values({
    reference: ref,
    userId: user.id,
    purpose,
    amountKobo: amount,
    method,
    status: failed ? "failed" : pending ? "pending" : "succeeded",
    failureReason: failed ? "Declined by bank (test)" : null,
  });
  if (failed) redirect(`/checkout/failed?ref=${ref}`);
  if (!pending) await fulfil(ref);
  redirect(pending ? `/checkout/pending?ref=${ref}` : `/checkout/success?ref=${ref}`);
}

/** Marks a pending transfer/USSD payment as confirmed (test mode stands in for the provider webhook). */
export async function confirmPendingAction(form: FormData) {
  const user = await requireUser();
  const ref = String(form.get("ref") ?? "");
  const [p] = await db.select().from(s.payments).where(and(eq(s.payments.reference, ref), eq(s.payments.userId, user.id))).limit(1);
  if (!p) redirect("/plans");
  if (p.status === "pending") {
    await db.update(s.payments).set({ status: "succeeded", updatedAt: new Date() }).where(eq(s.payments.id, p.id));
    await fulfil(ref);
  }
  redirect(`/checkout/success?ref=${ref}`);
}

async function fulfil(ref: string) {
  const [p] = await db.select().from(s.payments).where(eq(s.payments.reference, ref)).limit(1);
  if (!p || p.status !== "succeeded") return;
  const [kind, id] = p.purpose.split(":");
  if (kind === "subscription" && id) {
    const [plan] = await db.select().from(s.plans).where(eq(s.plans.id, id)).limit(1);
    if (!plan) return;
    const end = new Date();
    end.setMonth(end.getMonth() + plan.intervalMonths);
    await db
      .update(s.subscriptions)
      .set({ status: "expired", updatedAt: new Date() })
      .where(and(eq(s.subscriptions.userId, p.userId), eq(s.subscriptions.status, "active")));
    await db.insert(s.subscriptions).values({ userId: p.userId, planId: plan.id, status: "active", currentPeriodEnd: end });
  } else if (kind === "cohort" && id) {
    await db
      .update(s.cohortSeats)
      .set({ status: "paid", updatedAt: new Date() })
      .where(and(eq(s.cohortSeats.cohortId, id), eq(s.cohortSeats.userId, p.userId), eq(s.cohortSeats.status, "held")));
  }
  revalidatePath("/", "layout");
}

export async function cancelSubscriptionAction() {
  const user = await requireUser("/settings/plan");
  await db
    .update(s.subscriptions)
    .set({ status: "cancelled", cancelAt: new Date(), updatedAt: new Date() })
    .where(and(eq(s.subscriptions.userId, user.id), eq(s.subscriptions.status, "active")));
  revalidatePath("/settings/plan");
  redirect("/settings/plan?cancelled=1");
}

export async function releaseSeatAction(form: FormData) {
  const user = await requireUser("/my-cohorts");
  const id = String(form.get("seat") ?? "");
  await db
    .update(s.cohortSeats)
    .set({ status: "released", updatedAt: new Date() })
    .where(and(eq(s.cohortSeats.id, id), eq(s.cohortSeats.userId, user.id), inArray(s.cohortSeats.status, ["held", "waitlisted"])));
  redirect("/my-cohorts");
}
