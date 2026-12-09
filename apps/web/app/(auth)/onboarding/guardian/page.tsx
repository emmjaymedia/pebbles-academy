import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { requireUser } from "@/lib/auth";
import { GuardianForm } from "../forms";

export const metadata: Metadata = { title: "Ask a parent or guardian" };

export default async function GuardianPage() {
  await requireUser("/onboarding/guardian");
  return (
    <>
      <AuthTop back="/onboarding/birthday" progress={40} />
      <span className="mb-4 grid size-12 place-items-center rounded-full bg-action text-white">
        <ShieldCheck className="size-6" aria-hidden />
      </span>
      <AuthHeading
        title="Ask a parent or guardian"
        lead="You’re under 18, so a parent or guardian needs to approve before we save your progress."
      />
      <GuardianForm />
    </>
  );
}
