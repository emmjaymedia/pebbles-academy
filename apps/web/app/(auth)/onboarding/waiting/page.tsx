import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { and, desc, eq } from "@/lib/db";
import { Clock } from "lucide-react";
import { AuthHeading } from "@/components/auth/AuthShell";
import { requireUser } from "@/lib/auth";
import { db, s } from "@/lib/db";
import { approveConsentDev } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Waiting for your guardian" };

export default async function WaitingPage() {
  const user = await requireUser("/onboarding/waiting");
  const [consent] = await db
    .select()
    .from(s.guardianConsents)
    .where(and(eq(s.guardianConsents.learnerId, user.id)))
    .orderBy(desc(s.guardianConsents.createdAt))
    .limit(1);
  if (!consent) redirect("/onboarding/guardian");
  if (consent.status === "approved") redirect("/onboarding/subjects");
  const preview = process.env.SMS_MODE !== "live";

  return (
    <div className="text-center">
      <span className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-xp text-white shadow-[0_5px_0_0_#e08f00]">
        <Clock className="size-9" aria-hidden />
      </span>
      <AuthHeading
        title="Waiting for your guardian"
        lead={`We sent a request to ${consent.guardianName} (${consent.guardianContact}). You can keep practising — we’ll save everything once they approve.`}
      />
      <div className="flex flex-col gap-3">
        <Link href="/try" className="btn btn-primary btn-block">
          Keep practising
        </Link>
        <div className="flex justify-center gap-6 text-[0.9375rem] font-bold">
          <Link href="/onboarding/guardian" className="text-action hover:underline">
            Change guardian
          </Link>
        </div>
      </div>
      {preview && (
        <form action={approveConsentDev} className="mt-10 rounded-2xl border border-dashed border-line p-4 text-left text-[0.875rem]">
          <p className="text-muted">Preview mode: SMS isn’t connected yet, so you can approve on the guardian’s behalf to continue testing.</p>
          <button className="btn btn-secondary btn-sm mt-3">Approve as guardian (preview)</button>
        </form>
      )}
    </div>
  );
}
