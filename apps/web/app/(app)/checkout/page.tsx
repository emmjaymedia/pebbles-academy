import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCohort, listPlans } from "@/lib/catalogue";
import { naira } from "@/lib/format";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; cohort?: string }> }) {
  await requireUser("/plans");
  const { plan: planId, cohort: cohortSlug } = await searchParams;
  let item: { label: string; amount: number; back: string; kind: "plan" | "cohort"; id: string } | null = null;
  if (planId) {
    const plan = (await listPlans()).find((p) => p.id === planId);
    if (plan) item = { label: plan.name, amount: plan.priceKobo, back: `/plans?plan=${plan.id}`, kind: "plan", id: plan.id };
  } else if (cohortSlug) {
    const c = await getCohort(cohortSlug);
    if (c) item = { label: c.title, amount: c.priceKobo, back: `/cohorts/${c.slug}`, kind: "cohort", id: c.slug };
  }
  if (!item) redirect("/plans");

  return (
    <div className="mx-auto max-w-xl">
      <Link href={item.back} className="-ml-2 mb-4 inline-flex h-11 items-center gap-1 rounded-xl px-2 font-bold hover:bg-section">
        <ChevronLeft className="size-5" aria-hidden /> Back
      </Link>
      <h1 className="t-h1 !text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)]">How would you like to pay?</h1>
      <div className="card-md mt-6 p-5">
        <div className="flex justify-between gap-3 text-[0.9375rem]">
          <span className="text-muted">{item.label}</span>
          <span className="font-bold">{naira(item.amount)}</span>
        </div>
        <div className="mt-2 flex justify-between gap-3 border-t border-line-soft pt-2">
          <span className="font-bold">Total today</span>
          <span className="font-bold">{naira(item.amount)}</span>
        </div>
      </div>
      <CheckoutForm kind={item.kind} id={item.id} amountLabel={naira(item.amount)} testMode={process.env.PAYMENTS_MODE !== "live"} />
    </div>
  );
}
