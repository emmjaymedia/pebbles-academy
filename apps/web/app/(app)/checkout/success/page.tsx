import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { formatDate, naira } from "@/lib/format";
import { paymentFor, ResultShell } from "../result";

export const metadata: Metadata = { title: "Payment successful" };

const methodLabel = { card: "Card", bank_transfer: "Bank transfer", ussd: "USSD" } as const;

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const user = await requireUser("/plans");
  const p = await paymentFor(user.id, (await searchParams).ref);
  if (!p || p.status !== "succeeded") redirect("/settings/plan");
  const cohort = p.purpose.startsWith("cohort:");
  return (
    <ResultShell
      tone="success"
      icon={<Sparkles className="size-9" aria-hidden />}
      title={cohort ? "Your seat is confirmed" : "Welcome to Academy Plus"}
      lead={cohort ? "We’ve emailed you the joining details. See you in class!" : `Everything is unlocked. A receipt has been sent to ${user.email ?? "your account"}.`}
    >
      <dl className="card-md divide-y divide-line-soft text-[0.9375rem]">
        {[
          ["Amount", naira(p.amountKobo)],
          ["Paid with", methodLabel[p.method]],
          ["Date", formatDate(p.createdAt)],
          ["Reference", p.reference],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 p-4">
            <dt className="text-muted">{k}</dt>
            <dd className="font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <Link href={cohort ? "/my-cohorts" : "/home"} className="btn btn-primary btn-block mt-6">
        {cohort ? "See my cohorts" : "Start learning"}
      </Link>
    </ResultShell>
  );
}
