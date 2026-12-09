"use client";

import { useActionState } from "react";
import { Field, FormMessage } from "@/components/ui/Field";
import { submitSchoolLead, type FormState } from "@/app/actions/leads";

export function SchoolLeadForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitSchoolLead, {});
  return (
    <form action={action} className="card p-7" noValidate>
      <h2 className="t-title !text-xl">Talk to our schools team</h2>
      {state.ok ? (
        <div className="mt-5">
          <FormMessage ok>{state.message}</FormMessage>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <Field label="Your name" name="name" placeholder="Mrs Adaeze Obi" autoComplete="name" error={state.errors?.name} required />
          <Field
            label="School or organisation"
            name="organisation"
            placeholder="Sample Secondary School"
            autoComplete="organization"
            error={state.errors?.organisation}
            required
          />
          <Field
            label="Work email"
            name="email"
            type="email"
            placeholder="name@school.edu.ng"
            autoComplete="email"
            error={state.errors?.email}
            required
          />
          <Field label="Number of learners" name="learners" placeholder="About 60" inputMode="numeric" error={state.errors?.learners} />
          <button className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Sending…" : "Send"}
          </button>
          <p className="text-[0.8125rem] text-muted">We’ll reply by email.</p>
        </div>
      )}
    </form>
  );
}
