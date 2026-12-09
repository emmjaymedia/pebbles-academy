"use client";

import { useActionState } from "react";
import { Field, FormMessage } from "@/components/ui/Field";
import { submitInstructorApplication, type FormState } from "@/app/actions/leads";

export function ApplyForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitInstructorApplication, {});
  return (
    <form action={action} className="card p-7" noValidate>
      <h2 className="t-title !text-xl">Apply to teach</h2>
      {state.ok ? (
        <div className="mt-5">
          <FormMessage ok>{state.message}</FormMessage>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <Field label="Your name" name="name" autoComplete="name" error={state.errors?.name} />
          <Field label="Email" name="email" type="email" autoComplete="email" error={state.errors?.email} />
          <Field label="What do you teach?" name="subject" placeholder="e.g. UI design, networking, data" error={state.errors?.subject} />
          <Field
            label="Link to a sample of your work (optional)"
            name="sampleUrl"
            type="url"
            placeholder="https://"
            error={state.errors?.sampleUrl}
          />
          <Field label="Anything else? (optional)" name="note" textarea rows={4} error={state.errors?.note} />
          <button className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Sending…" : "Send application"}
          </button>
        </div>
      )}
    </form>
  );
}
