import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { asc, eq } from "@/lib/db";
import { db, s } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import {
  deleteQuestion,
  moveQuestion,
  removeLessonVideo,
  updateLesson,
} from "@/app/actions/admin";
import { TapQuestionForm } from "@/components/admin/TapQuestionForm";
import { FormMessage } from "@/components/ui/Field";
import { Markdown } from "@/components/lesson/Markdown";
import { VideoUpload } from "@/components/admin/VideoUpload";
import { InsertImage } from "@/components/admin/InsertImage";
import { AdminField, AdminSelect } from "../../ui";

type P = Promise<{ id: string }>;
type SP = Promise<{ saved?: string; error?: string }>;

const savedText: Record<string, string> = {
  created: "Lesson added. Upload its video and write its reading, then save.",
  lesson: "Lesson saved.",
  "video-removed": "Video removed.",
  question: "Question added. Open the lesson as a learner to try it.",
  "question-deleted": "Question deleted.",
};
const errorText: Record<string, string> = {
  video: "A video link must start with https://",
  question: "Add a question and upload a screen picture first.",
  area: "Drag a box over the right place to tap, or tick “No right answer”.",
};
const typeLabel: Record<string, string> = {
  choose: "Multiple choice",
  order: "Put in order",
  concept: "Info card",
  tap: "Tap the screen",
};

