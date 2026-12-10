import { guestMode } from "@/lib/access";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { resendPhoneCode } from "@/app/actions/auth";
import { OtpForm } from "./OtpForm";

export const metadata: Metadata = { title: "Enter the 6-digit code" };

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string; next?: string; resent?: string }>;
}) {
  if (guestMode()) redirect("/courses");
  const { phone = "", next = "", resent } = await searchParams;
  if (!phone) redirect("/phone");
  const devCode =
    process.env.SMS_MODE === "live"
      ? null
      : (await cookies()).get("pb_devcode")?.value;
  const pretty = phone.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, "+234 $1 $2 $3");
  return (
    <>
      <AuthTop back="/phone" />
      <AuthHeading
        title="Enter the 6-digit code"
        lead={
          <>
            Sent to {pretty} ·{" "}
            <Link
              href="/phone"
              className="font-bold text-action hover:underline"
            >
              Edit
            </Link>
          </>
        }
      />
      {devCode && (
        <p className="mb-5 rounded-xl bg-action-soft px-4 py-3 text-[0.875rem] text-action">
          Preview mode — no SMS is sent. Your code is{" "}
          <strong className="tracking-widest">{devCode}</strong>
        </p>
      )}
      {resent && (
        <p className="mb-5 rounded-xl bg-success-soft px-4 py-3 text-[0.875rem] text-success-edge">
          New code sent.
        </p>
      )}
      <OtpForm phone={phone} next={next} />
      <form action={resendPhoneCode} className="mt-6 text-center">
        <input type="hidden" name="phone" value={phone} />
        <button className="text-[0.9375rem] font-bold text-action hover:underline">
          Didn’t get it? Send a new code
        </button>
      </form>
    </>
  );
}
