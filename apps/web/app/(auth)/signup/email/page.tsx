import { guestMode } from "@/lib/access";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { EmailSignupForm } from "./EmailSignupForm";

export const metadata: Metadata = { title: "Sign up with email" };

export default async function EmailSignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (guestMode()) redirect("/courses");
  const { next = "" } = await searchParams;
  return (
    <>
      <AuthTop
        back={`/signup${next ? `?next=${encodeURIComponent(next)}` : ""}`}
      />
      <AuthHeading title="Sign up with email" />
      <EmailSignupForm next={next} />
      <p className="mt-6 text-center text-[0.9375rem] text-muted">
        Already have an account?{" "}
        <Link
          href="/login/email"
          className="font-bold text-action hover:underline"
        >
          Log in
        </Link>
      </p>
    </>
  );
}