export default async function AdminLesson({
  params,
  searchParams,
}: {
  params: P;
  searchParams: SP;
}) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [row] = await db
    .select({ lesson: s.lessons, module: s.modules, course: s.courses })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .innerJoin(s.courses, eq(s.courses.id, s.modules.courseId))
    .where(eq(s.lessons.id, id))
    .limit(1);
  if (!row) notFound();
  const { lesson, module: m, course } = row;
  const questionRows = await db
    .select()
    .from(s.questions)
    .where(eq(s.questions.lessonId, lesson.id))
    .orderBy(asc(s.questions.position));
  const questions = questionRows.length;
  const learnerHref = `/learn/${course.slug}/${lesson.slug}`;

  return (
    <div>
      <p className="text-[0.875rem] font-bold text-muted">
        <Link href="/admin" className="hover:underline">
          Courses
        </Link>{" "}
        /{" "}
        <Link
          href={`/admin/courses/${course.id}#module-${m.id}`}
          className="hover:underline"
        >
          {course.title}
        </Link>{" "}
        / Module {m.position}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="t-h2">
          {m.position}.{lesson.position} {lesson.title}
        </h1>
        <Link
          href={learnerHref}
          target="_blank"
          className="btn btn-ghost btn-sm ml-auto"
        >
          <ExternalLink className="size-4" aria-hidden /> Open as a learner
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {saved && savedText[saved] && (
          <FormMessage ok>{savedText[saved]}</FormMessage>
        )}
        {error && errorText[error] && (
          <FormMessage>{errorText[error]}</FormMessage>
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section aria-labelledby="video-h" className="card space-y-4 p-6">
            <h2 id="video-h" className="t-title">
              Video
            </h2>
            {lesson.videoUrl ? (
              <video
                src={lesson.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full rounded-2xl bg-ink"
              />
            ) : (
              <p className="text-[0.9375rem] text-muted">No video yet.</p>
            )}
            <VideoUpload lessonId={lesson.id} hasVideo={!!lesson.videoUrl} />
            {lesson.videoUrl && (
              <form action={removeLessonVideo}>
                <input type="hidden" name="id" value={lesson.id} />
                <button className="btn btn-ghost btn-sm text-danger-edge">
                  Remove video
                </button>
              </form>
            )}
          </section>

          <form
            id="lesson-form"
            action={updateLesson}
            className="card space-y-5 p-6"
          >
            <input type="hidden" name="id" value={lesson.id} />
            <h2 className="t-title">Reading</h2>
            <AdminField
              label="Reading"
              name="reading"
              textarea
              rows={22}
              defaultValue={lesson.reading ?? ""}
              help="Markdown: # headings, **bold**, - lists, 1. numbered lists, | tables |, [links](https://…). Pictures go in with Insert picture."
              className="[&_textarea]:font-mono [&_textarea]:text-[0.875rem]"
            />
            <InsertImage lessonId={lesson.id} targetId="a-reading" />
            <AdminField
              label="Or use a video link instead of an upload"
              name="videoUrl"
              type="url"
              placeholder="https://…"
              help="Leave empty to keep the current video."
            />
            <button className="btn btn-primary btn-block">Save lesson</button>
          </form>

          {lesson.reading && (
            <section aria-labelledby="preview-h" className="space-y-4">
              <h2 id="preview-h" className="t-h3">
                Saved reading, as learners see it
              </h2>
              {lesson.reading && (
                <div className="card p-6 sm:p-8">
                  <Markdown>{lesson.reading}</Markdown>
                </div>
              )}
            </section>
          )}
          <section
            id="questions"
            aria-labelledby="questions-h"
            className="scroll-mt-6 space-y-4"
          >
            <h2 id="questions-h" className="t-h3">
              Questions ({questions})
            </h2>
            <p className="text-[0.9375rem] text-muted">
              After the video and reading, learners can take this quiz or skip
              to the next lesson.
            </p>
            {questionRows.length > 0 && (
              <ol className="card divide-y divide-line-soft">
                {questionRows.map((q, i) => (
                  <li
                    key={q.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3"
                  >
                    <span className="w-6 text-[0.8125rem] font-bold text-muted">
                      {i + 1}
                    </span>
                    {q.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={q.image}
                        alt=""
                        className="h-14 w-7 rounded border border-line-soft object-cover object-top"
                      />
                    )}
                    <span className="min-w-[180px] flex-1">
                      <span className="block font-bold">
                        {q.prompt.replace(/\*/g, "")}
                      </span>
                      <span className="text-[0.8125rem] text-muted">
                        {typeLabel[q.type] ?? q.type}
                        {q.type === "tap" &&
                          (q.answer
                            ? " · has a correct area"
                            : " · no right answer")}
                        {q.peekSeconds ? ` · shown ${q.peekSeconds}s` : ""}
                      </span>
                    </span>
                    <form action={moveQuestion} className="flex gap-1">
                      <input type="hidden" name="id" value={q.id} />
                      <button
                        name="dir"
                        value="up"
                        disabled={i === 0}
                        aria-label="Move question up"
                        className="btn btn-ghost btn-sm !px-2"
                      >
                        <ArrowUp className="size-4" />
                      </button>
                      <button
                        name="dir"
                        value="down"
                        disabled={i === questionRows.length - 1}
                        aria-label="Move question down"
                        className="btn btn-ghost btn-sm !px-2"
                      >
                        <ArrowDown className="size-4" />
                      </button>
                    </form>
                    <details className="relative">
                      <summary className="btn btn-ghost btn-sm cursor-pointer list-none text-danger-edge">
                        Delete
                      </summary>
                      <form
                        action={deleteQuestion}
                        className="absolute right-0 z-10 mt-1 w-56 rounded-xl bg-white p-3 text-[0.875rem] shadow-e2"
                      >
                        <input type="hidden" name="id" value={q.id} />
                        <p>Delete this question? It can’t be undone.</p>
                        <button className="btn btn-danger btn-sm btn-block mt-2">
                          Delete question
                        </button>
                      </form>
                    </details>
                  </li>
                ))}
              </ol>
            )}
            <TapQuestionForm lessonId={lesson.id} />
          </section>
        </div>

        <aside className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="t-title">Lesson details</h2>
            <AdminField
              form="lesson-form"
              label="Title"
              name="title"
              defaultValue={lesson.title}
              required
            />
            <AdminField
              form="lesson-form"
              label="Web address name"
              name="slug"
              defaultValue={lesson.slug}
              help={learnerHref}
            />
            <AdminField
              form="lesson-form"
              label="Summary"
              name="summary"
              defaultValue={lesson.summary ?? ""}
              textarea
              rows={2}
            />
            <div className="grid grid-cols-2 gap-3">
              <AdminField
                form="lesson-form"
                label="Minutes"
                name="minutes"
                type="number"
                min={1}
                max={120}
                defaultValue={lesson.minutes}
              />
              <AdminField
                form="lesson-form"
                label="XP reward"
                name="xpReward"
                type="number"
                min={0}
                max={500}
                defaultValue={lesson.xpReward}
              />
            </div>
            <SelectInForm
              label="Type"
              defaultValue={lesson.kind}
              options={[
                { value: "video", label: "Video lesson" },
                { value: "interactive", label: "Interactive" },
                { value: "quiz", label: "Quiz" },
                { value: "lab", label: "Lab / project" },
              ]}
            />
            <label className="flex items-center gap-3 text-[0.9375rem] font-bold">
              <input
                form="lesson-form"
                type="checkbox"
                name="isFree"
                defaultChecked={lesson.isFree}
                className="size-5 accent-[var(--color-action)]"
              />
              Free lesson (matters once payments go live)
            </label>
            <button form="lesson-form" className="btn btn-primary btn-block">
              Save lesson
            </button>
          </div>
          <a
            href="#questions"
            className="card block p-6 text-[0.9375rem] hover:shadow-e2"
          >
            <span className="t-title block">Questions</span>
            <span className="mt-2 block text-muted">
              {questions
                ? `A ${questions}-question quiz after the video and reading. Add or reorder them below.`
                : "No quiz yet: learners go straight to the next lesson. Add questions below."}
            </span>
          </a>
        </aside>
      </div>
    </div>
  );
}

function SelectInForm({
  label,
  defaultValue,
  options,
}: {
  label: string;
  defaultValue: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor="a-kind" className="field-label">
        {label}
      </label>
      <select
        id="a-kind"
        form="lesson-form"
        name="kind"
        defaultValue={defaultValue}
        className="input"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
