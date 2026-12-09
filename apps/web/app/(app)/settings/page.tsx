import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { activeSubscription } from "@/lib/learning";
import { signOutAction } from "@/app/actions/auth";
import { LearningForm, PasswordForm, ProfileForm } from "./forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  const sub = await activeSubscription(user.id);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/profile" className="-ml-2 mb-4 inline-flex h-11 items-center gap-1 rounded-xl px-2 font-bold text-ink hover:bg-section">
        <ChevronLeft className="size-5" aria-hidden /> Profile
      </Link>
      <h1 className="t-h1 mb-8 !text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)]">Settings</h1>

      <section aria-labelledby="acc" className="mb-10">
        <h2 id="acc" className="mb-3 text-[0.875rem] font-bold text-muted">
          Account
        </h2>
        <ProfileForm name={user.name} nickname={user.nickname ?? ""} city={user.city ?? ""} />
        <div className="mt-4">
          <PasswordForm hasPassword={!!user.passwordHash} />
        </div>
        <p className="mt-3 text-[0.875rem] text-muted">
          Signed in with {user.email ?? user.phone}
        </p>
      </section>

      <section aria-labelledby="lrn" className="mb-10">
        <h2 id="lrn" className="mb-3 text-[0.875rem] font-bold text-muted">
          Learning
        </h2>
        <LearningForm minutes={user.dailyGoalMinutes} remind={!!user.reminderTime} time={user.reminderTime ?? "19:00"} dataSaver={user.dataSaver} />
      </section>

      <section aria-labelledby="more" className="mb-10">
        <h2 id="more" className="mb-3 text-[0.875rem] font-bold text-muted">
          More
        </h2>
        <div className="card divide-y divide-line-soft">
          <Link href="/settings/plan" className="flex items-center gap-3 p-5 hover:bg-bg">
            <Sparkles className="size-5 text-action" aria-hidden />
            <span className="flex-1">
              <span className="block font-bold">Plan</span>
              <span className="block text-[0.875rem] text-muted">{sub ? sub.plan.name : "Free"}</span>
            </span>
            <ChevronRight className="size-5 text-muted" aria-hidden />
          </Link>
          <Link href="/privacy" className="flex items-center gap-3 p-5 hover:bg-bg">
            <span className="flex-1">
              <span className="block font-bold">Privacy and your data</span>
              <span className="block text-[0.875rem] text-muted">What we keep and why</span>
            </span>
            <ChevronRight className="size-5 text-muted" aria-hidden />
          </Link>
          <Link href="/help" className="flex items-center gap-3 p-5 hover:bg-bg">
            <span className="flex-1">
              <span className="block font-bold">Help</span>
              <span className="block text-[0.875rem] text-muted">WhatsApp, email, FAQs</span>
            </span>
            <ChevronRight className="size-5 text-muted" aria-hidden />
          </Link>
        </div>
      </section>

      <form action={signOutAction} className="pb-6 text-center">
        <button className="btn btn-ghost !text-danger">Log out</button>
      </form>
    </div>
  );
}
