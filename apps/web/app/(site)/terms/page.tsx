import type { Metadata } from "next";
import { Section } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Section tone="bg">
      <article className="mx-auto max-w-2xl space-y-5 text-[1.0625rem] leading-relaxed text-ink-2">
        <h1 className="t-h1 text-ink">Terms of use</h1>
        <p className="tag tag-warm">Draft — to be reviewed by counsel before launch</p>
        <p>By using Pebbles Academy you agree to learn kindly, keep your account details private, and not copy course content for resale.</p>
        <h2 className="t-h3 text-ink">Payments</h2>
        <p>
          Prices are in Naira. Academy Plus renews until you cancel, and you can cancel in one step from Settings. You keep
          access until the end of the period you’ve paid for.
        </p>
        <h2 className="t-h3 text-ink">Live cohorts</h2>
        <p>You can cancel up to 7 days before a cohort starts for a full refund, or at any time if we change the schedule.</p>
      </article>
    </Section>
  );
}
