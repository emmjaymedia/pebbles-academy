"use client";

import { useActionState } from "react";
import { Field, FormMessage } from "@/components/ui/Field";
import { changePassword, updateLearning, updateProfile, type SettingsState } from "@/app/actions/settings";

export function ProfileForm({ name, nickname, city }: { name: string; nickname: string; city: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateProfile, {});
  return (
    <form action={action} className="card space-y-5 p-6" noValidate>
      <h3 className="t-title">Edit profile</h3>
      <Field label="Full name" name="name" defaultValue={name} autoComplete="name" error={state.errors?.name} />
      <Field label="Nickname" name="nickname" defaultValue={nickname} help="Shown on leaderboards instead of your name" error={state.errors?.nickname} />
      <Field label="City (optional)" name="city" defaultValue={city} autoComplete="address-level2" error={state.errors?.city} />
      <FormMessage ok>{state.ok}</FormMessage>
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(changePassword, {});
  return (
    <details className="card group p-6 [&_summary::-webkit-details-marker]:hidden">
      <summary className="t-title cursor-pointer list-none">{hasPassword ? "Change password" : "Set a password"}</summary>
      <form action={action} className="mt-5 space-y-5" noValidate>
        {hasPassword && <Field label="Current password" name="current" type="password" autoComplete="current-password" error={state.errors?.current} />}
        <Field label="New password" name="next" type="password" autoComplete="new-password" help="At least 8 characters" error={state.errors?.next} />
        <FormMessage ok>{state.ok}</FormMessage>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Update password"}
        </button>
      </form>
    </details>
  );
}

export function LearningForm({ minutes, remind, time, dataSaver }: { minutes: number; remind: boolean; time: string; dataSaver: boolean }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateLearning, {});
  return (
    <form action={action} className="card space-y-6 p-6">
      <fieldset>
        <legend className="field-label">Daily goal</legend>
        <div className="flex flex-wrap gap-2.5">
          {[5, 10, 15, 20].map((m) => (
            <label key={m} className="chip has-[:checked]:border-action has-[:checked]:bg-action has-[:checked]:text-white">
              <input type="radio" name="minutes" value={m} defaultChecked={m === minutes} className="sr-only" />
              {m} min
            </label>
          ))}
        </div>
      </fieldset>
      <Toggle name="remind" label="Daily reminder" desc="We’ll nudge you if you haven’t practised yet" defaultChecked={remind} />
      <div>
        <label htmlFor="time" className="field-label">
          Reminder time
        </label>
        <input id="time" name="time" type="time" defaultValue={time} className="input max-w-40" />
      </div>
      <Toggle name="dataSaver" label="Data saver" desc="Low-data video and downloads on Wi-Fi only" defaultChecked={dataSaver} />
      <FormMessage ok>{state.ok}</FormMessage>
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}

function Toggle({ name, label, desc, defaultChecked }: { name: string; label: string; desc: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-4">
      <span className="flex-1">
        <span className="block font-bold">{label}</span>
        <span className="block text-[0.875rem] text-muted">{desc}</span>
      </span>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-action peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-action/50"
      />
    </label>
  );
}
