import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { CourseCard } from "@/components/site/blocks";
import { PageTitle } from "@/components/app/bits";
import { cohortCard, courseCard, listCohorts, listCourses, listSubjects } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Explore" };

type SP = Promise<{ q?: string; subject?: string }>;

export default async function ExplorePage({ searchParams }: { searchParams: SP }) {
  const { q = "", subject = "" } = await searchParams;
  const [subjects, courses, cohorts] = await Promise.all([
    listSubjects(),
    listCourses({ q: q || undefined, subject: subject || undefined }),
    listCohorts(),
  ]);
  const cohortHits = cohorts.filter((c) => (!subject || c.subjectId === subject) && (!q || c.title.toLowerCase().includes(q.toLowerCase())));
  const cards = [...courses.map((c) => ({ ...courseCard(c), href: `/learn/${c.slug}` })), ...cohortHits.map(cohortCard)];
  const sp = (sub: string) => `/explore?${new URLSearchParams({ ...(q ? { q } : {}), ...(sub ? { subject: sub } : {}) })}`;

  return (
    <>
      <PageTitle title={q ? `Results for “${q}”` : "Explore"} lead={q ? `${cards.length} ${cards.length === 1 ? "result" : "results"}` : "Interactive paths, expert courses and live cohorts."} />
      <form action="/explore" role="search" className="relative max-w-xl md:hidden">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <label htmlFor="explore-q" className="sr-only">
          Search
        </label>
        <input id="explore-q" name="q" type="search" defaultValue={q} placeholder="Search skills, courses, experts" className="input pl-12" />
      </form>
      <div className="mt-5 flex flex-wrap gap-2.5 md:mt-0">
        <Link href={sp("")} className="chip" aria-current={!subject ? "true" : undefined}>
          All
        </Link>
        {subjects.map((s) => (
          <Link key={s.id} href={sp(s.id)} className="chip" aria-current={subject === s.id ? "true" : undefined}>
            {s.name}
          </Link>
        ))}
      </div>
      {cards.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
          {cards.map((c) => (
            <CourseCard key={c.href} c={c} />
          ))}
        </div>
      ) : (
        <div className="card mt-8 p-10 text-center">
          <p className="t-title">Nothing matches “{q}” yet</p>
          <p className="mt-2 text-muted">Try a shorter word, like “design” or “network”.</p>
          <Link href="/explore" className="btn btn-secondary mt-6">
            Clear search
          </Link>
        </div>
      )}
    </>
  );
}
