import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hourglass, Lock, X } from "lucide-react";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { LessonStudy } from "@/components/lesson/LessonStudy";
import { LessonFrame } from "@/components/lesson/CourseOutline";
import { getUser, requireUser } from "@/lib/auth";
import { guestMode, isOpenFormat, lessonReady } from "@/lib/access";
import {
  getPath,
  hasPlus,
  lessonBySlugs,
  publicQuestion,
} from "@/lib/learning";
import { GUEST_ID, readGuest } from "@/lib/guest";
import { buildOutline, lessonWhere } from "@/lib/outline";

type P = Promise<{ course: string; lesson: string }>;
type SP = Promise<{ step?: string }>;

export async function generateMetadata({
  params,
}: {
  params: P;
}): Promise<Metadata> {
  const { course, lesson } = await params;
  const found = await lessonBySlugs(course, lesson);
  return {
    title: found ? `${found.lesson.title} · ${found.course.title}` : "Lesson",
  };
}

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: P;
  searchParams: SP;
}) {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const { step } = await searchParams;
  const here = `/learn/${courseSlug}/${lessonSlug}`;
  const found = await lessonBySlugs(courseSlug, lessonSlug);
  if (!found) notFound();
  const { lesson, course, questions } = found;
  // Testing mode: bite-size courses are open to everyone, signed in or not.
  const open = isOpenFormat(course.format);
  const user = open ? await getUser() : await requireUser(here);
  const pathHref =
    user || guestMode() ? `/learn/${course.slug}` : `/courses/${course.slug}`;

  if (!open && !lesson.isFree && !(user && (await hasPlus(user.id)))) {
    return (
      <Gate
        exit={pathHref}
        icon={<Lock className="size-9" aria-hidden />}
        title="This lesson is part of Academy Plus"
        body={`You’ve finished the free lessons in ${course.title}. Upgrade to keep going — every course, certificates and offline downloads.`}
        cta={{
          href: `/plans?from=${encodeURIComponent(here)}`,
          label: "See plans",
        }}
      />
    );
  }

  const study = !!(lesson.videoUrl || lesson.reading);
  if (
    !lessonReady({
      kind: lesson.kind,
      videoUrl: lesson.videoUrl,
      reading: lesson.reading,
      questionCount: questions.length,
    })
  ) {
    return (
      <Gate
        exit={pathHref}
        icon={<Hourglass className="size-9" aria-hidden />}
        title="Coming soon"
        body="Stay tuned."
        cta={{ href: pathHref, label: "Back to the course" }}
      />
    );
  }

  // Guests keep their progress in this browser, so read it from there.
  const viewerId =
    user?.id ?? (guestMode() && (await readGuest()) ? GUEST_ID : null);
  const path = await getPath(viewerId, course.slug);
  const all = path?.modules.flatMap((m) => m.lessons) ?? [];
  const idx = all.findIndex((l) => l.id === lesson.id);
  const later = all.slice(idx + 1);
  // The next lesson in course order that has something to learn (lessons still being made are skipped).
  const next = later.find((l) => lessonReady(l) && !l.needsPlus);
  const nextHref = next ? `/learn/${course.slug}/${next.slug}` : pathHref;
  const moduleOf = (id: string) =>
    path?.modules.find((m) => m.lessons.some((l) => l.id === id));
  const nextModule = next ? moduleOf(next.id) : undefined;
  const nextLabel = next
    ? next.kind === "quiz"
      ? "Next: module quiz"
      : nextModule && nextModule.id !== moduleOf(lesson.id)?.id
        ? `Start Module ${nextModule.position}`
        : "Next lesson"
    : later.length
      ? "Back to the course"
      : "Finish the course";

  const onQuestions = !study || step === "questions";
  // The course outline beside the lesson, built from the course itself, so every course gets it.
  const frame = (children: React.ReactNode) =>
    path ? (
      <LessonFrame
        outline={buildOutline(path, pathHref)}
        viewing={lesson.id}
        step={onQuestions ? "questions" : "study"}
      >
        {children}
      </LessonFrame>
    ) : (
      children
    );

  if (!onQuestions) {
    return frame(
      <LessonStudy
        where={path ? lessonWhere(path, lesson.id) : null}
        lessonId={lesson.id}
        title={lesson.title}
        courseTitle={course.title}
        minutes={lesson.minutes}
        videoUrl={lesson.videoUrl}
        reading={lesson.reading}
        exitHref={pathHref}
        nextHref={nextHref}
        nextLabel={nextLabel}
        questionsHref={questions.length ? `${here}?step=questions` : null}
      />,
    );
  }

  return frame(
    <LessonPlayer
      mode="lesson"
      lessonId={lesson.id}
      lessonTitle={lesson.title}
      courseTitle={course.title}
      questions={questions.map(publicQuestion)}
      exitHref={study ? here : pathHref}
      nextHref={nextHref}
      startXp={0}
    />,
  );
}

function Gate({
  exit,
  icon,
  title,
  body,
  cta,
}: {
  exit: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex h-14 items-center px-3 sm:h-[72px] sm:px-10">
        <Link
          href={exit}
          aria-label="Close"
          className="grid size-11 place-items-center rounded-xl text-muted hover:bg-section"
        >
          <X className="size-6" />
        </Link>
      </header>
      <main
        id="main"
        className="flex flex-1 items-center justify-center px-5 pb-16"
      >
        <div className="max-w-[440px] text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-action-soft text-action">
            {icon}
          </span>
          <h1 className="t-h3 mt-6 !text-[1.75rem] !font-extrabold">{title}</h1>
          <p className="t-lead mt-3">{body}</p>
          <Link href={cta.href} className="btn btn-primary btn-block mt-8">
            {cta.label}
          </Link>
          <Link href={exit} className="btn btn-ghost btn-block mt-2">
            Not now
          </Link>
        </div>
      </main>
    </div>
  );
}
