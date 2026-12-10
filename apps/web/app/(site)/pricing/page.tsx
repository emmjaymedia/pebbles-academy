import { guestMode } from "@/lib/access";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { Globe, Smartphone, Zap } from "lucide-react";
import { CheckList, Faq, IconTile, Section } from "@/components/site/blocks";
import { listPlans } from "@/lib/catalogue";
import { naira } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start free. Upgrade when it clicks. Simple prices in Naira — cancel any time in one step.",
};

const faqs = [
  {
    q: "Can I cancel any time?",
    a: "Yes. Cancel in one step from Settings. You keep access until the end of the period you’ve paid for.",
  },
  {
    q: "What happens to my progress if I stop paying?",
    a: "Nothing is deleted. Your progress, XP and certificates stay, and you can keep using the free lessons.",
  },
  {
    q: "Can a parent or sponsor pay for me?",
    a: "Yes. Under-18s can send a payment request to a parent or guardian, and schools can give you a sponsor code.",
  },
  {
    q: "Do you offer student discounts?",
    a: "Schools and sponsors can buy seats at a lower price per learner. Ask your school, or talk to us.",
  },
];

type SP = Promise<{ billing?: string }>;

export default async function PricingPage({
  searchParams,
}: {
  searchParams: SP;
}) {
  if (guestMode()) redirect("/courses");
  const yearly = (await searchParams).billing === "yearly";
  const plans = await listPlans();
  const monthly = plans.find((p) => p.id === "plus_monthly")!;
  const year = plans.find((p) => p.id === "plus_yearly")!;
  const price = yearly ? Math.round(year.priceKobo / 12) : monthly.priceKobo;
  const planId = yearly ? year.id : monthly.id;

  return (
    <>
      <section className="bg-white">
        <div className="container-site py-12 text-center md:py-16">
          <p className="t-overline">Pricing</p>
          <h1 className="t-h1 mt-3">Start free. Upgrade when it clicks.</h1>
          <p className="t-lead mt-4">
            Simple prices in Naira. Cancel any time in one step.
          </p>
          <div
            className="mt-8 inline-flex gap-2.5"
            role="group"
            aria-label="Billing period"
          >
            <Link
              href="/pricing"
              scroll={false}
              className="chip"
              aria-current={!yearly ? "true" : undefined}
            >
              Monthly
            </Link>
            <Link
              href="/pricing?billing=yearly"
              scroll={false}
              className="chip"
              aria-current={yearly ? "true" : undefined}
            >
              Yearly · save 25%
            </Link>
          </div>

          <div className="mt-12 grid items-start gap-6 text-left lg:grid-cols-3">
            <PlanCard
              name="Free"
              price="₦0"
              blurb="Try any course and learn the basics."
              cta={{ href: "/signup", label: "Start free", primary: false }}
              items={[
                "First 3 lessons of every course",
                "Daily streaks and practice",
                "Works offline on 1 course",
              ]}
            />
            <PlanCard
              name="Academy Plus"
              badge="Recommended"
              price={naira(price)}
              per="/ month"
              note={
                yearly ? `${naira(year.priceKobo)} billed yearly` : undefined
              }
              blurb="Every course, every certificate, fully offline."
              cta={{
                href: `/plans?plan=${planId}`,
                label: "Get Academy Plus",
                primary: true,
              }}
              items={[
                "All bite-size and expert courses",
                "Certificates you can share",
                "Download any lesson for offline",
                "Labs with feedback and fix lists",
              ]}
              highlight
            />
            <PlanCard
              name="Schools & sponsors"
              price="Custom"
              blurb="Seats for a class, club or programme."
              cta={{
                href: "/parents-and-schools#schools",
                label: "Talk to us",
                primary: false,
              }}
              items={[
                "Sponsor codes for learners",
                "Seat and progress dashboard",
                "Guardian consent built in",
                "Invoice billing",
              ]}
            />
          </div>
          <p className="mt-6 text-[0.8125rem] text-muted">
            Example prices — final pricing will be confirmed before launch.
          </p>
        </div>
      </section>

      <Section tone="bg">
        <h2 className="t-h3">Pay the way that works for you</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: Zap, title: "Card", body: "Visa, Mastercard and Verve" },
            {
              icon: Globe,
              title: "Bank transfer",
              body: "Pay from any Nigerian bank",
            },
            {
              icon: Smartphone,
              title: "USSD",
              body: "No internet needed to pay",
            },
          ].map((m) => (
            <div key={m.title} className="card-md flex items-center gap-4 p-5">
              <IconTile icon={m.icon} />
              <div>
                <p className="font-bold">{m.title}</p>
                <p className="text-[0.875rem] text-muted">{m.body}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="t-h3 mt-16">Questions about paying</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
      </Section>
    </>
  );
}

function PlanCard({
  name,
  badge,
  price,
  per,
  note,
  blurb,
  cta,
  items,
  highlight,
}: {
  name: string;
  badge?: string;
  price: string;
  per?: string;
  note?: string;
  blurb: string;
  cta: { href: string; label: string; primary: boolean };
  items: string[];
  highlight?: boolean;
}) {
  return (
    <div
      className={clsx(
        "card p-7",
        highlight && "ring-2 ring-action shadow-e2 lg:-mt-2",
      )}
    >
      <div className="flex items-center gap-2.5">
        <h2 className="t-title !text-xl">{name}</h2>
        {badge && <span className="tag tag-action">{badge}</span>}
      </div>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-[2.75rem] font-extrabold leading-none tracking-[-0.035em]">
          {price}
        </span>
        {per && <span className="text-[0.9375rem] text-muted">{per}</span>}
      </p>
      {note && <p className="mt-1 text-[0.8125rem] text-muted">{note}</p>}
      <p className="mt-4 text-[0.9375rem] text-muted">{blurb}</p>
      <Link
        href={cta.href}
        className={clsx(
          "btn btn-block mt-6",
          cta.primary ? "btn-primary" : "btn-secondary",
        )}
      >
        {cta.label}
      </Link>
      <CheckList
        className="mt-6"
        size="sm"
        tone={highlight ? "purple" : "green"}
        items={items}
      />
    </div>
  );
}
