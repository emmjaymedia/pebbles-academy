import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, Users } from "lucide-react";
import { PebbleTile, Section, SectionHeading } from "@/components/site/blocks";
import { listCohorts } from "@/lib/catalogue";
import { formatDate, naira } from "@/lib/format";

export const metadata: Metadata = {
  title: "Live cohorts",
  description: "Small groups, set times in WAT, real projects and feedback from an instructor.",
};

export default async function CohortsPage() {
  const cohorts = await listCohorts();
  return (
    <>
      <section className="bg-white">
        <div className="container-site py-12 md:py-16">
          <SectionHeading
            as="h1"
            eyebrow="Live cohorts"
            title="Learn live, in a small group"
            lead="Six-week classes with a working practitioner. Every session is in WAT and recorded, so you never fall behind."
          />
        </div>
      </section>
      <Section tone="bg" className="!pt-10">
        <div className="grid gap-6 md:grid-cols-2">
          {cohorts.map((c) => (
            <Link key={c.id} href={`/cohorts/${c.slug}`} className="card group grid overflow-hidden sm:grid-cols-[200px_1fr]">
              <PebbleTile subject={c.subjectId} className="h-36 sm:h-full" />
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag tag-warm">Live cohort</span>
                  {c.seatsLeft <= 8 && c.seatsLeft > 0 && <span className="tag tag-warm">Filling up</span>}
                  {c.seatsLeft === 0 && <span className="tag">Waitlist</span>}
                </div>
                <h2 className="t-title mt-3 group-hover:text-action">{c.title}</h2>
                <ul className="mt-3 space-y-1.5 text-[0.9375rem] text-ink-2">
                  <li className="flex items-center gap-2">
                    <Calendar className="size-4 text-streak" aria-hidden /> Starts {formatDate(c.startsOn)} · {c.weeks.length} weeks
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="size-4 text-streak" aria-hidden /> {c.scheduleLabel}
                  </li>
                  <li className="flex items-center gap-2">
                    <Users className="size-4 text-streak" aria-hidden /> {c.seatsLeft} of {c.seatsTotal} seats left
                  </li>
                </ul>
                <p className="mt-4 font-bold">{naira(c.priceKobo)} <span className="text-[0.875rem] font-normal text-muted">one-off · example price</span></p>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
