import Link from "next/link";
import { ArrowRight, BookOpen, PlayCircle, X } from "lucide-react";
import { Markdown } from "./Markdown";
import { finishStudyLesson } from "@/app/actions/lesson";
import { OutlineButton } from "./CourseOutline";

type Props = {
  lessonId: string;
  title: string;
  courseTitle: string;
  /** Where this lesson sits in the course, e.g. "Module 2 · Lesson 3 of 8". */
  where?: string | null;
  minutes: number;
  videoUrl: string | null;
  reading: string | null;
  exitHref: string;
  nextHref: string;
  /** "Next lesson", or what to say when this is the last one. */
  nextLabel: string;
  /** Link to the lesson's quiz, when it has questions. */
  questionsHref: string | null;
};

/** The watch → read part of a lesson. Learners then take the quiz or go on to the next lesson. */
export function LessonStudy(p: Props) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="border-b border-line-soft bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-3 sm:h-[72px] sm:px-10">
          <Link
            href={p.exitHref}
            aria-label="Close lesson"
            className="grid size-11 place-items-center rounded-xl text-muted hover:bg-section"
          >
            <X className="size-6" />
          </Link>
          <OutlineButton />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.9375rem] font-bold text-ink">
              {p.courseTitle}
            </p>
            {p.where && (
              <p className="truncate text-[0.8125rem] text-muted">{p.where}</p>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <article className="mx-auto max-w-[760px] px-5 pb-16 pt-8 sm:pt-12">
          <p className="t-overline">Lesson · {p.minutes} min</p>
          <h1 className="t-h2 mt-2">{p.title}</h1>

          {p.videoUrl && (
            <section aria-labelledby="watch" className="mt-8">
              <h2
                id="watch"
                className="mb-3 flex items-center gap-2 text-[0.9375rem] font-bold text-muted"
              >
                <PlayCircle className="size-5 text-action" aria-hidden /> Watch
              </h2>
              <video
                src={p.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full rounded-2xl bg-ink"
              >
                Your browser can’t play this video.{" "}
                <a href={p.videoUrl}>Download it</a> instead.
              </video>
            </section>
          )}

          {p.reading && (
            <section aria-labelledby="read" className="mt-10">
              <h2
                id="read"
                className="mb-3 flex items-center gap-2 text-[0.9375rem] font-bold text-muted"
              >
                <BookOpen className="size-5 text-action" aria-hidden /> Read
              </h2>
              <div className="card p-5 sm:p-8">
                <Markdown>{p.reading}</Markdown>
              </div>
            </section>
          )}
        </article>
      </main>

      <div className="sticky bottom-0 border-t border-line-soft bg-white">
        <div className="mx-auto flex max-w-[760px] flex-col gap-3 px-5 py-4 sm:flex-row-reverse">
          {p.questionsHref && (
            <Link href={p.questionsHref} className="btn btn-primary flex-1">
              Take the quiz
            </Link>
          )}
          <form action={finishStudyLesson} className="flex-1">
            <input type="hidden" name="lessonId" value={p.lessonId} />
            <input type="hidden" name="next" value={p.nextHref} />
            <input type="hidden" name="minutes" value={p.minutes} />
            <button
              className={
                p.questionsHref
                  ? "btn btn-secondary btn-block"
                  : "btn btn-primary btn-block"
              }
            >
              {p.nextLabel} <ArrowRight className="size-5" aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
