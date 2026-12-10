"use server";

import { and, asc, desc, eq, inArray } from "@/lib/db";
import { db, s } from "@/lib/db";
import { redirect } from "next/navigation";
import { getUser, safeNext } from "@/lib/auth";
import { ensureEnrolled, hasPlus, recordActivity } from "@/lib/learning";
import { guestMode, isOpenFormat } from "@/lib/access";
import { recordGuestLesson } from "@/lib/guest";

/** The format of the course a lesson belongs to. */
async function lessonAccess(lessonId: string) {
  const [row] = await db
    .select({ isFree: s.lessons.isFree, format: s.courses.format })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .innerJoin(s.courses, eq(s.courses.id, s.modules.courseId))
    .where(eq(s.lessons.id, lessonId))
    .limit(1);
  return row ?? null;
}

export type CheckResult = {
  correct: boolean;
  answer: number | number[] | null;
  explanation: string | null;
  why: { option: string; note: string; correct: boolean }[] | null;
};

/** A tap may land this far (in % of the picture) outside the correct area and still count. */
const TAP_SLACK = 3;

function grade(type: string, answer: unknown, response: unknown): boolean {
  if (type === "concept") return true;
  if (type === "tap") {
    if (
      !Array.isArray(response) ||
      response.length !== 2 ||
      !response.every((v) => typeof v === "number" && Number.isFinite(v))
    )
      return false;
    if (!Array.isArray(answer) || answer.length !== 4) return true; // no right answer: any tap is fine
    const [x, y] = response as number[];
    const [ax, ay, aw, ah] = answer as number[];
    return (
      x! >= ax! - TAP_SLACK &&
      x! <= ax! + aw! + TAP_SLACK &&
      y! >= ay! - TAP_SLACK &&
      y! <= ay! + ah! + TAP_SLACK
    );
  }
  if (Array.isArray(answer))
    return (
      Array.isArray(response) &&
      answer.length === response.length &&
      answer.every((v, i) => v === response[i])
    );
  return typeof response === "number" && response === answer;
}

/** Grades a single answer on the server. Works for signed-in learners and guests (try-it flow). */
export async function checkAnswer(
  questionId: string,
  response: number | number[],
): Promise<CheckResult> {
  const [q] = await db
    .select()
    .from(s.questions)
    .where(eq(s.questions.id, questionId))
    .limit(1);
  if (!q) throw new Error("Question not found");
  const user = await getUser();

  const access = await lessonAccess(q.lessonId);
  if (access && !access.isFree && !isOpenFormat(access.format)) {
    if (!user) throw new Error("Sign in to continue this lesson");
    if (!(await hasPlus(user.id)))
      throw new Error("This lesson needs Academy Plus");
  }

  const correct = grade(q.type, q.answer, response);
  // Guests are graded but nothing is stored.
  if (user)
    await db
      .insert(s.attempts)
      .values({ userId: user.id, questionId, response, correct });
  return {
    correct,
    answer: q.answer ?? null,
    explanation: q.explanation ?? null,
    why: q.whyBreakdown ?? null,
  };
}

export type LessonSummary = {
  xp: number;
  correct: number;
  total: number;
  minutes: number;
  streak: number;
  firstTime: boolean;
  missed: string[];
  /** True when nobody is signed in: the summary is shown but nothing is saved. */
  guest: boolean;
};

