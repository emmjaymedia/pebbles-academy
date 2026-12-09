"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { requestReset, resetPassword, type AuthState } from "@/app/actions/auth";

export function RequestResetForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestReset, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.errors?.email} />
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Sending…" : "Send reset code"}
      </button>
    </form>
  );
}

export function ResetForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(resetPassword, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="email" value={email} />
      {state.error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[0.875rem] font-medium text-danger-edge">
          {state.error}
        </p>
      )}
      <Field label="Reset code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} error={state.errors?.code} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" help="At least 8 characters" error={state.errors?.password} />
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
