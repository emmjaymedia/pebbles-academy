import { guestMode } from "@/lib/access";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, Clock, Users, Video } from "lucide-react";
import { Breadcrumbs, CheckList, Faq, Section } from "@/components/site/blocks";
import { getCohort } from "@/lib/catalogue";
import { formatDate, initials, naira } from "@/lib/format";
import { reserveSeatAction } from "@/app/actions/payments";

type P = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: P;
}): Promise<Metadata> {
  const c = await getCohort((await params).slug);
  return c ? { title: c.title, description: c.subtitle } : {};
}

export default async function CohortPage({ params }: { params: P }) {
  const c = await getCohort((await params).slug);
  if (!c) notFound();
  const taken = c.seatsTotal - c.seatsLeft;
  const pct = Math.round((taken / c.seatsTotal) * 100);
  const full = c.seatsLeft === 0;

  return (
    <>
      <section className="bg-[#FDE3DD]">
        <div className="container-site grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div>
            <Breadcrumbs
              items={[
                { href: "/cohorts", label: "Cohorts" },
                { label: c.title },
              ]}
            />
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="tag tag-action">Live cohort</span>
              <span className="tag bg-white/70">Ages {c.minAge}+</span>
            </div>
            <h1 className="t-display mt-4 !text-[clamp(2.25rem,1.5rem+3vw,3.75rem)]">
              {c.title}
            </h1>
            <p className="t-lead mt-5 max-w-2xl !text-ink-2/80">{c.subtitle}</p>
            <ul className="mt-6 space-y-3 text-base font-bold">
              <li className="flex items-center gap-3">
                <Calendar className="size-5 text-streak" aria-hidden /> Starts{" "}
                {formatDate(c.startsOn)} · {c.weeks.length} weeks
              </li>
              <li className="flex items-center gap-3">
                <Clock className="size-5 text-streak" aria-hidden />{" "}
                {c.scheduleLabel}
              </li>
              <li className="flex items-center gap-3">
                <Users className="size-5 text-streak" aria-hidden /> Small group
                · up to {c.seatsTotal} learners
              </li>
              <li className="flex items-center gap-3">
                <Video className="size-5 text-streak" aria-hidden /> Online ·
                every session recorded
              </li>
            </ul>
          </div>

          {guestMode() ? (
            <aside className="card h-fit p-6 shadow-e2 lg:mt-8">
              <h2 className="t-title">Coming soon</h2>
              <p className="mt-2 text-[0.9375rem] text-muted">Stay tuned.</p>
            </aside>
          ) : (
            <aside className="card h-fit p-6 shadow-e2 lg:mt-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="t-title">
                  {full
                    ? "Cohort full"
                    : `${c.seatsLeft} of ${c.seatsTotal} seats left`}
                </h2>
                {!full && c.seatsLeft <= 8 && (
                  <span className="tag tag-warm">Filling up</span>
                )}
              </div>
              <div
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-line-soft"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Seats taken"
              >
                <div
                  className="h-full rounded-full bg-action"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-5 flex items-baseline gap-2">
                <span className="text-[2.5rem] font-extrabold leading-none tracking-[-0.03em]">
                  {naira(c.priceKobo)}
                </span>
                <span className="text-[0.875rem] text-muted">
                  one-off · example price
                </span>
              </p>
              <form action={reserveSeatAction} className="mt-5">
                <input type="hidden" name="slug" value={c.slug} />
                <button className="btn btn-primary btn-block">
                  {full ? "Join the waitlist" : "Reserve my seat"}
                </button>
              </form>
              <p className="mt-4 text-[0.875rem] text-muted">
                We hold your seat for 24 hours while you pay by card or bank
                transfer.
              </p>
              <CheckList
                className="mt-4"
                size="sm"
                items={[
                  "Live classes and recordings",
                  "Feedback on every assignment",
                  "Certificate when you finish the project",
                ]}
              />
            </aside>
          )}
        </div>
      </section>

      <Section tone="bg">
        <div className="grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div>
            <h2 className="t-h3">Week by week</h2>
            <ol className="mt-5 space-y-3">
              {c.weeks.map((w, i) => (
                <li
                  key={w.title}
                  className="card-md flex items-start gap-4 p-5"
                >
                  <span className="tag tag-warm mt-0.5 shrink-0">
                    Week {i + 1}
                  </span>
                  <div>
                    <p className="font-bold">{w.title}</p>
                    <p className="mt-1 text-[0.9375rem] text-muted">
                      {w.summary}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-6">
            {c.instructorName && (
              <div className="card p-6">
                <p className="text-[0.875rem] font-bold text-muted">
                  Your instructor
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-action-soft font-bold text-action">
                    {initials(c.instructorName)}
                  </span>
                  <div>
                    <p className="font-bold">{c.instructorName}</p>
                    <p className="text-[0.875rem] text-muted">
                      {c.instructorTitle}
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="card p-6">
              <h2 className="t-h3">Is this for me?</h2>
              <CheckList className="mt-4" tone="orange" items={c.fitChecks} />
            </div>
            <Faq items={c.faqs} />
          </div>
        </div>
      </Section>
    </>
  );
}
