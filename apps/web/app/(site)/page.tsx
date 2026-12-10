import Link from "next/link";
import {
  Lightbulb,
  Shield,
  Smartphone,
  Users,
  Video,
  WifiOff,
  Zap,
} from "lucide-react";
import {
  CourseCard,
  CtaBand,
  FeatureCard,
  PhoneFrame,
  Section,
  SectionHeading,
  Steps,
} from "@/components/site/blocks";
import {
  cohortCard,
  courseCard,
  listCohorts,
  listCourses,
  readyCourseIds,
} from "@/lib/catalogue";
import { guestMode } from "@/lib/access";

export default async function HomePage() {
  const [courses, cohorts, ready] = await Promise.all([
    listCourses(),
    listCohorts(),
    readyCourseIds(),
  ]);
  const picks = [
    ...[
      "ui-ux-fundamentals",
      "networking-foundations",
      "ai-for-everyday-work",
      "cyber-safety-essentials",
    ]
      .map((slug) => courses.find((c) => c.slug === slug))
      .filter((c): c is NonNullable<typeof c> => !!c)
      .map((c) => courseCard(c, ready)),
    ...cohorts.slice(0, 1).map(cohortCard),
  ];

  return (
    <>
      {/* Hero */}
      <section className="bg-white">
        <div className="container-site grid items-center gap-12 py-12 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-24">
          <div>
            <span className="tag tag-action">Tech skills, made for Africa</span>
            <h1 className="t-display mt-5 max-w-[15ch]">
              Learn real tech skills in 5 minutes a day.
            </h1>
            <p className="t-lead mt-6 max-w-xl">
              Bite-size lessons in design, networking, AI and cybersecurity.
              Built for any phone, low data and offline.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/try" className="btn btn-primary">
                Try a free lesson
              </Link>
              <Link href="/courses" className="btn btn-secondary">
                Browse courses
              </Link>
            </div>
            {!guestMode() && (
              <p className="mt-5 text-[0.9375rem] text-muted">
                No sign-up needed to try · Pay in Naira when you’re ready
              </p>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="relative h-[460px] overflow-hidden rounded-[32px] bg-[#EEE8FF] sm:h-[600px]">
              <PhoneFrame
                src="/marketing/home.webp"
                alt="Pebbles home screen showing a lesson to continue, today’s goal and learning paths"
                className="absolute left-[8%] top-[64px] hidden w-[52%] sm:block"
              />
              <PhoneFrame
                src="/marketing/lesson.webp"
                alt="A Pebbles lesson asking which button label makes the next step clearest"
                className="absolute left-1/2 top-8 w-[68%] -translate-x-1/2 sm:left-auto sm:right-[3%] sm:w-[50%] sm:translate-x-0"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <Section tone="bg">
        <SectionHeading
          eyebrow="How it works"
          title="Small steps that add up"
          lead="Every lesson ends with something you can do, not just something you watched."
        />
        <Steps
          items={[
            {
              title: "Try a lesson",
              body: guestMode()
                ? "Start in under a minute."
                : "Start in under a minute. Your progress is saved when you sign up.",
            },
            {
              title: "Practise with feedback",
              body: "Answer, get it wrong, see why. Labs give you a fix list, not just a score.",
            },
            {
              title: "Show your skill",
              body: "Finish a module to earn a certificate that shows what you can do.",
            },
          ]}
        />
      </Section>

      {/* Courses */}
      <Section tone="section">
        <SectionHeading eyebrow="Courses" title="Pick a path to start" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((c) => (
            <CourseCard key={c.href} c={c} />
          ))}
        </div>
        <Link href="/courses" className="btn btn-secondary mt-10">
          See all courses
        </Link>
      </Section>

      {/* Built for here */}
      <Section tone="bg">
        <SectionHeading
          eyebrow="Built for here"
          title="Learning that fits your data, your phone and your wallet"
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard icon={WifiOff} tone="blue" title="Works offline">
            Download lessons on Wi-Fi and learn anywhere. Audio-only mode and
            data saver included.
          </FeatureCard>
          <FeatureCard icon={Smartphone} tone="purple" title="Any phone">
            Light, fast screens that run well on entry-level Android phones.
          </FeatureCard>
          <FeatureCard icon={Zap} tone="green" title="Pay your way">
            Card (Visa, Mastercard, Verve), bank transfer or USSD — in Naira.
          </FeatureCard>
          <FeatureCard icon={Shield} tone="red" title="Safe for young learners">
            Under-18s join with a parent or guardian’s consent.
          </FeatureCard>
        </div>
      </Section>

      {/* Three ways */}
      <Section tone="white">
        <SectionHeading
          eyebrow="Three ways to learn"
          title="From five-minute lessons to live classes"
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <FeatureCard
            flat
            icon={Lightbulb}
            tone="purple"
            title="Bite-size courses"
          >
            Interactive lessons with instant feedback. Best for building a daily
            habit.
          </FeatureCard>
          <FeatureCard flat icon={Video} tone="green" title="Expert courses">
            Recorded lessons from practitioners, with captions, transcripts and
            low-data video.
          </FeatureCard>
          <FeatureCard flat icon={Users} tone="orange" title="Live cohorts">
            Small groups, set times in WAT, real projects and feedback from an
            instructor.
          </FeatureCard>
        </div>
      </Section>

      {/* Parents */}
      <section className="bg-bg py-16 md:py-20">
        <div className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="t-overline">For parents &amp; schools</p>
            <h2 className="t-h3 mt-2 !text-[clamp(1.5rem,1.2rem+1vw,2rem)] !font-extrabold">
              Give your learners a safe, guided start
            </h2>
            <p className="mt-3 text-muted">
              Guardian consent, progress you can see, and sponsor codes for
              whole classes.
            </p>
          </div>
          <Link href="/parents-and-schools" className="btn btn-secondary">
            Learn more
          </Link>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
