import "server-only";
import { and, asc, desc, eq, gte, inArray, sql } from "@/lib/db";
import { db, s } from "./db";
import { todayInLagos } from "./format";
import { isOpenFormat, lessonReady } from "./access";
import { GUEST_ID, readGuest } from "./guest";

/* ── Entitlements ─────────────────────────────────── */

export async function hasPlus(userId: string) {
  if (userId === GUEST_ID) return false;
  const [sub] = await db
    .select({ id: s.subscriptions.id })
    .from(s.subscriptions)
    .where(and(eq(s.subscriptions.userId, userId), eq(s.subscriptions.status, "active"), gte(s.subscriptions.currentPeriodEnd, new Date())))
    .limit(1);
  return !!sub;
}

export async function activeSubscription(userId: string) {
  const [row] = await db
    .select({ sub: s.subscriptions, plan: s.plans })
    .from(s.subscriptions)
    .innerJoin(s.plans, eq(s.plans.id, s.subscriptions.planId))
    .where(and(eq(s.subscriptions.userId, userId), gte(s.subscriptions.currentPeriodEnd, new Date())))
    .orderBy(desc(s.subscriptions.currentPeriodEnd))
    .limit(1);
  return row ?? null;
}

/* ── Paths & progress ─────────────────────────────── */

export type NodeState = "done" | "current" | "open" | "locked";

export async function getPath(userId: string | null, slug: string) {
  const course = await db.query.courses.findFirst({
    where: (c, { eq: e }) => e(c.slug, slug),
    with: {
      modules: {
        orderBy: (m, { asc: a }) => [a(m.position)],
        with: { lessons: { orderBy: (l, { asc: a }) => [a(l.position)] } },
      },
    },
  });
  if (!course) return null;
  const lessons = course.modules.flatMap((m) => m.lessons);
  const ids = lessons.map((l) => l.id);
  const guest = userId === GUEST_ID ? await readGuest() : null;
  if (guest) userId = null;
  const [progress, qCounts, plus] = await Promise.all([
    userId && ids.length
      ? db
          .select()
          .from(s.lessonProgress)
          .where(and(eq(s.lessonProgress.userId, userId), inArray(s.lessonProgress.lessonId, ids)))
      : Promise.resolve([]),
    ids.length
      ? db
          .select({ lessonId: s.questions.lessonId, n: sql<number>`count(*)::int` })
          .from(s.questions)
          .where(inArray(s.questions.lessonId, ids))
          .groupBy(s.questions.lessonId)
      : Promise.resolve([]),
    userId ? hasPlus(userId) : Promise.resolve(false),
  ]);
  const done = new Set(
    guest ? guest.done.filter((id) => ids.includes(id)) : progress.filter((p) => p.status === "completed").map((p) => p.lessonId),
  );
  const playable = new Map(qCounts.map((q) => [q.lessonId, q.n]));

  let currentFound = false;
  const modules = course.modules.map((m) => {
    const ls = m.lessons.map((l) => {
      let state: NodeState;
      if (done.has(l.id)) state = "done";
      else if (!currentFound) {
        state = "current";
        currentFound = true;
      } else state = "locked";
      const questionCount = playable.get(l.id) ?? 0;
      return {
        ...l,
        state,
        questionCount,
        ready: lessonReady({ ...l, questionCount }),
        needsPlus: !l.isFree && !plus && !isOpenFormat(course.format),
      };
    });
    const doneCount = ls.filter((l) => l.state === "done").length;
    return { ...m, lessons: ls, doneCount, status: doneCount === ls.length ? "done" : ls.some((l) => l.state === "current") ? "current" : doneCount > 0 ? "current" : "locked" };
  });
  const total = lessons.length;
  const completed = done.size;
  const current = modules.flatMap((m) => m.lessons).find((l) => l.state === "current") ?? null;
  return { course, modules, total, completed, pct: total ? Math.round((completed / total) * 100) : 0, current, plus };
}

export async function myCourses(userId: string) {
  if (userId === GUEST_ID) {
    const ids = (await readGuest())?.courses ?? [];
    if (!ids.length) return [];
    const found = await db.select().from(s.courses).where(inArray(s.courses.id, ids));
    const out = [];
    for (const id of ids) {
      const course = found.find((c) => c.id === id);
      const path = course && (await getPath(GUEST_ID, course.slug));
      if (course && path) out.push({ course, startedAt: new Date(), savedOnly: false, path });
    }
    return out;
  }
  const rows = await db
    .select({ course: s.courses, startedAt: s.enrollments.startedAt, savedOnly: s.enrollments.savedOnly })
    .from(s.enrollments)
    .innerJoin(s.courses, eq(s.courses.id, s.enrollments.courseId))
    .where(eq(s.enrollments.userId, userId))
    .orderBy(desc(s.enrollments.startedAt));
  const out = [];
  for (const r of rows) {
    const path = await getPath(userId, r.course.slug);
    if (path) out.push({ ...r, path });
  }
  return out;
}

