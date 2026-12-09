"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { saveBirthday, saveGuardian, type AuthState } from "@/app/actions/auth";

export function BirthdayForm({ name, next }: { name: string; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(saveBirthday, {});
  const err = state.errors?.birth;
  return (
    <form action={action} className="space-y-6" noValidate>
      <input type="hidden" name="next" value={next} />
      <Field label="What should we call you?" name="name" autoComplete="given-name" defaultValue={state.values?.name ?? name} error={state.errors?.name} />
      <fieldset>
        <legend className="field-label">Date of birth</legend>
        <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-3">
          {[
            { n: "day", l: "Day", p: "DD", max: 2 },
            { n: "month", l: "Month", p: "MM", max: 2 },
            { n: "year", l: "Year", p: "YYYY", max: 4 },
          ].map((f) => (
            <div key={f.n}>
              <label htmlFor={`dob-${f.n}`} className="mb-1.5 block text-[0.8125rem] text-muted">
                {f.l}
              </label>
              <input
                id={`dob-${f.n}`}
                name={f.n}
                inputMode="numeric"
                maxLength={f.max}
                placeholder={f.p}
                defaultValue={state.values?.[f.n]}
                autoComplete={`bday-${f.n === "month" ? "month" : f.n === "day" ? "day" : "year"}`}
                aria-invalid={err ? true : undefined}
                className="input text-center"
              />
            </div>
          ))}
        </div>
        {err && <p className="field-error">{err}</p>}
      </fieldset>
      <p className="rounded-xl bg-action-soft px-4 py-3 text-[0.875rem] text-ink-2">
        Under 18? We’ll ask a parent or guardian to approve your account. We never show your age to anyone.
      </p>
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Saving…" : "Continue"}
      </button>
    </form>
  );
}

export function GuardianForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(saveGuardian, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <Field
        label="Their name"
        name="guardianName"
        placeholder="Mrs Ngozi Obi"
        defaultValue={state.values?.guardianName}
        error={state.errors?.guardianName}
      />
      <Field
        label="Their phone number or email"
        name="guardianContact"
        placeholder="0803 123 4567"
        defaultValue={state.values?.guardianContact}
        error={state.errors?.guardianContact}
        help="We’ll send them a code and a link to approve."
      />
      <div className="card-md p-4 text-[0.875rem]">
        <p className="font-bold">What your guardian will see</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          <li>Your name and age</li>
          <li>What you’re learning and your progress</li>
          <li>Any purchases, which they must approve</li>
        </ul>
      </div>
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Sending…" : "Send request"}
      </button>
    </form>
  );
}
