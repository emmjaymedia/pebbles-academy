import type { Metadata } from "next";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { LoginForm } from "./LoginForm";
import { guestMode } from "@/lib/access";

export const metadata: Metadata = { title: "Log in with email" };

export default async function EmailLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string }>;
}) {
  const { next = "", reset } = await searchParams;
  return (
    <>
      <AuthTop back={guestMode() ? "/" : "/login"} />
      <AuthHeading title="Log in with email" />
      {reset && (
        <p className="mb-5 rounded-xl bg-success-soft px-4 py-3 text-[0.875rem] text-success-edge">
          Password updated. Log in with your new password.
        </p>
      )}
      <LoginForm next={next} />
    </>
  );
}
