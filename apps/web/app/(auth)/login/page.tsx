import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { getUser } from "@/lib/auth";
import { guestMode } from "@/lib/access";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await getUser()) redirect("/home");
  const { next = "" } = await searchParams;
  const q = next ? `next=${encodeURIComponent(next)}` : "";
  // Guest mode: only admins sign in, with email.
  if (guestMode()) redirect(`/login/email${q ? `?${q}` : ""}`);
  return (
    <>
      <AuthTop back="/" />
      <AuthHeading
        title="Welcome back"
        lead="Log in to pick up where you left off."
      />
      <div className="flex flex-col gap-3">
        <Link
          href={`/phone?mode=login${q ? `&${q}` : ""}`}
          className="btn btn-primary btn-block"
        >
          Continue with phone number
        </Link>
        <Link
          href={`/login/email${q ? `?${q}` : ""}`}
          className="btn btn-secondary btn-block"
        >
          Continue with email
        </Link>
      </div>
      <p className="mt-8 text-center text-[0.9375rem] text-muted">
        New to Pebbles?{" "}
        <Link
          href={`/signup${q ? `?${q}` : ""}`}
          className="font-bold text-action hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
