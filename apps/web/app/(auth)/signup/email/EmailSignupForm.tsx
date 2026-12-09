"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Check } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { signUpWithEmail, type AuthState } from "@/app/actions/auth";

export function EmailSignupForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUpWithEmail, {});
  const [pw, setPw] = useState("");
  const rules = [
    { ok: pw.length >= 8, t: "At least 8 characters" },
    { ok: /\d/.test(pw), t: "Includes a number" },
  ];
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <Field label="First name" name="name" autoComplete="given-name" defaultValue={state.values?.name} error={state.errors?.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.errors?.email} />
      <div>
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          error={state.errors?.password}
        />
        <ul className="mt-3 space-y-1.5" aria-label="Password rules">
          {rules.map((r) => (
            <li key={r.t} className={clsx("flex items-center gap-2 text-[0.8125rem]", r.ok ? "text-success-edge" : "text-muted")}>
              <span className={clsx("grid size-4 place-items-center rounded-full", r.ok ? "bg-success text-white" : "bg-line-soft")}>
                {r.ok && <Check className="size-3" strokeWidth={3} />}
              </span>
              {r.t}
            </li>
          ))}
        </ul>
      </div>
      <label className="flex items-start gap-3 text-[0.9375rem]">
        <input type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-[#6b3fe0]" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
        </span>
      </label>
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