/** Completes a lesson. Accuracy is computed from the learner's own recorded attempts, not from the client. */
export async function completeLesson(
  lessonId: string,
  seconds: number,
  guestResults: Record<string, boolean> = {},
): Promise<LessonSummary> {
  const user = await getUser();
  const [lesson] = await db
    .select()
    .from(s.lessons)
    .where(eq(s.lessons.id, lessonId))
    .limit(1);
  if (!lesson) throw new Error("Lesson not found");
  if (!user) {
    const summary = await guestSummary(lessonId, lesson.xpReward, seconds, guestResults);
    if (!guestMode()) return summary;
    // Guest mode: progress is kept in this browser's cookie only, never in the database.
    const [mod] = await db.select({ courseId: s.modules.courseId }).from(s.modules).where(eq(s.modules.id, lesson.moduleId)).limit(1);
    const { streak, firstTime } = await recordGuestLesson(lessonId, mod?.courseId ?? null, summary.minutes, summary.xp);
    return { ...summary, streak, firstTime };
  }

  const [mod] = await db
    .select()
    .from(s.modules)
    .where(eq(s.modules.id, lesson.moduleId))
    .limit(1);

  const qs = await db
    .select()
    .from(s.questions)
    .where(eq(s.questions.lessonId, lessonId))
    .orderBy(asc(s.questions.position));
  const graded = qs.filter((q) => q.type !== "concept");
  const attempts = graded.length
    ? await db
        .select()
        .from(s.attempts)
        .where(
          and(
            eq(s.attempts.userId, user.id),
            inArray(
              s.attempts.questionId,
              graded.map((q) => q.id),
            ),
          ),
        )
        .orderBy(desc(s.attempts.createdAt))
    : [];
  // First attempt in this session counts: use the oldest attempt within the last 2 hours per question.
  const since = Date.now() - 2 * 3600_000;
  const firstTry = new Map<string, boolean>();
  for (const a of [...attempts].reverse()) {
    if (a.createdAt.getTime() < since) continue;
    if (!firstTry.has(a.questionId)) firstTry.set(a.questionId, a.correct);
  }
  const correct = graded.filter((q) => firstTry.get(q.id)).length;
  const missed = graded
    .filter((q) => firstTry.has(q.id) && !firstTry.get(q.id))
    .map((q) => q.prompt.replace(/\*/g, ""));

  const [existing] = await db
    .select()
    .from(s.lessonProgress)
    .where(
      and(
        eq(s.lessonProgress.userId, user.id),
        eq(s.lessonProgress.lessonId, lessonId),
      ),
    )
    .limit(1);
  const firstTime = existing?.status !== "completed";
  const accuracy = graded.length ? correct / graded.length : 1;
  const xp = firstTime
    ? Math.round(lesson.xpReward * (0.5 + 0.5 * accuracy)) +
      (accuracy === 1 ? 10 : 0)
    : 5;
  const minutes = Math.max(1, Math.round(Math.min(seconds, 3600) / 60));

  await db
    .insert(s.lessonProgress)
    .values({
      userId: user.id,
      lessonId,
      status: "completed",
      correct,
      total: graded.length,
      xpEarned: xp,
      secondsSpent: Math.min(seconds, 3600),
      completedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [s.lessonProgress.userId, s.lessonProgress.lessonId],
      set: {
        status: "completed",
        correct,
        total: graded.length,
        completedAt: new Date(),
        updatedAt: new Date(),
      },
    });
  if (mod) await ensureEnrolled(user.id, mod.courseId);
  await recordActivity(user.id, minutes, xp);
  const [fresh] = await db
    .select({ streak: s.users.streakDays })
    .from(s.users)
    .where(eq(s.users.id, user.id));

  return {
    xp,
    correct,
    total: graded.length,
    minutes,
    streak: fresh?.streak ?? 0,
    firstTime,
    missed,
    guest: false,
  };
}

/** A guest's result, from the first-try results their browser reports. Nothing is saved. */
async function guestSummary(
  lessonId: string,
  xpReward: number,
  seconds: number,
  results: Record<string, boolean>,
): Promise<LessonSummary> {
  const qs = await db
    .select()
    .from(s.questions)
    .where(eq(s.questions.lessonId, lessonId))
    .orderBy(asc(s.questions.position));
  const graded = qs.filter((q) => q.type !== "concept");
  const correct = graded.filter((q) => results[q.id] === true).length;
  const missed = graded
    .filter((q) => results[q.id] === false)
    .map((q) => q.prompt.replace(/\*/g, ""));
  const accuracy = graded.length ? correct / graded.length : 1;
  const xp =
    Math.round(xpReward * (0.5 + 0.5 * accuracy)) + (accuracy === 1 ? 10 : 0);
  const minutes = Math.max(1, Math.round(Math.min(seconds, 3600) / 60));
  return {
    xp,
    correct,
    total: graded.length,
    minutes,
    streak: 0,
    firstTime: true,
    missed,
    guest: true,
  };
}

export async function reportProblem(
  questionId: string,
  reason: string,
  note: string,
) {
  // Stored as an attempt-less audit for now; a reports table + staff queue lands with the admin tools.
  console.info("[report]", { questionId, reason, note: note.slice(0, 500) });
  return { ok: true };
}

/** Finishes a lesson that has no questions (watch / read / practice only), then moves on. */
export async function finishStudyLesson(form: FormData) {
  const lessonId = String(form.get("lessonId") ?? "");
  const next = safeNext(String(form.get("next") ?? ""), "/courses");
  const minutes = Math.max(1, Math.min(60, Number(form.get("minutes")) || 5));
  const user = await getUser();
  if (lessonId && (user || guestMode())) await completeLesson(lessonId, minutes * 60);
  redirect(next);
}
