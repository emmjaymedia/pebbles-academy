import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { naira } from "@/lib/format";
import { confirmPendingAction } from "@/app/actions/payments";
import { paymentFor, ResultShell } from "../result";

export const metadata: Metadata = { title: "Complete your payment" };

export default async function PendingPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const user = await requireUser("/plans");
  const p = await paymentFor(user.id, (await searchParams).ref);
  if (!p) redirect("/plans");
  if (p.status === "succeeded") redirect(`/checkout/success?ref=${p.reference}`);
  const transfer = p.method === "bank_transfer";
  const amount = naira(p.amountKobo);
  return (
    <ResultShell
      tone="warm"
      icon={<Clock className="size-9" aria-hidden />}
      title={transfer ? `Transfer exactly ${amount}` : "Dial to pay"}
      lead={transfer ? "Use your bank app to send the money to this one-time account. It expires in 30 minutes." : "Dial the code below from the phone number linked to your bank."}
    >
      <div className="card-md p-5">
        {transfer ? (
          <dl className="space-y-3 text-[0.9375rem]">
            {[
              ["Bank", "Test Partner Bank"],
              ["Account number", "0123 456 789"],
              ["Account name", "Pebbles Academy · Checkout"],
              ["Amount", amount],
              ["Reference", p.reference],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-muted">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-center text-2xl font-extrabold tracking-wide text-action">*000*1234*{p.amountKobo / 100}#</p>
        )}
      </div>
      <p className="mt-3 text-center text-[0.8125rem] text-muted">Test mode — these details are examples. No money moves.</p>
      <form action={confirmPendingAction} className="mt-6">
        <input type="hidden" name="ref" value={p.reference} />
        <button className="btn btn-primary btn-block">{transfer ? "I’ve sent the money" : "I’ve completed the payment"}</button>
      </form>
      <Link href="/home" className="btn btn-ghost btn-block mt-2">
        Keep learning for free
      </Link>
    </ResultShell>
  );
}
