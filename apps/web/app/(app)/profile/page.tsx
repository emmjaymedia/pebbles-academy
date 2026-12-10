import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, sql } from "@/lib/db";
import { Award, BookOpen, ChevronRight, Flame, Settings, Sparkles, Zap } from "lucide-react";
import { StreakCard } from "@/components/app/bits";
import { requireViewer } from "@/lib/auth";
import { db, s } from "@/lib/db";
import { activeSubscription, weekActivity } from "@/lib/learning";
import { formatDate, initials } from "@/lib/format";
import { signOutAction } from "@/app/actions/auth";
import { isGuest, readGuest } from "@/lib/guest";
import { openAccess } from "@/lib/access";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireViewer("/profile");
  const [week, sub, [{ lessons } = { lessons: 0 }]] = await Promise.all([
    weekActivity(user.id),
    activeSubscription(user.id),
    db
      .select({ lessons: sql<number>`count(*)::int` })
      .from(s.lessonProgress)
      .where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.status, "completed"))),
  ]);
  const guest = isGuest(user);
  const lessonsDone = guest ? ((await readGuest())?.done.length ?? 0) : lessons;

  const stats = [
    { icon: <Flame className="size-5 fill-streak text-streak" />, v: user.streakDays, l: "Day streak" },
    { icon: <Zap className="size-5 fill-xp text-xp" />, v: user.xp.toLocaleString("en-NG"), l: "Total XP" },
    { icon: <BookOpen className="size-5 text-action" />, v: lessonsDone, l: "Lessons done" },
    { icon: <Award className="size-5 text-success" />, v: 0, l: "Certificates" },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="card flex flex-wrap items-center gap-5 p-6">
        <span className="grid size-16 place-items-center rounded-full bg-action-soft text-xl font-bold text-action">{initials(user.name || "P")}</span>
        <div className="min-w-0 flex-1">
          <h1 className="t-h3">{user.name}</h1>
          <p className="text-[0.9375rem] text-muted">
            {[user.nickname && `@${user.nickname}`, user.city, `Joined ${formatDate(user.createdAt, { month: "short", year: "numeric" })}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        {!guest && (
          <Link href="/settings" className="btn btn-secondary btn-sm">
            <Settings className="size-4" aria-hidden /> Settings
          </Link>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((x) => (
          <div key={x.l} className="card-md p-4">
            <span aria-hidden>{x.icon}</span>
            <p className="mt-2 text-2xl font-extrabold tracking-[-0.02em]">{x.v}</p>
            <p className="text-[0.8125rem] text-muted">{x.l}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <StreakCard streak={user.streakDays} days={week.days} />
        {!openAccess() && <Link href={sub ? "/settings/plan" : "/plans"} className="card flex items-center gap-4 p-5 hover:ring-1 hover:ring-line">
          <span className="grid size-12 place-items-center rounded-xl bg-action-soft text-action">
            <Sparkles className="size-6" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block font-bold">{sub ? sub.plan.name : "Free plan"}</span>
            <span className="block text-[0.875rem] text-muted">
              {sub
                ? sub.sub.status === "cancelled"
                  ? `Ends ${formatDate(sub.sub.currentPeriodEnd)}`
                  : `Renews ${formatDate(sub.sub.currentPeriodEnd)}`
                : "Upgrade for every course, certificates and offline"}
            </span>
          </span>
          <ChevronRight className="size-5 text-muted" aria-hidden />
        </Link>}
      </div>

      <form action={signOutAction} className="mt-10 text-center">
        <button className="btn btn-ghost !text-danger">Log out</button>
      </form>
    </div>
  );
}
