import type { Metadata } from "next";
import Link from "next/link";
import { PebbleTile } from "@/components/site/blocks";
import { PageTitle, ProgressBar } from "@/components/app/bits";
import { requireViewer } from "@/lib/auth";
import { myCourses } from "@/lib/learning";
import { formatLabel } from "@/lib/format";

export const metadata: Metadata = { title: "My learning" };

export default async function LearningPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireViewer("/learning");
  const { saved } = await searchParams;
  const mine = await myCourses(user.id);
  const inProgress = mine.filter((m) => m.path.pct < 100 && (m.path.completed > 0 || !m.savedOnly));
  const savedList = mine.filter((m) => m.path.completed === 0 && m.savedOnly);
  const done = mine.filter((m) => m.path.pct === 100);

  return (
    <>
      <PageTitle title="My learning" lead="Everything you’ve started or saved." />
      {saved && <p className="mb-6 rounded-xl bg-success-soft px-4 py-3 text-[0.9375rem] font-medium text-success-edge" role="status">Saved. It’s waiting for you below.</p>}
      {!mine.length && (
        <div className="card p-10 text-center">
          <p className="t-title">Nothing here yet</p>
          <p className="mt-2 text-muted">Start a free lesson and your courses will show up here.</p>
          <Link href="/explore" className="btn btn-primary mt-6">
            Explore courses
          </Link>
        </div>
      )}
      {[
        { title: "In progress", list: inProgress },
        { title: "Saved for later", list: savedList },
        { title: "Completed", list: done },
      ]
        .filter((g) => g.list.length)
        .map((g) => (
          <section key={g.title} className="mb-10">
            <h2 className="t-h3 mb-5">{g.title}</h2>
            <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {g.list.map((m) => (
                <Link key={m.course.id} href={`/learn/${m.course.slug}`} className="card group block overflow-hidden">
                  <PebbleTile subject={m.course.subjectId} className="h-28" />
                  <div className="p-4">
                    <p className="text-[0.8125rem] font-medium text-action">
                      {formatLabel[m.course.format]} · {m.path.completed} of {m.path.total}
                    </p>
                    <h3 className="mt-1 text-lg font-bold group-hover:text-action">{m.course.title}</h3>
                    <ProgressBar value={m.path.pct} className="mt-3" label={`${m.course.title} progress`} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
    </>
  );
}
