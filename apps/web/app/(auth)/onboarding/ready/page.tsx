import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AuthHeading } from "@/components/auth/AuthShell";
import { requireUser, safeNext } from "@/lib/auth";
import { getCourse, listCourses } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Your plan is ready" };

export default async function ReadyPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await requireUser("/onboarding/ready");
  const { next } = await searchParams;
  const first = user.interests[0] ?? "design";
  const [course] = await listCourses({ subject: first, format: "bite_size" });
  const detail = course ? await getCourse(course.slug) : null;
  const start = safeNext(next, course ? `/learn/${course.slug}` : "/home");
  return (
    <>
      <span className="mb-5 grid size-14 place-items-center rounded-full bg-action text-white shadow-[0_4px_0_0_#4c25b5]">
        <Sparkles className="size-7" aria-hidden />
      </span>
      <AuthHeading
        title={`Your plan is ready, ${user.name.split(" ")[0]}`}
        lead={`${user.dailyGoalMinutes} minutes a day, starting with ${course?.title ?? "your first course"}.`}
      />
      {course && (
        <ol className="card-md divide-y divide-line-soft">
          {(detail?.modules ?? []).slice(0, 3).map((m, i) => (
            <li key={m.id} className="flex items-center gap-3 p-4">
              <span className={`grid size-7 place-items-center rounded-full text-[0.8125rem] font-bold ${i === 0 ? "bg-action text-white" : "bg-section text-muted"}`}>
                {i + 1}
              </span>
              <span>
                <span className="block font-bold">Week {i + 1} · {m.title}</span>
                <span className="block text-[0.8125rem] text-muted">{m.lessons.length} lessons</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      <Link href={start} className="btn btn-primary btn-block mt-7">
        Start learning
      </Link>
      <Link href="/home" className="mt-3 block text-center text-[0.9375rem] font-bold text-action hover:underline">
        Go to my home
      </Link>
    </>
  );
}
