import type { Metadata } from "next";
import { Section } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Section tone="bg">
      <article className="mx-auto max-w-2xl space-y-5 text-[1.0625rem] leading-relaxed text-ink-2">
        <h1 className="t-h1 text-ink">Privacy</h1>
        <p className="tag tag-warm">Draft — to be reviewed by counsel before launch</p>
        <p>
          Pebbles Academy collects only what it needs to teach you: your name, a way to sign in (phone or email), your
          progress, quiz and lab results, and payment records. We never sell your data.
        </p>
        <h2 className="t-h3 text-ink">Learners under 18</h2>
        <p>
          Under-18s need a parent or guardian’s consent before an account is created. We don’t show a learner’s age to
          others, and we don’t allow private chats between young learners and adults.
        </p>
        <h2 className="t-h3 text-ink">Your choices</h2>
        <p>
          You can download or delete your data at any time from Settings › Privacy &amp; your data. Guardians can withdraw
          consent at any time. Questions: privacy@pebbles.academy.
        </p>
        <p className="text-[0.9375rem] text-muted">This policy is written to meet the Nigeria Data Protection Act 2023.</p>
      </article>
    </Section>
  );
}
