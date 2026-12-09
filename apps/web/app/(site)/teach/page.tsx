import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, PenTool, Target, Video, Zap } from "lucide-react";
import { CheckList, FeatureCard, Section, SectionHeading, Steps } from "@/components/site/blocks";
import { ApplyForm } from "./ApplyForm";

export const metadata: Metadata = {
  title: "Teach on Pebbles",
  description: "Turn your skills into short, practical lessons. We give you the tools, an editor and learners who want to grow.",
};

export default function TeachPage() {
  return (
    <>
      <section className="bg-[#D6F2E4]">
        <div className="container-site grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <span className="tag tag-action">For instructors</span>
            <h1 className="t-display mt-5 !text-[clamp(2.25rem,1.5rem+3vw,3.75rem)]">Teach what you know to learners across Africa</h1>
            <p className="t-lead mt-6 max-w-xl !text-ink-2/80">
              Turn your skills into short, practical lessons. We give you the tools, an editor and learners who want to grow.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="#apply" className="btn btn-primary">
                Apply to teach
              </Link>
              <Link href="#how" className="btn btn-secondary">
                How it works
              </Link>
            </div>
          </div>
          <div className="rounded-[32px] bg-white p-4 shadow-e2 sm:p-6">
            <Image
              src="/marketing/instructor.webp"
              alt="Instructor home: active learners, quiz scores, labs to review and course status"
              width={1440}
              height={1024}
              className="h-auto w-full rounded-2xl shadow-[0_20px_40px_-20px_rgb(30_26_43/0.35)]"
            />
          </div>
        </div>
      </section>

      <Section tone="bg">
        <SectionHeading eyebrow="What you get" title="Everything you need to teach well" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard icon={PenTool} tone="purple" title="Course tools">
            Lesson editor, quiz builder and lab builder with marking guides.
          </FeatureCard>
          <FeatureCard icon={Check} tone="green" title="An editor on your side">
            Every course is reviewed for accuracy, accessibility and age rating.
          </FeatureCard>
          <FeatureCard icon={Video} tone="green" title="Video handled">
            We make low-data versions of your videos so more learners can watch.
          </FeatureCard>
          <FeatureCard icon={Target} tone="blue" title="Know what works">
            See where learners get stuck and which questions trip them up.
          </FeatureCard>
        </div>
      </Section>

      <Section tone="white" id="how">
        <SectionHeading eyebrow="How it works" title="From idea to published course" />
        <Steps
          cols={4}
          items={[
            { title: "Apply", body: "Tell us what you teach and share a sample of your work." },
            { title: "Plan with an editor", body: "Agree outcomes, format and a lesson outline." },
            { title: "Build and submit", body: "Create lessons, quizzes and labs, then submit for review." },
            { title: "Publish and teach", body: "Go live, answer questions and improve with each version." },
          ]}
        />
      </Section>

      <Section tone="bg" id="apply">
        <div className="grid gap-12 lg:grid-cols-[1fr_520px]">
          <div>
            <h2 className="t-h2">What we look for</h2>
            <CheckList
              className="mt-6"
              tone="purple"
              items={[
                "Real, current experience in your subject",
                "Clear explanations for beginners",
                "Time to build and update a course",
                "Care for young and first-time learners",
              ]}
            />
            <div className="card mt-10 p-6">
              <Zap className="size-6 text-action" aria-hidden />
              <h3 className="t-title mt-3">Getting paid</h3>
              <p className="mt-2 text-muted">Instructors are paid in Naira. We share the payment terms with you when you apply.</p>
            </div>
          </div>
          <ApplyForm />
        </div>
      </Section>
    </>
  );
}
