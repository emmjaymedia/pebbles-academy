"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Field } from "@/components/ui/Field";
import { logInWithEmail, type AuthState } from "@/app/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(logInWithEmail, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[0.875rem] font-medium text-danger-edge">
          {state.error}
        </p>
      )}
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} />
      <div>
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <div className="mt-2 text-right">
          <Link href="/forgot" className="text-[0.875rem] font-bold text-action hover:underline">
            Forgot password?
          </Link>
        </div>
      </div>
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
