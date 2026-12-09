import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { ResetForm } from "../ResetForms";

export const metadata: Metadata = { title: "Create a new password" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email = "" } = await searchParams;
  if (!email) redirect("/forgot");
  const devCode = process.env.SMS_MODE === "live" ? null : (await cookies()).get("pb_devcode")?.value;
  return (
    <>
      <AuthTop back="/forgot" />
      <AuthHeading title="Create a new password" lead={`If ${email} has an account, we’ve sent it a 6-digit code.`} />
      {devCode && (
        <p className="mb-5 rounded-xl bg-action-soft px-4 py-3 text-[0.875rem] text-action">
          Preview mode — no email is sent. Your code is <strong className="tracking-widest">{devCode}</strong>
        </p>
      )}
      <ResetForm email={email} />
    </>
  );
}
