"use server";

import { and, asc, desc, eq, inArray } from "@/lib/db";
import { db, s } from "@/lib/db";
import { getUser, guestId } from "@/lib/auth";
import { ensureEnrolled, hasPlus, recordActivity } from "@/lib/learning";

export type CheckResult = {
  correct: boolean;
  answer: number | number[] | null;
  explanation: string | null;
  why: { option: string; note: string; correct: boolean }[] | null;
};

function grade(type: string, answer: unknown, response: unknown): boolean {
  if (type === "concept") return true;
  if (Array.isArray(answer)) return Array.isArray(response) && answer.length === response.length && answer.every((v, i) => v === response[i]);
  return typeof response === "number" && response === answer;
}

/** Grades a single answer on the server. Works for signed-in learners and guests (try-it flow). */
export async function checkAnswer(questionId: string, response: number | number[]): Promise<CheckResult> {
  const [q] = await db.select().from(s.questions).where(eq(s.questions.id, questionId)).limit(1);
  if (!q) throw new Error("Question not found");
  const user = await getUser();

  if (user) {
    const [row] = await db
      .select({ isFree: s.lessons.isFree })
      .from(s.lessons)
      .where(eq(s.lessons.id, q.lessonId))
      .limit(1);
    if (row && !row.isFree && !(await hasPlus(user.id))) throw new Error("This lesson needs Academy Plus");
  }

  const correct = grade(q.type, q.answer, response);
  await db.insert(s.attempts).values({
    userId: user?.id ?? null,
    guestId: user ? null : await guestId(),
    questionId,
    response,
    correct,
  });
  return { correct, answer: q.answer ?? null, explanation: q.explanation ?? null, why: q.whyBreakdown ?? null };
}

export type LessonSummary = {
  xp: number;
  correct: number;
  total: number;
  minutes: number;
  streak: number;
  firstTime: boolean;
  missed: string[];
};

/** Completes a lesson. Accuracy is computed from the learner's own recorded attempts, not from the client. */
export async function completeLesson(lessonId: string, seconds: number): Promise<LessonSummary> {
  const user = await getUser();
  if (!user) throw new Error("Sign in to save your progress");

  const [lesson] = await db.select().from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1);
  if (!lesson) throw new Error("Lesson not found");
  const [mod] = await db.select().from(s.modules).where(eq(s.modules.id, lesson.moduleId)).limit(1);

  const qs = await db.select().from(s.questions).where(eq(s.questions.lessonId, lessonId)).orderBy(asc(s.questions.position));
  const graded = qs.filter((q) => q.type !== "concept");
  const attempts = graded.length
    ? await db
        .select()
        .from(s.attempts)
        .where(and(eq(s.attempts.userId, user.id), inArray(s.attempts.questionId, graded.map((q) => q.id))))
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
  const missed = graded.filter((q) => firstTry.has(q.id) && !firstTry.get(q.id)).map((q) => q.prompt.replace(/\*/g, ""));

  const [existing] = await db
    .select()
    .from(s.lessonProgress)
    .where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.lessonId, lessonId)))
    .limit(1);
  const firstTime = existing?.status !== "completed";
  const accuracy = graded.length ? correct / graded.length : 1;
  const xp = firstTime ? Math.round(lesson.xpReward * (0.5 + 0.5 * accuracy)) + (accuracy === 1 ? 10 : 0) : 5;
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
      set: { status: "completed", correct, total: graded.length, completedAt: new Date(), updatedAt: new Date() },
    });
  if (mod) await ensureEnrolled(user.id, mod.courseId);
  await recordActivity(user.id, minutes, xp);
  const [fresh] = await db.select({ streak: s.users.streakDays }).from(s.users).where(eq(s.users.id, user.id));

  return { xp, correct, total: graded.length, minutes, streak: fresh?.streak ?? 0, firstTime, missed };
}

export async function reportProblem(questionId: string, reason: string, note: string) {
  // Stored as an attempt-less audit for now; a reports table + staff queue lands with the admin tools.
  console.info("[report]", { questionId, reason, note: note.slice(0, 500) });
  return { ok: true };
}
