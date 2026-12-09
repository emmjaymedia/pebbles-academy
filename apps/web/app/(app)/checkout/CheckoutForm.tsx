"use client";

import { useActionState, useState } from "react";
import clsx from "clsx";
import { Building2, CreditCard, Lock, Smartphone } from "lucide-react";
import { payAction, type PayState } from "@/app/actions/payments";

const methods = [
  { id: "card", label: "Card", desc: "Visa, Mastercard or Verve", icon: CreditCard },
  { id: "bank_transfer", label: "Bank transfer", desc: "From any Nigerian bank app", icon: Building2 },
  { id: "ussd", label: "USSD", desc: "Dial a code from your phone — no internet", icon: Smartphone },
] as const;

export function CheckoutForm({ kind, id, amountLabel, testMode }: { kind: "plan" | "cohort"; id: string; amountLabel: string; testMode: boolean }) {
  const [state, action, pending] = useActionState<PayState, FormData>(payAction, {});
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("card");
  const [card, setCard] = useState("");

  return (
    <form action={action} className="mt-6" noValidate>
      <input type="hidden" name={kind} value={id} />
      <fieldset className="space-y-3">
        <legend className="sr-only">Payment method</legend>
        {methods.map((m) => (
          <label
            key={m.id}
            className={clsx("card-md flex cursor-pointer items-center gap-3 p-4", method === m.id && "bg-action-soft/60 ring-2 ring-action")}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-action-soft text-action">
              <m.icon className="size-5" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block font-bold">{m.label}</span>
              <span className="block text-[0.8125rem] text-muted">{m.desc}</span>
            </span>
            <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="size-5 accent-[#6b3fe0]" />
          </label>
        ))}
      </fieldset>

      {method === "card" && (
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="cardNumber" className="field-label">
              Card number
            </label>
            <input
              id="cardNumber"
              name="cardNumber"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="5399 •••• •••• 4242"
              value={card}
              onChange={(e) => setCard(e.target.value.replace(/[^\d]/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "))}
              className="input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="expiry" className="field-label">
                Expiry
              </label>
              <input id="expiry" name="expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" className="input" />
            </div>
            <div>
              <label htmlFor="cvv" className="field-label">
                CVV
              </label>
              <input id="cvv" name="cvv" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} className="input" />
            </div>
          </div>
        </div>
      )}
      {method === "bank_transfer" && (
        <p className="mt-6 rounded-2xl bg-section p-4 text-[0.9375rem]">
          Next, we’ll show you a one-time account number. Transfer exactly <strong>{amountLabel}</strong> from your bank app and we’ll confirm it in a few minutes.
        </p>
      )}
      {method === "ussd" && (
        <p className="mt-6 rounded-2xl bg-section p-4 text-[0.9375rem]">
          Next, choose your bank and we’ll show you a code to dial. Approve with your bank PIN — no data needed.
        </p>
      )}

      {testMode && (
        <fieldset className="mt-6 rounded-2xl border border-dashed border-line p-4 text-[0.875rem]">
          <legend className="px-1 font-bold text-muted">Test mode — no money moves</legend>
          <label className="mr-5 inline-flex items-center gap-2">
            <input type="radio" name="outcome" value="success" defaultChecked className="accent-[#6b3fe0]" /> Simulate success
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="radio" name="outcome" value="fail" className="accent-[#6b3fe0]" /> Simulate a decline
          </label>
        </fieldset>
      )}

      {state.error && (
        <p role="alert" className="mt-5 rounded-xl bg-danger-soft px-4 py-3 text-[0.9375rem] font-medium text-danger-edge">
          {state.error}
        </p>
      )}
      <button className="btn btn-primary btn-block mt-6" disabled={pending}>
        {pending ? "Processing…" : method === "card" ? `Pay ${amountLabel}` : "Continue"}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[0.8125rem] text-muted">
        <Lock className="size-3.5" aria-hidden /> Payments are processed securely by our payment partner.
      </p>
    </form>
  );
}
