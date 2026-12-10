import { guestMode } from "@/lib/access";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Create your free account" };

type SP = Promise<{ next?: string; guardian?: string }>;

export default async function SignupPage({
  searchParams,
}: {
  searchParams: SP;
}) {
  if (guestMode()) redirect("/courses");
  if (await getUser()) redirect("/home");
  const { next = "" } = await searchParams;
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <>
      <AuthTop back="/" />
      <AuthHeading
        title="Create your free account"
        lead="Save your progress and learn on any device."
      />
      <div className="flex flex-col gap-3">
        <Link href={`/phone${q}`} className="btn btn-primary btn-block">
          Continue with phone number
        </Link>
        <Link
          href={`/signup/email${q}`}
          className="btn btn-secondary btn-block"
        >
          Continue with email
        </Link>
      </div>
      <p className="mt-8 text-center text-[0.8125rem] text-muted">
        By continuing you agree to the{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
      <p className="mt-3 text-center text-[0.9375rem] text-muted">
        Already have an account?{" "}
        <Link
          href={`/login${q}`}
          className="font-bold text-action hover:underline"
        >
          Log in
        </Link>
      </p>
    </>
  );
}
