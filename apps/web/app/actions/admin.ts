"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { and, asc, eq, gt, lt, desc, ne, sql } from "@/lib/db";
import { db, s } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

/* ── Helpers ─────────────────────────────────────────── */

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const num = (form: FormData, key: string, fallback: number, min: number, max: number) => {
  const n = Math.round(Number(form.get(key)));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const lines = (form: FormData, key: string) =>
  str(form, key)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "untitled"
  );
}

const FORMATS = ["bite_size", "expert", "cohort"] as const;
const STATUSES = ["draft", "in_review", "published", "archived"] as const;
const KINDS = ["interactive", "video", "quiz", "lab"] as const;
const pick = <T extends string>(value: string, allowed: readonly T[], fallback: T): T =>
  (allowed as readonly string[]).includes(value) ? (value as T) : fallback;

/** Everything public reads the catalogue, so refresh all pages after an edit. */
function refresh() {
  revalidatePath("/", "layout");
}

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Deletes a file we stored in Vercel Blob. Links to anywhere else are left alone. */
async function deleteBlob(url: string | null | undefined) {
  if (!url || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    if (new URL(url).hostname.endsWith(".blob.vercel-storage.com")) await del(url);
  } catch (e) {
    console.warn("[admin] could not delete blob", e);
  }
}

async function uniqueCourseSlug(base: string, exceptId?: string) {
  let slug = base;
  for (let i = 2; ; i++) {
    const [taken] = await db
      .select({ id: s.courses.id })
      .from(s.courses)
      .where(exceptId ? and(eq(s.courses.slug, slug), ne(s.courses.id, exceptId)) : eq(s.courses.slug, slug))
      .limit(1);
    if (!taken) return slug;
    slug = `${base}-${i}`;
  }
}

async function courseOfModule(moduleId: string) {
  const [m] = await db.select().from(s.modules).where(eq(s.modules.id, moduleId)).limit(1);
  return m ?? null;
}

async function lessonWithCourse(lessonId: string) {
  const [row] = await db
    .select({ lesson: s.lessons, module: s.modules })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(eq(s.lessons.id, lessonId))
    .limit(1);
  return row ?? null;
}

