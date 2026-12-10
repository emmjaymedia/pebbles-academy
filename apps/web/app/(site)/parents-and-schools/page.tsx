import { guestMode } from "@/lib/access";
import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Shield, Target, Users } from "lucide-react";
import {
  CheckList,
  FeatureCard,
  PhoneFrame,
  Section,
  SectionHeading,
  Steps,
} from "@/components/site/blocks";
import { SchoolLeadForm } from "./SchoolLeadForm";

export const metadata: Metadata = {
  title: "For parents & schools",
  description:
    "A safe, guided start in tech for young learners. Guardian consent, progress you can see, and sponsor codes for whole classes.",
};

export default function ParentsPage() {
  return (
    <>
      <section className="bg-[#DEEEFF]">
        <div className="container-site grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="tag tag-action">For parents &amp; schools</span>
            <h1 className="t-display mt-5 !text-[clamp(2.25rem,1.5rem+3vw,3.75rem)]">
              A safe, guided start in tech for young learners
            </h1>
            <p className="t-lead mt-6 max-w-xl !text-ink-2/80">
              Learners under 18 join with a parent or guardian’s consent. You
              see their progress; they learn at their own pace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {!guestMode() && (
                <Link href="/signup?guardian=1" className="btn btn-primary">
                  Set up a guardian account
                </Link>
              )}
              <Link href="#schools" className="btn btn-secondary">
                For schools
              </Link>
            </div>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-[520px] overflow-hidden rounded-[32px] bg-white sm:h-[460px]">
            <PhoneFrame
              src="/marketing/consent.webp"
              alt="Guardian approval screen: Amaka wants to learn with Pebbles"
              className="absolute left-1/2 top-8 w-[62%] -translate-x-1/2 sm:w-[50%]"
            />
          </div>
        </div>
      </section>

      <Section tone="bg">
        <SectionHeading eyebrow="For parents" title="You stay in the loop" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard icon={Shield} tone="red" title="Consent first">
            Your child can’t start until you approve by SMS code or by signing
            in.
          </FeatureCard>
          <FeatureCard icon={Target} tone="green" title="Weekly progress">
            See lessons finished, skills practised and time spent.
          </FeatureCard>
          <FeatureCard icon={Users} tone="orange" title="Safer live classes">
            Cohorts with under-18s are recorded, and a second staff member
            attends.
          </FeatureCard>
          <FeatureCard icon={Clock} tone="blue" title="Healthy limits">
            Set a daily goal and quiet hours. No endless feeds.
          </FeatureCard>
        </div>
      </Section>

      <Section tone="white">
        <SectionHeading
          eyebrow="How consent works"
          title="Three steps, about two minutes"
        />
        <Steps
          items={[
            {
              title: "Your child signs up",
              body: "They enter their age and your phone number.",
            },
            {
              title: "You get a code",
              body: "We send you an SMS code and a link to review what Pebbles collects.",
            },
            {
              title: "Approve and set limits",
              body: "Approve, set a daily goal, and change or withdraw consent any time.",
            },
          ]}
        />
      </Section>

      <Section tone="bg" id="schools">
        <div className="grid gap-12 lg:grid-cols-[1fr_480px]">
          <div>
            <SectionHeading
              eyebrow="For schools & sponsors"
              title="Give a whole class a head start"
            />
            <CheckList
              className="mt-6"
              tone="purple"
              items={[
                "Sponsor codes: learners join free, you pay per seat",
                "Dashboard of seats, progress and certificates",
                "Works offline in low-connectivity labs",
                "Guardian consent handled for you",
              ]}
            />
          </div>
          <SchoolLeadForm />
        </div>
      </Section>
    </>
  );
}
