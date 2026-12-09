"use client";

import { useActionState } from "react";
import { requestPhoneCode, type AuthState } from "@/app/actions/auth";

export function PhoneForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPhoneCode, {});
  const err = state.errors?.phone;
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <div className="grid grid-cols-[96px_1fr] gap-3">
        <div>
          <label className="field-label" htmlFor="cc">
            Country
          </label>
          <select id="cc" className="input appearance-none px-3" defaultValue="NG" aria-label="Country code">
            <option value="NG">🇳🇬 +234</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="phone">
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="0803 123 4567"
            defaultValue={state.values?.phone}
            className="input"
            aria-invalid={err ? true : undefined}
            aria-describedby={err ? "phone-err" : "phone-help"}
          />
        </div>
      </div>
      {err ? (
        <p id="phone-err" className="field-error -mt-2">
          {err}
        </p>
      ) : (
        <p id="phone-help" className="field-help -mt-2">
          Standard SMS rates may apply.
        </p>
      )}
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Sending…" : "Send code"}
      </button>
    </form>
  );
}
