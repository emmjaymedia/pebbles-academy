import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { lessonBySlugs, publicQuestion } from "@/lib/learning";
import { guestMode } from "@/lib/access";

export const metadata: Metadata = { title: "Try a 1-minute question" };

const TOPICS = {
  design: {
    label: "Design",
    course: "ui-ux-fundamentals",
    lesson: "choosing-what-to-emphasise",
    q: 0,
  },
  networking: {
    label: "Networking",
    course: "networking-foundations",
    lesson: "private-vs-public",
    q: 0,
  },
  security: {
    label: "Security",
    course: "cyber-safety-essentials",
    lesson: "strong-passwords",
    q: 1,
  },
} as const;

export default async function TryPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const asked = (await searchParams).topic ?? "design";
  // Guest mode: only UI/UX Fundamentals has content so far.
  const topic = guestMode() ? "design" : asked;
  const t = TOPICS[topic as keyof typeof TOPICS] ?? TOPICS.design;
  const found = await lessonBySlugs(t.course, t.lesson);
  const q = found?.questions.filter((x) => x.type !== "concept")[t.q];
  if (!found || !q) notFound();
  return (
    <LessonPlayer
      mode="try"
      lessonId={found.lesson.id}
      lessonTitle={found.lesson.title}
      courseTitle={found.course.title}
      questions={[publicQuestion(q)]}
      exitHref="/"
      nextHref={`/try/result?topic=${topic}`}
      topics={{
        current: topic in TOPICS ? topic : "design",
        options: Object.entries(TOPICS)
          .filter(([id]) => !guestMode() || id === "design")
          .map(([id, v]) => ({ id, label: v.label, href: `/try?topic=${id}` })),
      }}
    />
  );
}
