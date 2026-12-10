import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, inArray } from "@/lib/db";
import { Calendar } from "lucide-react";
import { PageTitle } from "@/components/app/bits";
import { requireViewer } from "@/lib/auth";
import { listCohorts } from "@/lib/catalogue";
import { db, s } from "@/lib/db";
import { formatDate, naira } from "@/lib/format";
import { releaseSeatAction } from "@/app/actions/payments";

export const metadata: Metadata = { title: "Cohorts" };

const statusLabel = { held: "Seat held — pay to confirm", paid: "You’re in", waitlisted: "On the waitlist", released: "Released" } as const;

export default async function MyCohortsPage() {
  const user = await requireViewer("/my-cohorts");
  const [seats, cohorts] = await Promise.all([
    db
      .select({ seat: s.cohortSeats, cohort: s.cohorts })
      .from(s.cohortSeats)
      .innerJoin(s.cohorts, eq(s.cohorts.id, s.cohortSeats.cohortId))
      .where(and(eq(s.cohortSeats.userId, user.id), inArray(s.cohortSeats.status, ["held", "paid", "waitlisted"]))),
    listCohorts(),
  ]);
  const mineIds = new Set(seats.map((x) => x.cohort.id));

  return (
    <>
      <PageTitle title="Live cohorts" lead="Small groups, set times in WAT, every session recorded." />
      {seats.length > 0 && (
        <section className="mb-10">
          <h2 className="t-h3 mb-4">My seats</h2>
          <div className="space-y-3">
            {seats.map(({ seat, cohort }) => {
              const expired = seat.status === "held" && seat.heldUntil && seat.heldUntil < new Date();
              return (
                <div key={seat.id} className="card-md flex flex-wrap items-center gap-4 p-5">
                  <span className="grid size-11 place-items-center rounded-xl bg-warm-soft text-streak">
                    <Calendar className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{cohort.title}</p>
                    <p className="text-[0.875rem] text-muted">
                      Starts {formatDate(cohort.startsOn)} · {cohort.scheduleLabel}
                    </p>
                  </div>
                  <span className={`tag ${seat.status === "paid" ? "tag-success" : "tag-warm"}`}>{expired ? "Hold expired" : statusLabel[seat.status]}</span>
                  {seat.status === "held" && !expired && (
                    <div className="flex gap-2">
                      <Link href={`/checkout?cohort=${cohort.slug}`} className="btn btn-primary btn-sm">
                        Pay {naira(cohort.priceKobo)}
                      </Link>
                      <form action={releaseSeatAction}>
                        <input type="hidden" name="seat" value={seat.id} />
                        <button className="btn btn-ghost btn-sm">Release</button>
                      </form>
                    </div>
                  )}
                  {seat.status === "waitlisted" && (
                    <form action={releaseSeatAction}>
                      <input type="hidden" name="seat" value={seat.id} />
                      <button className="btn btn-ghost btn-sm">Leave waitlist</button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
      <h2 className="t-h3 mb-4">Upcoming</h2>
      <div className="space-y-3">
        {cohorts
          .filter((c) => !mineIds.has(c.id))
          .map((c) => (
            <Link key={c.id} href={`/cohorts/${c.slug}`} className="card-md flex flex-wrap items-center gap-4 p-5 hover:ring-1 hover:ring-line">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{c.title}</p>
                <p className="text-[0.875rem] text-muted">
                  Starts {formatDate(c.startsOn)} · {c.seatsLeft} seats left
                </p>
              </div>
              <span className="font-bold">{naira(c.priceKobo)}</span>
            </Link>
          ))}
        {cohorts.every((c) => mineIds.has(c.id)) && <p className="text-muted">You’ve joined every cohort that’s open right now.</p>}
      </div>
    </>
  );
}
