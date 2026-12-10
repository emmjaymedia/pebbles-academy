import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "../client";
import * as s from "../schema";
import { contentUpdates } from "../content/updates";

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
        const [lesson] = moduleIds.length
          ? await tx
              .select()
              .from(s.lessons)
              .where(and(inArray(s.lessons.moduleId, moduleIds), eq(s.lessons.slug, l.slug)))
              .limit(1)
          : [];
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
      await tx.insert(s.contentSyncs).values({ id: update.id });
      console.log(`Content update applied: ${update.id}`);
    });
  }
}
