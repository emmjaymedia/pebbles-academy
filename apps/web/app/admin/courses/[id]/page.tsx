import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, BookOpen, ClipboardList, ExternalLink, HelpCircle, PlayCircle } from "lucide-react";
import { asc } from "@/lib/db";
import { db, s } from "@/lib/db";
import { questionCounts, requireAdmin } from "@/lib/admin";
import {
  addLesson,
  addModule,
  deleteCourse,
  deleteLesson,
  deleteModule,
  moveLesson,
  moveModule,
  updateCourse,
  updateModule,
} from "@/app/actions/admin";
import { FormMessage } from "@/components/ui/Field";
import { AdminField, AdminSelect, StatusTag } from "../../ui";

type P = Promise<{ id: string }>;
type SP = Promise<{ saved?: string; error?: string }>;

const savedText: Record<string, string> = {
  created: "Course created. Add its modules and lessons below, then publish it.",
  course: "Course details saved.",
  module: "Module saved.",
  "module-deleted": "Module deleted.",
  "lesson-deleted": "Lesson deleted.",
};
const errorText: Record<string, string> = {
  confirm: "To delete the course, type its web address name exactly.",
  module: "Give the module a title.",
  lesson: "Give the lesson a title.",
};

const KIND_OPTIONS = [
  { value: "video", label: "Video lesson" },
  { value: "interactive", label: "Interactive" },
  { value: "quiz", label: "Quiz" },
  { value: "lab", label: "Lab / project" },
];

