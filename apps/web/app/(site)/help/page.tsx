import type { Metadata } from "next";
import { Award, Shield, User, Users, WifiOff, Zap, Search } from "lucide-react";
import { Faq, IconTile, Section } from "@/components/site/blocks";
import { helpFaqs } from "./faqs";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description: "Answers about accounts, payments, offline learning, parents, certificates and live cohorts.",
};

const topics = [
  { icon: User, tone: "purple", title: "Account & sign-in", body: "Phone codes, passwords, changing your number", tag: "account" },
  { icon: Zap, tone: "green", title: "Payments & plans", body: "Card, transfer, USSD, cancelling, refunds", tag: "payments" },
  { icon: WifiOff, tone: "blue", title: "Offline & data", body: "Downloads, data saver, audio-only mode", tag: "offline" },
  { icon: Shield, tone: "red", title: "Parents & guardians", body: "Consent, progress, safety settings", tag: "parents" },
  { icon: Award, tone: "purple", title: "Courses & certificates", body: "Progress, quizzes, labs, sharing certificates", tag: "courses" },
  { icon: Users, tone: "orange", title: "Live cohorts", body: "Seats, schedules, recordings, missed sessions", tag: "cohorts" },
] as const;

type SP = Promise<{ q?: string; topic?: string }>;

export default async function HelpPage({ searchParams }: { searchParams: SP }) {
  const { q = "", topic = "" } = await searchParams;
  const needle = q.trim().toLowerCase();
  const results = helpFaqs.filter(
    (f) => (!topic || f.tags.includes(topic)) && (!needle || `${f.q} ${f.a}`.toLowerCase().includes(needle)),
  );
  const filtering = !!(needle || topic);

  return (
    <>
      <section className="bg-white">
        <div className="container-site py-12 text-center md:py-16">
          <p className="t-overline">Help centre</p>
          <h1 className="t-h1 mt-3">How can we help?</h1>
          <form action="/help" role="search" className="relative mx-auto mt-8 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <label htmlFor="help-search" className="sr-only">
              Search for answers
            </label>
            <input id="help-search" type="search" name="q" defaultValue={q} placeholder="Search for answers" className="input pl-12" />
          </form>
        </div>
      </section>

      <Section tone="bg">
        {!filtering && (
          <>
            <h2 className="t-h3">Browse by topic</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {topics.map((t) => (
                <a key={t.title} href={`/help?topic=${t.tag}#answers`} className="card block p-6 transition-transform hover:-translate-y-0.5">
                  <IconTile icon={t.icon} tone={t.tone} />
                  <h3 className="t-title mt-5">{t.title}</h3>
                  <p className="mt-2 text-[0.875rem] text-muted">{t.body}</p>
                </a>
              ))}
            </div>
          </>
        )}

        <h2 id="answers" className={filtering ? "t-h3" : "t-h3 mt-16"}>
          {filtering ? `${results.length} ${results.length === 1 ? "answer" : "answers"}${q ? ` for “${q}”` : ""}` : "Popular questions"}
        </h2>
        {filtering && (
          <a href="/help" className="mt-2 inline-block text-[0.9375rem] font-bold text-action hover:underline">
            Show all topics
          </a>
        )}
        <div className="mt-6">
          <Faq items={filtering ? results : helpFaqs.slice(0, 5)} />
        </div>

        <div className="card mt-12 p-6">
          <h2 className="t-title">Still stuck?</h2>
          <p className="mt-2 text-muted">
            Report a problem from inside the app, or email{" "}
            <a className="font-bold text-action hover:underline" href="mailto:help@pebbles.academy">
              help@pebbles.academy
            </a>
            . Include your phone number and a screenshot if you can.
          </p>
        </div>
      </Section>
    </>
  );
}
