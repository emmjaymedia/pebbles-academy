"use client";

import { useActionState, useRef, useState } from "react";
import clsx from "clsx";
import { verifyPhoneCode, type AuthState } from "@/app/actions/auth";

export function OtpForm({ phone, next }: { phone: string; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(verifyPhoneCode, {});
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  const setAt = (i: number, v: string) => {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      // Paste or SMS autofill of the whole code
      const all = clean.slice(0, 6).split("");
      const nextDigits = Array.from({ length: 6 }, (_, k) => all[k] ?? "");
      setDigits(nextDigits);
      refs.current[Math.min(all.length, 5)]?.focus();
      if (all.length === 6) setTimeout(() => formRef.current?.requestSubmit(), 0);
      return;
    }
    const nd = [...digits];
    nd[i] = clean;
    setDigits(nd);
    if (clean && i < 5) refs.current[i + 1]?.focus();
    if (clean && i === 5 && nd.every(Boolean)) setTimeout(() => formRef.current?.requestSubmit(), 0);
  };

  return (
    <form ref={formRef} action={action} noValidate>
      <input type="hidden" name="phone" value={phone} />
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="code" value={digits.join("")} />
      <fieldset>
        <legend className="sr-only">6-digit code</legend>
        <div className="flex justify-between gap-2">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              }}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={i === 0 ? 6 : 1}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={state.error ? true : undefined}
              autoFocus={i === 0}
              className={clsx("input h-14 w-full max-w-14 px-0 text-center text-xl font-bold")}
            />
          ))}
        </div>
      </fieldset>
      {state.error && (
        <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-[0.875rem] font-medium text-danger-edge">
          {state.error}
        </p>
      )}
      <button className="btn btn-primary btn-block mt-6" disabled={pending || digits.some((d) => !d)}>
        {pending ? "Checking…" : "Verify"}
      </button>
    </form>
  );
}
