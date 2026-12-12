import { and, eq, gt, inArray, sql } from "drizzle-orm";
import { getDb } from "../client";
import * as s from "../schema";
import { contentUpdates } from "../content/updates";
import type { ContentLesson } from "../content/updates/types";

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

/** Applies content updates that haven't run yet. Safe to run on every deploy. */
export async function applyContentUpdates() {
  const db = getDb();
  const done = new Set((await db.select({ id: s.contentSyncs.id }).from(s.contentSyncs)).map((r) => r.id));
  for (const update of contentUpdates) {
    if (done.has(update.id)) continue;
    await db.transaction(async (tx) => {
      const [course] = await tx.select().from(s.courses).where(eq(s.courses.slug, update.courseSlug)).limit(1);
      if (!course) {
        console.warn(`Content update ${update.id}: course "${update.courseSlug}" not found, skipped.`);
        return;
      }
      const modules = await tx.select({ id: s.modules.id }).from(s.modules).where(eq(s.modules.courseId, course.id));
      const moduleIds = modules.map((m) => m.id);
      for (const l of update.lessons) {
        let [lesson]: (typeof s.lessons.$inferSelect | undefined)[] = moduleIds.length
          ? await tx
              .select()
              .from(s.lessons)
              .where(and(inArray(s.lessons.moduleId, moduleIds), eq(s.lessons.slug, l.slug)))
              .limit(1)
          : [];
        if (!lesson && l.create) lesson = await createLesson(tx, course.id, l.slug, l.create);
        if (!lesson) {
          console.warn(`Content update ${update.id}: lesson "${l.slug}" not found, skipped.`);
          continue;
        }
        const set: Partial<typeof s.lessons.$inferInsert> = {};
        if (l.title !== undefined) set.title = l.title;
        if (l.summary !== undefined) set.summary = l.summary;
        if (l.minutes !== undefined) set.minutes = l.minutes;
        if (l.reading !== undefined) set.reading = l.reading;
        if (Object.keys(set).length) await tx.update(s.lessons).set(set).where(eq(s.lessons.id, lesson.id));
        if (l.questions) {
          await tx.delete(s.questions).where(eq(s.questions.lessonId, lesson.id));
          if (l.questions.length) {
            await tx.insert(s.questions).values(
              l.questions.map((q, i) => ({
                lessonId: lesson.id,
                position: i + 1,
                type: q.type,
                overline: q.overline ?? null,
                prompt: q.prompt,
                body: q.body ?? null,
                options: q.options ?? [],
                answer: q.answer ?? null,
                explanation: q.explanation ?? null,
                hint: q.hint ?? null,
                theory: q.theory ?? null,
                image: q.image ?? null,
                peekSeconds: q.peekSeconds || null,
              })),
            );
          }
        }
      }
      if (update.lessons.some((l) => l.create)) await syncUnitLabel(tx, course.id);
      await tx.insert(s.contentSyncs).values({ id: update.id });
      console.log(`Content update applied: ${update.id}`);
    });
  }
}

/** Adds a lesson that a content update brings, in place within its module. */
async function createLesson(tx: Tx, courseId: string, slug: string, c: NonNullable<ContentLesson["create"]>) {
  const [mod] = await tx
    .select()
    .from(s.modules)
    .where(and(eq(s.modules.courseId, courseId), eq(s.modules.position, c.module)))
    .limit(1);
  if (!mod) return undefined;
  const inModule = await tx.select().from(s.lessons).where(eq(s.lessons.moduleId, mod.id));
  const after = c.after ? inModule.find((x) => x.slug === c.after) : undefined;
  const last = Math.max(0, ...inModule.map((x) => x.position));
  const position = after ? after.position + 1 : last + 1;
  if (after) {
    await tx
      .update(s.lessons)
      .set({ position: sql`${s.lessons.position} + 1` })
      .where(and(eq(s.lessons.moduleId, mod.id), gt(s.lessons.position, after.position)));
  }
  const [lesson] = await tx
    .insert(s.lessons)
    .values({
      moduleId: mod.id,
      position,
      slug,
      title: c.title,
      kind: c.kind,
      xpReward: c.kind === "lab" ? 40 : c.kind === "quiz" ? 50 : 20,
    })
    .returning();
  return lesson;
}

/** Keeps the course's "N lessons" label right after lessons are added. */
async function syncUnitLabel(tx: Tx, courseId: string) {
  const [course] = await tx.select().from(s.courses).where(eq(s.courses.id, courseId)).limit(1);
  if (!course || course.format === "cohort") return;
  const [{ n } = { n: 0 }] = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(eq(s.modules.courseId, courseId));
  const unit = course.format === "expert" ? "video" : "lesson";
  await tx
    .update(s.courses)
    .set({ unitLabel: `${n} ${unit}${n === 1 ? "" : "s"}`, updatedAt: new Date() })
    .where(eq(s.courses.id, courseId));
}