async function uniqueLessonSlug(courseId: string, base: string, exceptId?: string) {
  const rows = await db
    .select({ id: s.lessons.id, slug: s.lessons.slug })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(eq(s.modules.courseId, courseId));
  const used = new Set(rows.filter((r) => r.id !== exceptId).map((r) => r.slug));
  let slug = base;
  for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

/** Keeps the "12 lessons" label on course cards in step with the real count. */
async function syncUnitLabel(courseId: string) {
  const [course] = await db.select().from(s.courses).where(eq(s.courses.id, courseId)).limit(1);
  if (!course || course.format === "cohort") return;
  const [{ n } = { n: 0 }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(eq(s.modules.courseId, courseId));
  const unit = course.format === "expert" ? "video" : "lesson";
  await db
    .update(s.courses)
    .set({ unitLabel: `${n} ${unit}${n === 1 ? "" : "s"}`, updatedAt: new Date() })
    .where(eq(s.courses.id, courseId));
}

/* ── Courses ─────────────────────────────────────────── */

export async function createCourse(form: FormData) {
  await requireAdmin();
  const title = str(form, "title");
  if (!title) redirect("/admin?error=title");
  const subjectId = str(form, "subjectId") || "design";
  const [subject] = await db.select().from(s.subjects).where(eq(s.subjects.id, subjectId)).limit(1);
  const format = pick(str(form, "format"), FORMATS, "bite_size");
  const slug = await uniqueCourseSlug(slugify(str(form, "slug") || title));
  const [course] = await db
    .insert(s.courses)
    .values({
      slug,
      title,
      subtitle: str(form, "subtitle") || title,
      subjectId: subject?.id ?? "design",
      format,
      durationLabel: "About 1 hour",
      unitLabel: format === "expert" ? "0 videos" : "0 lessons",
      status: "draft",
    })
    .returning({ id: s.courses.id });
  refresh();
  redirect(`/admin/courses/${course!.id}?saved=created`);
}

export async function updateCourse(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const [course] = await db.select().from(s.courses).where(eq(s.courses.id, id)).limit(1);
  if (!course) redirect("/admin");
  const title = str(form, "title") || course.title;
  const slug = await uniqueCourseSlug(slugify(str(form, "slug") || title), id);
  const subjectId = str(form, "subjectId");
  const [subject] = subjectId ? await db.select().from(s.subjects).where(eq(s.subjects.id, subjectId)).limit(1) : [];
  await db
    .update(s.courses)
    .set({
      title,
      slug,
      subtitle: str(form, "subtitle") || course.subtitle,
      subjectId: subject?.id ?? course.subjectId,
      format: pick(str(form, "format"), FORMATS, course.format),
      status: pick(str(form, "status"), STATUSES, course.status),
      level: str(form, "level") || course.level,
      durationLabel: str(form, "durationLabel") || course.durationLabel,
      instructorTitle: str(form, "instructorTitle") || null,
      outcomes: lines(form, "outcomes"),
      updatedAt: new Date(),
    })
    .where(eq(s.courses.id, id));
  await syncUnitLabel(id);
  refresh();
  redirect(`/admin/courses/${id}?saved=course`);
}

export async function deleteCourse(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const [course] = await db.select().from(s.courses).where(eq(s.courses.id, id)).limit(1);
  if (!course) redirect("/admin");
  if (str(form, "confirm") !== course.slug) redirect(`/admin/courses/${id}?error=confirm#delete`);
  const videos = await db
    .select({ url: s.lessons.videoUrl })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(eq(s.modules.courseId, id));
  await db.delete(s.courses).where(eq(s.courses.id, id)); // modules, lessons and questions cascade
  for (const v of videos) await deleteBlob(v.url);
  refresh();
  redirect("/admin?saved=deleted");
}

/* ── Modules ─────────────────────────────────────────── */

export async function addModule(form: FormData) {
  await requireAdmin();
  const courseId = str(form, "courseId");
  const title = str(form, "title");
  if (!title) redirect(`/admin/courses/${courseId}?error=module#modules`);
  const [last] = await db
    .select({ position: s.modules.position })
    .from(s.modules)
    .where(eq(s.modules.courseId, courseId))
    .orderBy(desc(s.modules.position))
    .limit(1);
  await db.insert(s.modules).values({ courseId, title, summary: str(form, "summary") || null, position: (last?.position ?? 0) + 1 });
  refresh();
  redirect(`/admin/courses/${courseId}?saved=module#modules`);
}

export async function updateModule(form: FormData) {
  await requireAdmin();
  const m = await courseOfModule(str(form, "id"));
  if (!m) redirect("/admin");
  await db
    .update(s.modules)
    .set({ title: str(form, "title") || m.title, summary: str(form, "summary") || null })
    .where(eq(s.modules.id, m.id));
  refresh();
  redirect(`/admin/courses/${m.courseId}?saved=module#module-${m.id}`);
}

export async function moveModule(form: FormData) {
  await requireAdmin();
  const m = await courseOfModule(str(form, "id"));
  if (!m) redirect("/admin");
  const up = str(form, "dir") === "up";
  const [other] = await db
    .select()
    .from(s.modules)
    .where(and(eq(s.modules.courseId, m.courseId), up ? lt(s.modules.position, m.position) : gt(s.modules.position, m.position)))
    .orderBy(up ? desc(s.modules.position) : asc(s.modules.position))
    .limit(1);
  if (other) {
    await db.update(s.modules).set({ position: other.position }).where(eq(s.modules.id, m.id));
    await db.update(s.modules).set({ position: m.position }).where(eq(s.modules.id, other.id));
  }
  refresh();
  redirect(`/admin/courses/${m.courseId}#module-${m.id}`);
}

export async function deleteModule(form: FormData) {
  await requireAdmin();
  const m = await courseOfModule(str(form, "id"));
  if (!m) redirect("/admin");
  const videos = await db.select({ url: s.lessons.videoUrl }).from(s.lessons).where(eq(s.lessons.moduleId, m.id));
  await db.delete(s.modules).where(eq(s.modules.id, m.id));
  for (const v of videos) await deleteBlob(v.url);
  const rest = await db.select().from(s.modules).where(eq(s.modules.courseId, m.courseId)).orderBy(asc(s.modules.position));
  for (const [i, r] of rest.entries()) {
    if (r.position !== i + 1) await db.update(s.modules).set({ position: i + 1 }).where(eq(s.modules.id, r.id));
  }
  await syncUnitLabel(m.courseId);
  refresh();
  redirect(`/admin/courses/${m.courseId}?saved=module-deleted#modules`);
}

/* ── Lessons ─────────────────────────────────────────── */

export async function addLesson(form: FormData) {
  await requireAdmin();
  const m = await courseOfModule(str(form, "moduleId"));
  if (!m) redirect("/admin");
  const title = str(form, "title");
  if (!title) redirect(`/admin/courses/${m.courseId}?error=lesson#module-${m.id}`);
  const [last] = await db
    .select({ position: s.lessons.position })
    .from(s.lessons)
    .where(eq(s.lessons.moduleId, m.id))
    .orderBy(desc(s.lessons.position))
    .limit(1);
  const [lesson] = await db
    .insert(s.lessons)
    .values({
      moduleId: m.id,
      title,
      slug: await uniqueLessonSlug(m.courseId, slugify(title)),
      kind: pick(str(form, "kind"), KINDS, "video"),
      minutes: 5,
      position: (last?.position ?? 0) + 1,
    })
    .returning({ id: s.lessons.id });
  await syncUnitLabel(m.courseId);
  refresh();
  redirect(`/admin/lessons/${lesson!.id}?saved=created`);
}

export async function updateLesson(form: FormData) {
  await requireAdmin();
  const row = await lessonWithCourse(str(form, "id"));
  if (!row) redirect("/admin");
  const { lesson, module: m } = row;
  const title = str(form, "title") || lesson.title;
  const videoLink = str(form, "videoUrl");
  if (videoLink && !isHttpsUrl(videoLink)) redirect(`/admin/lessons/${lesson.id}?error=video`);
  await db
    .update(s.lessons)
    .set({
      title,
      slug: await uniqueLessonSlug(m.courseId, slugify(str(form, "slug") || title), lesson.id),
      summary: str(form, "summary") || null,
      kind: pick(str(form, "kind"), KINDS, lesson.kind),
      minutes: num(form, "minutes", lesson.minutes, 1, 120),
      xpReward: num(form, "xpReward", lesson.xpReward, 0, 500),
      isFree: form.get("isFree") === "on",
      videoUrl: videoLink || lesson.videoUrl,
      reading: str(form, "reading") || null,
      practice: str(form, "practice") || null,
    })
    .where(eq(s.lessons.id, lesson.id));
  refresh();
  redirect(`/admin/lessons/${lesson.id}?saved=lesson`);
}

export async function moveLesson(form: FormData) {
  await requireAdmin();
  const row = await lessonWithCourse(str(form, "id"));
  if (!row) redirect("/admin");
  const { lesson, module: m } = row;
  const up = str(form, "dir") === "up";
  const [other] = await db
    .select()
    .from(s.lessons)
    .where(and(eq(s.lessons.moduleId, m.id), up ? lt(s.lessons.position, lesson.position) : gt(s.lessons.position, lesson.position)))
    .orderBy(up ? desc(s.lessons.position) : asc(s.lessons.position))
    .limit(1);
  if (other) {
    await db.update(s.lessons).set({ position: other.position }).where(eq(s.lessons.id, lesson.id));
    await db.update(s.lessons).set({ position: lesson.position }).where(eq(s.lessons.id, other.id));
  }
  refresh();
  redirect(`/admin/courses/${m.courseId}#module-${m.id}`);
}

export async function deleteLesson(form: FormData) {
  await requireAdmin();
  const row = await lessonWithCourse(str(form, "id"));
  if (!row) redirect("/admin");
  const { lesson, module: m } = row;
  await db.delete(s.lessons).where(eq(s.lessons.id, lesson.id));
  await deleteBlob(lesson.videoUrl);
  const rest = await db.select().from(s.lessons).where(eq(s.lessons.moduleId, m.id)).orderBy(asc(s.lessons.position));
  for (const [i, r] of rest.entries()) {
    if (r.position !== i + 1) await db.update(s.lessons).set({ position: i + 1 }).where(eq(s.lessons.id, r.id));
  }
  await syncUnitLabel(m.courseId);
  refresh();
  redirect(`/admin/courses/${m.courseId}?saved=lesson-deleted#module-${m.id}`);
}

/** Called by the uploader once a video has landed in Blob storage. */
export async function setLessonVideo(lessonId: string, url: string) {
  await requireAdmin();
  if (!isHttpsUrl(url)) throw new Error("That video link isn’t valid.");
  const row = await lessonWithCourse(lessonId);
  if (!row) throw new Error("Lesson not found");
  await db.update(s.lessons).set({ videoUrl: url }).where(eq(s.lessons.id, lessonId));
  if (row.lesson.videoUrl && row.lesson.videoUrl !== url) await deleteBlob(row.lesson.videoUrl);
  refresh();
}

export async function removeLessonVideo(form: FormData) {
  await requireAdmin();
  const row = await lessonWithCourse(str(form, "id"));
  if (!row) redirect("/admin");
  await db.update(s.lessons).set({ videoUrl: null }).where(eq(s.lessons.id, row.lesson.id));
  await deleteBlob(row.lesson.videoUrl);
  refresh();
  redirect(`/admin/lessons/${row.lesson.id}?saved=video-removed`);
}

/* ── Questions ───────────────────────────────────────── */

const pct = (form: FormData, key: string) => {
  const n = Number(form.get(key));
  return Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n)) * 10) / 10 : NaN;
};

