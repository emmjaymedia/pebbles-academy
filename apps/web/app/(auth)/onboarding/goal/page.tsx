import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { requireUser } from "@/lib/auth";
import { saveGoal } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Set a daily goal" };

const goals = [
  { m: 5, t: "5 minutes", d: "Casual · about 1 lesson" },
  { m: 10, t: "10 minutes", d: "Regular · about 2 lessons" },
  { m: 15, t: "15 minutes", d: "Serious · about 3 lessons" },
  { m: 20, t: "20 minutes", d: "Intense · a lesson and a lab" },
];

export default async function GoalPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await requireUser("/onboarding/goal");
  const { next = "" } = await searchParams;
  return (
    <>
      <AuthTop back="/onboarding/subjects" progress={80} />
      <AuthHeading title="Set a daily goal" lead="Small and steady beats long and rare. You can change it later." />
      <form action={saveGoal}>
        <input type="hidden" name="next" value={next} />
        <fieldset className="space-y-3">
          <legend className="sr-only">Minutes per day</legend>
          {goals.map((g) => (
            <label
              key={g.m}
              className="card-md flex cursor-pointer items-center gap-3 p-4 has-[:checked]:bg-action-soft/60 has-[:checked]:ring-2 has-[:checked]:ring-action"
            >
              <span className="flex-1">
                <span className="block font-bold">{g.t}</span>
                <span className="block text-[0.8125rem] text-muted">{g.d}</span>
              </span>
              <input type="radio" name="minutes" value={g.m} defaultChecked={g.m === (user.dailyGoalMinutes || 10)} className="size-5 accent-[#6b3fe0]" />
            </label>
          ))}
        </fieldset>
        <label className="card-md mt-5 flex cursor-pointer items-center gap-3 p-4">
          <span className="grid size-10 place-items-center rounded-xl bg-action-soft text-action">
            <Bell className="size-5" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block font-bold">Remind me at 7:00 PM</span>
            <span className="block text-[0.8125rem] text-muted">By push notification or WhatsApp</span>
          </span>
          <input type="checkbox" name="remind" defaultChecked className="peer sr-only" />
          <span
            aria-hidden
            className="relative h-7 w-12 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-action peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-action/50"
          />
        </label>
        <button className="btn btn-primary btn-block mt-6">Continue</button>
      </form>
    </>
  );
}
