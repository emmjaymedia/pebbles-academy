import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, ChevronRight, Shield, Sparkles, PenTool, Network } from "lucide-react";
import { PebbleTile } from "@/components/site/blocks";
import { ProgressBar, StreakCard } from "@/components/app/bits";
import { requireViewer } from "@/lib/auth";
import { isGuest } from "@/lib/guest";
import { readyCourseIds } from "@/lib/catalogue";
import { listCohorts, listCourses } from "@/lib/catalogue";
import { myCourses, weekActivity } from "@/lib/learning";
import { formatDate, formatLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const user = await requireViewer("/home");
  const [mine, week, all, cohorts] = await Promise.all([myCourses(user.id), weekActivity(user.id), listCourses(), listCohorts()]);
  const active = mine.filter((m) => !m.savedOnly || m.path.completed > 0);
  const resume = active.find((m) => m.path.current && m.path.current.ready) ?? null;
  const guest = isGuest(user);
  const ready = await readyCourseIds();
  const first = user.name.split(" ")[0] || "there";
  const goal = user.dailyGoalMinutes;
  const left = Math.max(0, goal - week.minutesToday);

  const interestPick =
    all.find((c) => (!ready || ready.has(c.id)) && c.subjectId === (user.interests[0] ?? "design") && c.format === "bite_size") ??
    all.find((c) => !ready || ready.has(c.id)) ??
    all[0]!;
  const startCourse = resume?.path.course ?? interestPick;
  const mineIds = new Set(mine.map((m) => m.course.id));
  const recommended = all.filter((c) => !mineIds.has(c.id) && c.id !== startCourse.id).slice(0, 3);
  const nextCohort = cohorts[0];

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0">
        <h1 className="t-h1 !text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)]">{guest ? (user.xp ? "Welcome back" : "Welcome to Pebbles") : `Welcome back, ${first}`}</h1>
        <p className="mt-2 text-muted">
          {left > 0
            ? `You’re ${left} ${left === 1 ? "minute" : "minutes"} from today’s goal.${user.streakDays ? ` Keep your ${user.streakDays}-day streak going.` : ""}`
            : "Daily goal done — nice work. Anything extra is a bonus."}
        </p>

        {/* Continue card */}
        <section aria-labelledby="continue-h" className="relative mt-7 overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#7d4dff_0%,#6b3fe0_55%,#5a30cf_100%)] p-6 text-white shadow-e2 sm:p-8">
          <div className="pointer-events-none absolute right-6 top-6 hidden h-48 w-72 sm:block" aria-hidden>
            <div className="pebble left-28 top-6 h-36 w-40 [--pb:#ff9a3d] [--pb-light:#ffc06e] [--pb-dark:#f0661e]" />
            <div className="pebble left-6 top-4 h-20 w-24 [--pb:#3aa0ff] [--pb-light:#9ad0ff] [--pb-dark:#1f7fd6]" />
            <div className="absolute left-56 top-0 h-10 w-12 rounded-full bg-white/90" />
            <div className="pebble left-14 top-32 size-7 [--pb:#21b57c] [--pb-light:#5ed6a6] [--pb-dark:#128a5b]" />
          </div>
          <div className="relative max-w-md">
            <p className="text-[0.8125rem] font-bold text-white/85">{resume ? "Continue learning" : "Start here"}</p>
            <h2 id="continue-h" className="mt-2 text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-[1.75rem]">
              {resume?.path.current ? resume.path.current.title : startCourse.title}
            </h2>
            <p className="mt-2 text-[0.9375rem] text-white/85">
              {resume
                ? `${resume.course.title} · ${resume.path.completed} of ${resume.path.total} done`
                : `${formatLabel[startCourse.format]} · ${startCourse.unitLabel}${guest ? "" : " · first lessons free"}`}
            </p>
            {resume && <ProgressBar value={resume.path.pct} tone="white" className="mt-4" label="Course progress" />}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={resume?.path.current ? `/learn/${resume.course.slug}/${resume.path.current.slug}` : `/learn/${startCourse.slug}`}
                className="btn btn-secondary border-transparent"
              >
                {resume ? "Continue lesson" : "Start the first lesson"}
              </Link>
              <Link href={`/learn/${startCourse.slug}`} className="btn btn-on-dark">
                View path
              </Link>
            </div>
          </div>
        </section>

        {/* My learning */}
        {mine.length > 0 && (
          <section className="mt-10" aria-labelledby="mine-h">
            <div className="flex items-center justify-between">
              <h2 id="mine-h" className="t-h3">
                My learning
              </h2>
              <Link href="/learning" className="text-[0.9375rem] font-bold text-action hover:underline">
                See all
              </Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {mine.slice(0, 3).map((m) => (
                <Link key={m.course.id} href={`/learn/${m.course.slug}`} className="card group block overflow-hidden">
                  <PebbleTile subject={m.course.subjectId} className="h-28" />
                  <div className="p-4">
                    <p className="text-[0.8125rem] font-medium text-action">
                      {formatLabel[m.course.format]} · {m.path.pct}%
                    </p>
                    <h3 className="mt-1 text-lg font-bold group-hover:text-action">{m.course.title}</h3>
                    <ProgressBar value={m.path.pct} className="mt-3" label={`${m.course.title} progress`} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recommended */}
        <section className="mt-10" aria-labelledby="rec-h">
          <div className="flex items-center justify-between">
            <h2 id="rec-h" className="t-h3">
              Recommended for you
            </h2>
            <Link href="/explore" className="text-[0.9375rem] font-bold text-action hover:underline">
              Explore
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {recommended.map((c) => {
              const Icon = c.subjectId === "security" ? Shield : c.subjectId === "networking" ? Network : c.subjectId === "ai" ? Sparkles : PenTool;
              const tone =
                c.subjectId === "security" ? "bg-danger-soft text-danger" : c.subjectId === "networking" ? "bg-info-soft text-info" : c.subjectId === "ai" ? "bg-success-soft text-success" : "bg-action-soft text-action";
              return (
                <Link key={c.id} href={`/courses/${c.slug}`} className="card-md flex items-center gap-3 p-4 hover:ring-1 hover:ring-line">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tone}`}>
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{c.title}</span>
                    <span className="block text-[0.8125rem] text-muted">
                      {formatLabel[c.format]} · {c.unitLabel}
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right rail */}
      <aside className="space-y-5">
        <StreakCard streak={user.streakDays} days={week.days} />
        <div className="card p-5">
          <p className="t-title">Today’s goal</p>
          <p className="mt-1 text-[0.9375rem] text-muted">
            {Math.min(week.minutesToday, goal)} of {goal} minutes
          </p>
          <ProgressBar value={Math.round((week.minutesToday / goal) * 100)} className="mt-4 h-2.5" label="Today’s goal" />
        </div>
        {nextCohort && (
          <div className="rounded-3xl bg-section p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-warm-soft text-streak">
                <Calendar className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-bold">{nextCohort.title}</p>
                <p className="text-[0.8125rem] text-muted">
                  Starts {formatDate(nextCohort.startsOn, { weekday: "short", day: "numeric", month: "short" })} · {nextCohort.seatsLeft} seats left
                </p>
              </div>
            </div>
            <Link href={`/cohorts/${nextCohort.slug}`} className="btn btn-secondary btn-sm mt-4">
              See details
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