/** Adds a "tap where you would press" question to a lesson. */
export async function createTapQuestion(form: FormData) {
  await requireAdmin();
  const row = await lessonWithCourse(str(form, "lessonId"));
  if (!row) redirect("/admin");
  const back = `/admin/lessons/${row.lesson.id}`;
  const prompt = str(form, "prompt");
  const image = str(form, "image");
  if (!prompt || !isHttpsUrl(image)) redirect(`${back}?error=question#questions`);
  let answer: number[] | null = null;
  if (form.get("noAnswer") !== "on") {
    const box = [pct(form, "x"), pct(form, "y"), pct(form, "w"), pct(form, "h")];
    if (box.some((n) => Number.isNaN(n)) || box[2]! < 1 || box[3]! < 1) redirect(`${back}?error=area#questions`);
    answer = box;
  }
  const [last] = await db
    .select({ position: s.questions.position })
    .from(s.questions)
    .where(eq(s.questions.lessonId, row.lesson.id))
    .orderBy(desc(s.questions.position))
    .limit(1);
  await db.insert(s.questions).values({
    lessonId: row.lesson.id,
    position: (last?.position ?? 0) + 1,
    type: "tap",
    overline: str(form, "overline") || "Tap the main job",
    prompt,
    body: str(form, "body") || null,
    image,
    peekSeconds: num(form, "peekSeconds", 0, 0, 15) || null,
    answer,
    explanation: str(form, "explanation") || null,
    hint: str(form, "hint") || null,
  });
  refresh();
  redirect(`${back}?saved=question#questions`);
}

