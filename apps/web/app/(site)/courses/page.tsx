import { guestMode } from "@/lib/access";
import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { Search } from "lucide-react";
import { CourseCard, Section } from "@/components/site/blocks";
import {
  cohortCard,
  courseCard,
  listCohorts,
  listCourses,
  listSubjects,
  readyCourseIds,
  readyFirst,
} from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Start any course free. Upgrade when you want the full path and certificates.",
};

const formats = [
  { id: "", label: "Any format" },
  { id: "bite_size", label: "Bite-size" },
  { id: "expert", label: "Expert course" },
  { id: "cohort", label: "Live cohort" },
  { id: "beginner", label: "Beginner" },
  { id: "free", label: "Free to start" },
];

type SP = Promise<{ q?: string; subject?: string; format?: string }>;

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: SP;
}) {
  const { q = "", subject = "", format = "" } = await searchParams;
  const subjects = await listSubjects();

  const courseFormat = ["bite_size", "expert"].includes(format)
    ? format
    : undefined;
  const wantCourses = format !== "cohort";
  const wantCohorts =
    format === "" || format === "cohort" || format === "beginner";
  const [courses, cohorts] = await Promise.all([
    wantCourses
      ? listCourses({
          subject: subject || undefined,
          format: courseFormat,
          q: q || undefined,
          level: format === "beginner" ? "Beginner" : undefined,
        })
      : [],
    wantCohorts ? listCohorts() : [],
  ]);
  const cohortHits = cohorts.filter(
    (c) =>
      (!subject || c.subjectId === subject) &&
      (!q ||
        `${c.title} ${c.subtitle}`.toLowerCase().includes(q.toLowerCase())),
  );
  const ready = await readyCourseIds();
  const cards = [
    ...readyFirst(courses, ready).map((c) => courseCard(c, ready)),
    ...cohortHits.map(cohortCard),
  ];

  const href = (next: { subject?: string; format?: string }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const sub = next.subject ?? subject;
    const fmt = next.format ?? format;
    if (sub) p.set("subject", sub);
    if (fmt) p.set("format", fmt);
    const qs = p.toString();
    return `/courses${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <section className="bg-white">
        <div className="container-site pb-10 pt-12 md:pt-16">
          <h1 className="t-h1">Courses</h1>
          {!guestMode() && (
            <p className="t-lead mt-3">
              Start any course free. Upgrade when you want the full path and
              certificates.
            </p>
          )}

          <form action="/courses" role="search" className="relative mt-7">
            {subject && <input type="hidden" name="subject" value={subject} />}
            {format && <input type="hidden" name="format" value={format} />}
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <label htmlFor="course-search" className="sr-only">
              Search courses
            </label>
            <input
              id="course-search"
              name="q"
              defaultValue={q}
              placeholder="Search courses, skills or instructors"
              className="input pl-12"
              type="search"
            />
          </form>

          <div className="mt-6 flex flex-wrap gap-2.5" aria-label="Subject">
            <Link
              href={href({ subject: "" })}
              className="chip"
              aria-current={!subject ? "true" : undefined}
            >
              All subjects
            </Link>
            {subjects.map((s) => (
              <Link
                key={s.id}
                href={href({ subject: s.id })}
                className="chip"
                aria-current={subject === s.id ? "true" : undefined}
              >
                {s.id === "security" ? "Security" : s.name}
              </Link>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5" aria-label="Format">
            {formats.map((f) => (
              <Link
                key={f.id || "any"}
                href={href({ format: f.id })}
                className="chip"
                aria-current={format === f.id ? "true" : undefined}
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Section tone="bg" className="!pt-10">
        <div className="flex items-center justify-between text-[0.9375rem]">
          <p className="font-bold text-muted" aria-live="polite">
            {cards.length} {cards.length === 1 ? "course" : "courses"}
          </p>
          <p className="font-bold">Sort: Most popular</p>
        </div>
        {cards.length ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <CourseCard key={c.href} c={c} />
            ))}
          </div>
        ) : (
          <div className={clsx("card mt-6 p-10 text-center")}>
            <p className="t-title">No courses match that yet</p>
            <p className="mt-2 text-muted">
              Try another subject, or clear your search.
            </p>
            <Link href="/courses" className="btn btn-secondary mt-6">
              Clear filters
            </Link>
          </div>
        )}
      </Section>
    </>
  );
}
