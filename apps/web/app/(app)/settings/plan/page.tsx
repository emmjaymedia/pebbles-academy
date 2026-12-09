import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "@/lib/db";
import { ChevronLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, s } from "@/lib/db";
import { activeSubscription } from "@/lib/learning";
import { formatDate, naira } from "@/lib/format";
import { cancelSubscriptionAction } from "@/app/actions/payments";

export const metadata: Metadata = { title: "Your plan" };

const methodLabel = { card: "Card", bank_transfer: "Bank transfer", ussd: "USSD" } as const;

export default async function PlanSettingsPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const user = await requireUser("/settings/plan");
  const { cancelled } = await searchParams;
  const [sub, receipts] = await Promise.all([
    activeSubscription(user.id),
    db.select().from(s.payments).where(eq(s.payments.userId, user.id)).orderBy(desc(s.payments.createdAt)).limit(10),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/settings" className="-ml-2 mb-4 inline-flex h-11 items-center gap-1 rounded-xl px-2 font-bold hover:bg-section">
        <ChevronLeft className="size-5" aria-hidden /> Settings
      </Link>
      <h1 className="t-h1 mb-8 !text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)]">Your plan</h1>
      {cancelled && (
        <p role="status" className="mb-6 rounded-xl bg-success-soft px-4 py-3 font-medium text-success-edge">
          Cancelled. You keep Academy Plus until {sub ? formatDate(sub.sub.currentPeriodEnd) : "the end of this period"}.
        </p>
      )}
      <div className="card p-6">
        {sub ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="t-title">{sub.plan.name}</p>
              <span className={`tag ${sub.sub.status === "active" ? "tag-success" : "tag-warm"}`}>{sub.sub.status === "active" ? "Active" : "Cancelled"}</span>
            </div>
            <p className="mt-2 text-muted">
              {sub.sub.status === "active"
                ? `Next payment ${naira(sub.plan.priceKobo)} on ${formatDate(sub.sub.currentPeriodEnd)}`
                : `Access until ${formatDate(sub.sub.currentPeriodEnd)}`}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/plans" className="btn btn-secondary btn-sm">
                Change plan
              </Link>
              {sub.sub.status === "active" && (
                <form action={cancelSubscriptionAction}>
                  <button className="btn btn-ghost btn-sm !text-danger">Cancel subscription</button>
                </form>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="t-title">Free plan</p>
            <p className="mt-2 text-muted">The first lessons of every course, daily streaks and practice.</p>
            <Link href="/plans" className="btn btn-primary mt-6">
              See Academy Plus
            </Link>
          </>
        )}
      </div>

      <h2 className="t-h3 mb-4 mt-10">Receipts</h2>
      {receipts.length ? (
        <div className="card divide-y divide-line-soft">
          {receipts.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5 text-[0.9375rem]">
              <div>
                <p className="font-bold">{naira(p.amountKobo)}</p>
                <p className="text-muted">
                  {formatDate(p.createdAt)} · {methodLabel[p.method]} · {p.reference}
                </p>
              </div>
              <span className={`tag ${p.status === "succeeded" ? "tag-success" : p.status === "failed" ? "tag-danger" : "tag-warm"}`}>
                {p.status === "succeeded" ? "Paid" : p.status === "failed" ? "Failed" : "Pending"}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted">No payments yet.</p>
      )}
    </div>
  );
}