export async function ensureEnrolled(userId: string, courseId: string) {
  if (userId === GUEST_ID) return;
  await db
    .insert(s.enrollments)
    .values({ userId, courseId })
    .onConflictDoUpdate({ target: [s.enrollments.userId, s.enrollments.courseId], set: { savedOnly: false } });
}

/* ── Activity, streaks, XP ────────────────────────── */

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Records learning time + XP for today (Lagos time) and updates the streak. */
export async function recordActivity(userId: string, minutes: number, xp: number) {
  if (userId === GUEST_ID) return;
  const today = todayInLagos();
  await db
    .insert(s.activityDays)
    .values({ userId, day: today, minutes, xp })
    .onConflictDoUpdate({
      target: [s.activityDays.userId, s.activityDays.day],
      set: { minutes: sql`${s.activityDays.minutes} + ${minutes}`, xp: sql`${s.activityDays.xp} + ${xp}` },
    });

  const [user] = await db.select().from(s.users).where(eq(s.users.id, userId));
  if (!user) return;
  let streak = user.streakDays;
  let freezes = user.streakFreezes;
  const last = user.lastActiveOn;
  if (last !== today) {
    if (last === addDays(today, -1)) streak += 1;
    else if (last === addDays(today, -2) && freezes > 0) {
      // Missed exactly one day: spend a streak freeze automatically.
      freezes -= 1;
      streak += 1;
      await db
        .insert(s.activityDays)
        .values({ userId, day: addDays(today, -1), frozen: true })
        .onConflictDoNothing();
    } else streak = 1;
  }
  await db
    .update(s.users)
    .set({ xp: user.xp + xp, streakDays: streak, streakFreezes: freezes, lastActiveOn: today, updatedAt: new Date() })
    .where(eq(s.users.id, userId));
}

/** Monday→Sunday of the current week with activity flags. */
export async function weekActivity(userId: string) {
  const today = todayInLagos();
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 = Monday
  const monday = addDays(today, -dow);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  if (userId === GUEST_ID) {
    const g = await readGuest();
    const minutes = (d: string) => g?.days[d] ?? 0;
    return {
      days: days.map((d, i) => ({
        day: d,
        label: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"][i]!,
        short: ["M", "T", "W", "T", "F", "S", "S"][i]!,
        state: minutes(d) > 0 ? ("done" as const) : d === today ? ("today" as const) : ("empty" as const),
      })),
      minutesToday: minutes(today),
    };
  }
  const rows = await db
    .select()
    .from(s.activityDays)
    .where(and(eq(s.activityDays.userId, userId), gte(s.activityDays.day, monday)));
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const todayRow = byDay.get(today);
  return {
    days: days.map((d, i) => ({
      day: d,
      label: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"][i]!,
      short: ["M", "T", "W", "T", "F", "S", "S"][i]!,
      state: byDay.get(d)?.frozen ? ("frozen" as const) : (byDay.get(d)?.minutes ?? 0) > 0 ? ("done" as const) : d === today ? ("today" as const) : ("empty" as const),
    })),
    minutesToday: todayRow?.minutes ?? 0,
  };
}

export async function lessonBySlugs(courseSlug: string, lessonSlug: string) {
  const rows = await db
    .select({ lesson: s.lessons, module: s.modules, course: s.courses })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .innerJoin(s.courses, eq(s.courses.id, s.modules.courseId))
    .where(and(eq(s.courses.slug, courseSlug), eq(s.lessons.slug, lessonSlug)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  const questions = await db.select().from(s.questions).where(eq(s.questions.lessonId, row.lesson.id)).orderBy(asc(s.questions.position));
  return { ...row, questions };
}

/** Strip answers before sending questions to the browser. */
export function publicQuestion(q: typeof s.questions.$inferSelect) {
  return {
    id: q.id,
    type: q.type,
    overline: q.overline,
    prompt: q.prompt,
    body: q.body,
    mock: q.mock,
    options: q.options,
    hint: q.hint,
    theory: q.theory,
    image: q.image,
    peekSeconds: q.peekSeconds,
  };
}
export type PublicQuestion = ReturnType<typeof publicQuestion>;
