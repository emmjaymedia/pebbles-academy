import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Hourglass, Lock, X } from "lucide-react";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { requireUser } from "@/lib/auth";
import { getPath, hasPlus, lessonBySlugs, publicQuestion } from "@/lib/learning";

type P = Promise<{ course: string; lesson: string }>;

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const { course, lesson } = await params;
  const found = await lessonBySlugs(course, lesson);
  return { title: found ? `${found.lesson.title} · ${found.course.title}` : "Lesson" };
}

export default async function LessonPage({ params }: { params: P }) {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const user = await requireUser(`/learn/${courseSlug}/${lessonSlug}`);
  const found = await lessonBySlugs(courseSlug, lessonSlug);
  if (!found) notFound();
  const { lesson, course, questions } = found;
  const pathHref = `/learn/${course.slug}`;

  if (!lesson.isFree && !(await hasPlus(user.id))) {
    return (
      <Gate
        exit={pathHref}
        icon={<Lock className="size-9" aria-hidden />}
        title="This lesson is part of Academy Plus"
        body={`You’ve finished the free lessons in ${course.title}. Upgrade to keep going — every course, certificates and offline downloads.`}
        cta={{ href: `/plans?from=${encodeURIComponent(`/learn/${course.slug}/${lesson.slug}`)}`, label: "See plans" }}
      />
    );
  }

  if (!questions.length) {
    return (
      <Gate
        exit={pathHref}
        icon={<Hourglass className="size-9" aria-hidden />}
        title="This lesson is being finished"
        body="Our instructors are still building this one. We’ll let you know as soon as it’s ready — meanwhile, keep going with the rest of the path."
        cta={{ href: pathHref, label: "Back to the path" }}
      />
    );
  }

  const path = await getPath(user.id, course.slug);
  const all = path?.modules.flatMap((m) => m.lessons) ?? [];
  const idx = all.findIndex((l) => l.id === lesson.id);
  const next = all.slice(idx + 1).find((l) => l.state !== "done");
  const nextHref = next && next.questionCount > 0 && !next.needsPlus ? `/learn/${course.slug}/${next.slug}` : pathHref;

  return (
    <LessonPlayer
      mode="lesson"
      lessonId={lesson.id}
      lessonTitle={lesson.title}
      courseTitle={course.title}
      questions={questions.map(publicQuestion)}
      exitHref={pathHref}
      nextHref={nextHref}
      startXp={0}
    />
  );
}

function Gate({ exit, icon, title, body, cta }: { exit: string; icon: React.ReactNode; title: string; body: string; cta: { href: string; label: string } }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex h-14 items-center px-3 sm:h-[72px] sm:px-10">
        <Link href={exit} aria-label="Close" className="grid size-11 place-items-center rounded-xl text-muted hover:bg-section">
          <X className="size-6" />
        </Link>
      </header>
      <main id="main" className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="max-w-[440px] text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-action-soft text-action">{icon}</span>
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