export default async function AdminCourse({ params, searchParams }: { params: P; searchParams: SP }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const course = await db.query.courses.findFirst({
    where: (c, { eq }) => eq(c.id, id),
    with: {
      modules: {
        orderBy: (m, { asc: a }) => [a(m.position)],
        with: { lessons: { orderBy: (l, { asc: a }) => [a(l.position)] } },
      },
    },
  });
  if (!course) notFound();
  const subjects = await db.select().from(s.subjects).orderBy(asc(s.subjects.position));
  const counts = await questionCounts(course.modules.flatMap((m) => m.lessons.map((l) => l.id)));

  return (
    <div>
      <p className="text-[0.875rem] font-bold text-muted">
        <Link href="/admin" className="hover:underline">
          Courses
        </Link>{" "}
        / {course.title}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="t-h2">{course.title}</h1>
        <StatusTag status={course.status} />
        <Link href={`/courses/${course.slug}`} target="_blank" className="btn btn-ghost btn-sm ml-auto">
          <ExternalLink className="size-4" aria-hidden /> View course page
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {saved && savedText[saved] && <FormMessage ok>{savedText[saved]}</FormMessage>}
        {error && errorText[error] && <FormMessage>{errorText[error]}</FormMessage>}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* ── Modules & lessons ─────────────────────── */}
        <section id="modules" aria-labelledby="modules-h" className="scroll-mt-6">
          <h2 id="modules-h" className="t-h3">
            Modules and lessons
          </h2>
          <div className="mt-5 space-y-5">
            {course.modules.map((m, mi) => (
              <div key={m.id} id={`module-${m.id}`} className="card scroll-mt-6 p-5">
                <div className="flex items-start gap-3">
                  <span className="tag tag-action mt-1 shrink-0">Module {m.position}</span>
                  <form action={updateModule} className="grid flex-1 gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <input type="hidden" name="id" value={m.id} />
                    <AdminField id={`mt-${m.id}`} label="Module title" name="title" defaultValue={m.title} required />
                    <AdminField id={`ms-${m.id}`} label="Summary" name="summary" defaultValue={m.summary ?? ""} />
                    <button className="btn btn-secondary btn-sm h-[48px]">Save</button>
                  </form>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <MoveButtons action={moveModule} id={m.id} first={mi === 0} last={mi === course.modules.length - 1} what="module" />
                  <details className="ml-auto">
                    <summary className="btn btn-ghost btn-sm cursor-pointer list-none text-danger-edge">Delete module</summary>
                    <form action={deleteModule} className="mt-2 rounded-xl bg-danger-soft p-3 text-[0.875rem]">
                      <input type="hidden" name="id" value={m.id} />
                      <p>This removes the module and its {m.lessons.length} lessons, videos and readings. It can’t be undone.</p>
                      <button className="btn btn-danger btn-sm mt-2">Yes, delete “{m.title}”</button>
                    </form>
                  </details>
                </div>

                <ol className="mt-4 divide-y divide-line-soft rounded-2xl border border-line-soft">
                  {m.lessons.map((l, li) => {
                    const q = counts.get(l.id) ?? 0;
                    return (
                      <li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                        <span className="w-8 text-[0.8125rem] font-bold text-muted">
                          {m.position}.{l.position}
                        </span>
                        <Link href={`/admin/lessons/${l.id}`} className="min-w-[160px] flex-1 font-bold text-action hover:underline">
                          {l.title}
                        </Link>
                        <span className="flex items-center gap-2 text-muted" aria-label="Lesson content">
                          <PlayCircle className={l.videoUrl ? "size-4 text-action" : "size-4 opacity-30"} aria-label={l.videoUrl ? "Has video" : "No video"} />
                          <BookOpen className={l.reading ? "size-4 text-action" : "size-4 opacity-30"} aria-label={l.reading ? "Has reading" : "No reading"} />
                          <ClipboardList className={l.practice ? "size-4 text-action" : "size-4 opacity-30"} aria-label={l.practice ? "Has practice" : "No practice"} />
                          <span className="inline-flex items-center gap-1 text-[0.8125rem]">
                            <HelpCircle className="size-4" aria-hidden /> {q}
                          </span>
                        </span>
                        <MoveButtons action={moveLesson} id={l.id} first={li === 0} last={li === m.lessons.length - 1} what="lesson" />
                        <form action={deleteLesson}>
                          <input type="hidden" name="id" value={l.id} />
                          <ConfirmButton label={`Delete lesson “${l.title}”`} />
                        </form>
                      </li>
                    );
                  })}
                  {!m.lessons.length && <li className="px-4 py-4 text-[0.9375rem] text-muted">No lessons in this module yet.</li>}
                </ol>

                <form action={addLesson} className="mt-4 grid gap-2 sm:grid-cols-[1fr_180px_auto] sm:items-end">
                  <input type="hidden" name="moduleId" value={m.id} />
                  <AdminField id={`nl-${m.id}`} label="New lesson" name="title" placeholder="Lesson title" required />
                  <AdminSelect id={`nk-${m.id}`} label="Type" name="kind" options={KIND_OPTIONS} defaultValue="video" />
                  <button className="btn btn-primary btn-sm h-[48px]">Add lesson</button>
                </form>
              </div>
            ))}
          </div>

          <form action={addModule} className="card mt-5 grid gap-2 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="courseId" value={course.id} />
            <AdminField id="new-module-title" label="New module" name="title" placeholder="Module title" required />
            <AdminField id="new-module-summary" label="Summary" name="summary" placeholder="Optional" />
            <button className="btn btn-primary btn-sm h-[48px]">Add module</button>
          </form>
        </section>

        {/* ── Course details ───────────────────────── */}
        <aside className="space-y-6">
          <form action={updateCourse} className="card space-y-4 p-6">
            <h2 className="t-title">Course details</h2>
            <input type="hidden" name="id" value={course.id} />
            <AdminSelect
              label="Status"
              name="status"
              defaultValue={course.status}
              options={[
                { value: "draft", label: "Draft (hidden)" },
                { value: "in_review", label: "In review (hidden)" },
                { value: "published", label: "Published (visible)" },
                { value: "archived", label: "Archived (hidden)" },
              ]}
            />
            <AdminField label="Title" name="title" defaultValue={course.title} required />
            <AdminField label="Web address name" name="slug" defaultValue={course.slug} help={`pebbles-academy.vercel.app/courses/${course.slug}`} />
            <AdminField label="One-line description" name="subtitle" defaultValue={course.subtitle} textarea rows={3} />
            <div className="grid grid-cols-2 gap-3">
              <AdminSelect label="Subject" name="subjectId" defaultValue={course.subjectId} options={subjects.map((x) => ({ value: x.id, label: x.name }))} />
              <AdminSelect
                label="Format"
                name="format"
                defaultValue={course.format}
                options={[
                  { value: "bite_size", label: "Bite-size" },
                  { value: "expert", label: "Expert" },
                  { value: "cohort", label: "Cohort" },
                ]}
              />
              <AdminField label="Level" name="level" defaultValue={course.level} />
              <AdminField label="Length" name="durationLabel" defaultValue={course.durationLabel} />
            </div>
            <AdminField label="Instructor title" name="instructorTitle" defaultValue={course.instructorTitle ?? ""} placeholder="Product designer" />
            <AdminField
              label="What learners will be able to do"
              name="outcomes"
              textarea
              rows={5}
              defaultValue={course.outcomes.join("\n")}
              help="One outcome per line."
            />
            <button className="btn btn-primary btn-block">Save course</button>
          </form>

          <details id="delete" className="card p-6">
            <summary className="cursor-pointer font-bold text-danger-edge">Delete this course</summary>
            <form action={deleteCourse} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={course.id} />
              <p className="text-[0.9375rem]">
                This removes the course with all its modules, lessons, videos and learner progress. It can’t be undone. Type{" "}
                <strong>{course.slug}</strong> to confirm.
              </p>
              <AdminField label="Web address name" name="confirm" id="confirm-delete" autoComplete="off" />
              <button className="btn btn-danger btn-block">Delete course</button>
            </form>
          </details>
        </aside>
      </div>
    </div>
  );
}

function MoveButtons({
  action,
  id,
  first,
  last,
  what,
}: {
  action: (form: FormData) => Promise<void>;
  id: string;
  first: boolean;
  last: boolean;
  what: string;
}) {
  return (
    <form action={action} className="flex gap-1">
      <input type="hidden" name="id" value={id} />
      <button name="dir" value="up" disabled={first} aria-label={`Move ${what} up`} className="btn btn-ghost btn-sm !px-2">
        <ArrowUp className="size-4" />
      </button>
      <button name="dir" value="down" disabled={last} aria-label={`Move ${what} down`} className="btn btn-ghost btn-sm !px-2">
        <ArrowDown className="size-4" />
      </button>
    </form>
  );
}

function ConfirmButton({ label }: { label: string }) {
  return (
    <details className="relative">
      <summary className="btn btn-ghost btn-sm cursor-pointer list-none text-danger-edge">Delete</summary>
      <div className="absolute right-0 z-10 mt-1 w-64 rounded-xl bg-white p-3 text-[0.875rem] shadow-e2">
        <p>This removes the lesson, its video and reading. It can’t be undone.</p>
        <button className="btn btn-danger btn-sm btn-block mt-2">{label}</button>
      </div>
    </details>
  );
}