async function questionWithLesson(id: string) {
  const [q] = await db.select().from(s.questions).where(eq(s.questions.id, id)).limit(1);
  return q ?? null;
}

export async function moveQuestion(form: FormData) {
  await requireAdmin();
  const q = await questionWithLesson(str(form, "id"));
  if (!q) redirect("/admin");
  const up = str(form, "dir") === "up";
  const [other] = await db
    .select()
    .from(s.questions)
    .where(and(eq(s.questions.lessonId, q.lessonId), up ? lt(s.questions.position, q.position) : gt(s.questions.position, q.position)))
    .orderBy(up ? desc(s.questions.position) : asc(s.questions.position))
    .limit(1);
  if (other) {
    await db.update(s.questions).set({ position: other.position }).where(eq(s.questions.id, q.id));
    await db.update(s.questions).set({ position: q.position }).where(eq(s.questions.id, other.id));
  }
  refresh();
  redirect(`/admin/lessons/${q.lessonId}#questions`);
}

export async function deleteQuestion(form: FormData) {
  await requireAdmin();
  const q = await questionWithLesson(str(form, "id"));
  if (!q) redirect("/admin");
  await db.delete(s.questions).where(eq(s.questions.id, q.id));
  await deleteBlob(q.image);
  const rest = await db.select().from(s.questions).where(eq(s.questions.lessonId, q.lessonId)).orderBy(asc(s.questions.position));
  for (const [i, r] of rest.entries()) {
    if (r.position !== i + 1) await db.update(s.questions).set({ position: i + 1 }).where(eq(s.questions.id, r.id));
  }
  refresh();
  redirect(`/admin/lessons/${q.lessonId}?saved=question-deleted#questions`);
}
