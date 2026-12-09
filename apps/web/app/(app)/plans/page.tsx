import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { Check } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listPlans } from "@/lib/catalogue";
import { activeSubscription } from "@/lib/learning";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Learn more with Academy Plus" };

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ plan?: string; from?: string }> }) {
  const user = await requireUser("/plans");
  const { plan: pickedId, from } = await searchParams;
  const [plans, sub] = await Promise.all([listPlans(), activeSubscription(user.id)]);
  const picked = plans.find((p) => p.id === pickedId) ?? plans.find((p) => p.id === "plus_monthly")!;
  const monthly = plans.find((p) => p.id === "plus_monthly")!;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="t-h1 !text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)]">Learn more with Academy Plus</h1>
      <p className="mt-2 text-muted">Full paths, expert courses and graded labs. The free plan stays free.</p>
      {sub?.sub.status === "active" && (
        <p className="mt-5 rounded-xl bg-success-soft px-4 py-3 font-medium text-success-edge">
          You’re on {sub.plan.name}. Choosing another plan switches you at the end of this period.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="Billing period">
        {plans.map((p) => (
          <Link key={p.id} href={`/plans?plan=${p.id}${from ? `&from=${encodeURIComponent(from)}` : ""}`} scroll={false} className="chip" aria-current={p.id === picked.id ? "true" : undefined}>
            {p.intervalMonths === 1 ? "Monthly" : p.intervalMonths === 3 ? "3 months" : "Yearly"}
          </Link>
        ))}
      </div>

      <div className="card mt-5 p-6 ring-2 ring-action">
        <div className="flex items-center justify-between gap-3">
          <p className="t-title">Academy Plus</p>
          <span className="tag tag-action">Recommended</span>
        </div>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-[2.5rem] font-extrabold leading-none tracking-[-0.035em]">{naira(picked.priceKobo)}</span>
          <span className="text-muted">/ {picked.intervalMonths === 1 ? "month" : picked.intervalMonths === 3 ? "3 months" : "year"}</span>
        </p>
        {picked.intervalMonths > 1 && (
          <p className="mt-1 text-[0.875rem] font-bold text-success-edge">
            {naira(Math.round(picked.priceKobo / picked.intervalMonths))}/month · save{" "}
            {Math.round((1 - picked.priceKobo / (monthly.priceKobo * picked.intervalMonths)) * 100)}%
          </p>
        )}
        <ul className="mt-5 space-y-2.5">
          {["All paths and expert courses", "Graded labs and certificates", "Offline downloads", "Cancel any time"].map((t) => (
            <li key={t} className="flex items-center gap-2.5">
              <span className="grid size-5 place-items-center rounded-full bg-success text-white">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="card-md mt-4 flex items-center justify-between gap-3 p-5">
        <div>
          <p className="font-bold">Free</p>
          <p className="text-[0.875rem] text-muted">Starter lessons and practice in every course</p>
        </div>
        <span className="tag">{sub ? "—" : "Current plan"}</span>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Link href={`/checkout?plan=${picked.id}`} className={clsx("btn btn-primary btn-block")}>
          Continue with Plus
        </Link>
        <Link href={from ?? "/home"} className="btn btn-ghost btn-block">
          Stay on Free
        </Link>
      </div>
      <p className="mt-4 text-center text-[0.8125rem] text-muted">Example prices — final pricing will be confirmed before launch.</p>
    </div>
  );
}
