import "server-only";
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  or,
  sql,
} from "@/lib/db";
import { guestMode } from "./access";
import { db, s } from "./db";
import type { CourseCardData } from "@/components/site/blocks";

export type CourseRow = typeof s.courses.$inferSelect;

export async function listCourses(
  opts: {
    subject?: string;
    format?: string;
    q?: string;
    level?: string;
    free?: boolean;
  } = {},
) {
  const where = [eq(s.courses.status, "published")];
  if (opts.subject) where.push(eq(s.courses.subjectId, opts.subject));
  if (opts.format && ["bite_size", "expert", "cohort"].includes(opts.format))
    where.push(eq(s.courses.format, opts.format as "bite_size"));
  if (opts.level) where.push(eq(s.courses.level, opts.level));
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_]/g, "")}%`;
    where.push(
      or(ilike(s.courses.title, like), ilike(s.courses.subtitle, like))!,
    );
  }
  return db
    .select()
    .from(s.courses)
    .where(and(...where))
    .orderBy(desc(s.courses.popularity));
}

/**
 * Courses with at least one lesson ready to take (a video or reading; a quiz lesson needs questions).
 * Outside guest mode every course counts as ready.
 */
export async function readyCourseIds(): Promise<Set<string> | null> {
  if (!guestMode()) return null;
  const rows = await db
    .selectDistinct({ id: s.modules.courseId })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(
      or(
        isNotNull(s.lessons.videoUrl),
        isNotNull(s.lessons.reading),
        and(
          eq(s.lessons.kind, "quiz"),
          sql`exists (select 1 from questions q where q.lesson_id = "lessons"."id")`,
        ),
      ),
    );
  return new Set(rows.map((r) => r.id));
}

/** Ready courses first, keeping the original order within each group. */
export function readyFirst<T extends { id: string }>(
  rows: T[],
  ready: Set<string> | null,
) {
  if (!ready) return rows;
  return [
    ...rows.filter((r) => ready.has(r.id)),
    ...rows.filter((r) => !ready.has(r.id)),
  ];
}

export function courseCard(
  c: CourseRow,
  ready: Set<string> | null = null,
): CourseCardData {
  return {
    href: `/courses/${c.slug}`,
    title: c.title,
    subject: c.subjectId,
    format: c.format,
    meta: `${c.unitLabel} · ${c.level}`,
    soon: !!ready && !ready.has(c.id),
  };
}

export async function listCohorts() {
  const rows = await db
    .select()
    .from(s.cohorts)
    .where(eq(s.cohorts.status, "published"))
    .orderBy(asc(s.cohorts.startsOn));
  return Promise.all(
    rows.map(async (c) => ({ ...c, seatsLeft: await seatsLeft(c) })),
  );
}

export async function seatsLeft(c: typeof s.cohorts.$inferSelect) {
  const [{ n } = { n: 0 }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(s.cohortSeats)
    .where(
      and(
        eq(s.cohortSeats.cohortId, c.id),
        inArray(s.cohortSeats.status, ["held", "paid"]),
      ),
    );
  return Math.max(0, c.seatsTotal - c.seatsReserved - n);
}

export function cohortCard(
  c: typeof s.cohorts.$inferSelect & { seatsLeft: number },
): CourseCardData {
  return {
    href: `/cohorts/${c.slug}`,
    title: c.title,
    subject: c.subjectId,
    format: "cohort",
    meta: `${c.weeks.length} weeks · ${c.seatsLeft} seats left`,
    soon: guestMode(),
  };
}

export async function getCohort(slug: string) {
  const [c] = await db
    .select()
    .from(s.cohorts)
    .where(eq(s.cohorts.slug, slug))
    .limit(1);
  if (!c) return null;
  return { ...c, seatsLeft: await seatsLeft(c) };
}

export type CourseDetail = NonNullable<Awaited<ReturnType<typeof getCourse>>>;

export async function getCourse(slug: string) {
  const course = await db.query.courses.findFirst({
    where: (c, { eq: e }) => e(c.slug, slug),
    with: {
      instructor: { columns: { id: true, name: true } },
      modules: {
        orderBy: (m, { asc: a }) => [a(m.position)],
        with: { lessons: { orderBy: (l, { asc: a }) => [a(l.position)] } },
      },
    },
  });
  if (!course) return null;
  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const counts = lessonIds.length
    ? await db
        .select({
          lessonId: s.questions.lessonId,
          n: sql<number>`count(*)::int`,
        })
        .from(s.questions)
        .where(inArray(s.questions.lessonId, lessonIds))
        .groupBy(s.questions.lessonId)
    : [];
  const playable = new Map(counts.map((c) => [c.lessonId, c.n]));
  return {
    ...course,
    modules: course.modules.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) => ({
        ...l,
        questionCount: playable.get(l.id) ?? 0,
      })),
    })),
    lessonCount: lessonIds.length,
    freeCount: course.modules.flatMap((m) => m.lessons).filter((l) => l.isFree)
      .length,
  };
}

export async function listPlans() {
  return db
    .select()
    .from(s.plans)
    .where(eq(s.plans.active, true))
    .orderBy(asc(s.plans.intervalMonths));
}

export async function listSubjects() {
  return db.select().from(s.subjects).orderBy(asc(s.subjects.position));
}
