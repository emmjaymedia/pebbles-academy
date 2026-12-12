import "server-only";
import type { getPath } from "./learning";
import type { OutlineData } from "@/components/lesson/CourseOutline";

type Path = NonNullable<Awaited<ReturnType<typeof getPath>>>;

/**
 * The course outline shown beside a lesson. Built from the course's own modules and lessons,
 * so it works for every course without any per-course setup. Only what the outline needs is
 * sent to the browser (no readings, no answers).
 */
export function buildOutline(path: Path, pathHref: string): OutlineData {
  return {
    courseSlug: path.course.slug,
    courseTitle: path.course.title,
    pathHref,
    modules: path.modules.map((m) => ({
      id: m.id,
      position: m.position,
      title: m.title,
      lessons: m.lessons.map((l) => ({
        id: l.id,
        slug: l.slug,
        title: l.title,
        kind: l.kind,
        minutes: l.minutes,
        questionCount: l.questionCount,
        video: !!l.videoUrl,
        reading: !!l.reading,
        ready: l.ready,
        done: l.state === "done",
        plus: l.needsPlus,
      })),
    })),
  };
}

/** "Module 2 · Lesson 3 of 8", for the lesson header. */
export function lessonWhere(path: Path, lessonId: string) {
  const m = path.modules.find((x) => x.lessons.some((l) => l.id === lessonId));
  if (!m) return null;
  const i = m.lessons.findIndex((l) => l.id === lessonId);
  return `Module ${m.position} · Lesson ${i + 1} of ${m.lessons.length}`;
}
