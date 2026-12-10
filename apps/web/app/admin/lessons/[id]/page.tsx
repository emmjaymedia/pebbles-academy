import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { eq } from "@/lib/db";
import { db, s } from "@/lib/db";
import { questionCounts, requireAdmin } from "@/lib/admin";
import { removeLessonVideo, updateLesson } from "@/app/actions/admin";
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
};

export default async function AdminLesson({ params, searchParams }: { params: P; searchParams: SP }) {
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
  const questions = (await questionCounts([lesson.id])).get(lesson.id) ?? 0;
  const learnerHref = `/learn/${course.slug}/${lesson.slug}`;

  return (
    <div>
      <p className="text-[0.875rem] font-bold text-muted">
        <Link href="/admin" className="hover:underline">
          Courses
        </Link>{" "}
        /{" "}
        <Link href={`/admin/courses/${course.id}#module-${m.id}`} className="hover:underline">
          {course.title}
        </Link>{" "}
        / Module {m.position}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="t-h2">
          {m.position}.{lesson.position} {lesson.title}
        </h1>
        <Link href={learnerHref} target="_blank" className="btn btn-ghost btn-sm ml-auto">
          <ExternalLink className="size-4" aria-hidden /> Open as a learner
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {saved && savedText[saved] && <FormMessage ok>{savedText[saved]}</FormMessage>}
        {error === "video" && <FormMessage>A video link must start with https://</FormMessage>}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section aria-labelledby="video-h" className="card space-y-4 p-6">
            <h2 id="video-h" className="t-title">
              Video
            </h2>
            {lesson.videoUrl ? (
              <video src={lesson.videoUrl} controls playsInline preload="metadata" className="aspect-video w-full rounded-2xl bg-ink" />
            ) : (
              <p className="text-[0.9375rem] text-muted">No video yet.</p>
            )}
            <VideoUpload lessonId={lesson.id} hasVideo={!!lesson.videoUrl} />
            {lesson.videoUrl && (
              <form action={removeLessonVideo}>
                <input type="hidden" name="id" value={lesson.id} />
                <button className="btn btn-ghost btn-sm text-danger-edge">Remove video</button>
              </form>
            )}
          </section>

          <form id="lesson-form" action={updateLesson} className="card space-y-5 p-6">
            <input type="hidden" name="id" value={lesson.id} />
            <h2 className="t-title">Reading and practice</h2>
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
              label="Practice task"
              name="practice"
              textarea
              rows={10}
              defaultValue={lesson.practice ?? ""}
              help="The project step or task, in Markdown. - [ ] makes a checklist."
              className="[&_textarea]:font-mono [&_textarea]:text-[0.875rem]"
            />
            <InsertImage lessonId={lesson.id} targetId="a-practice" />
            <AdminField
              label="Or use a video link instead of an upload"
              name="videoUrl"
              type="url"
              placeholder="https://…"
              help="Leave empty to keep the current video."
            />
            <button className="btn btn-primary btn-block">Save lesson</button>
          </form>

          {(lesson.reading || lesson.practice) && (
            <section aria-labelledby="preview-h" className="space-y-4">
              <h2 id="preview-h" className="t-h3">
                Saved reading, as learners see it
              </h2>
              {lesson.reading && (
                <div className="card p-6 sm:p-8">
                  <Markdown>{lesson.reading}</Markdown>
                </div>
              )}
              {lesson.practice && (
                <div className="card border-2 border-action-soft p-6 sm:p-8">
                  <Markdown>{lesson.practice}</Markdown>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="t-title">Lesson details</h2>
            <AdminField form="lesson-form" label="Title" name="title" defaultValue={lesson.title} required />
            <AdminField form="lesson-form" label="Web address name" name="slug" defaultValue={lesson.slug} help={learnerHref} />
            <AdminField form="lesson-form" label="Summary" name="summary" defaultValue={lesson.summary ?? ""} textarea rows={2} />
            <div className="grid grid-cols-2 gap-3">
              <AdminField form="lesson-form" label="Minutes" name="minutes" type="number" min={1} max={120} defaultValue={lesson.minutes} />
              <AdminField form="lesson-form" label="XP reward" name="xpReward" type="number" min={0} max={500} defaultValue={lesson.xpReward} />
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
              <input form="lesson-form" type="checkbox" name="isFree" defaultChecked={lesson.isFree} className="size-5 accent-[var(--color-action)]" />
              Free lesson (matters once payments go live)
            </label>
            <button form="lesson-form" className="btn btn-primary btn-block">
              Save lesson
            </button>
          </div>
          <div className="card p-6 text-[0.9375rem]">
            <h2 className="t-title">Questions</h2>
            <p className="mt-2 text-muted">
              {questions
                ? `This lesson has ${questions} interactive question${questions === 1 ? "" : "s"}. Learners answer them after the video and reading.`
                : "No interactive questions. Learners finish the lesson after the video, reading and practice."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SelectInForm({ label, defaultValue, options }: { label: string; defaultValue: string; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label htmlFor="a-kind" className="field-label">
        {label}
      </label>
      <select id="a-kind" form="lesson-form" name="kind" defaultValue={defaultValue} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
