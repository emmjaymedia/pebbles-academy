import { guestMode } from "@/lib/access";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { PhoneForm } from "./PhoneForm";

export const metadata: Metadata = { title: "Your phone number" };

export default async function PhonePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string }>;
}) {
  if (guestMode()) redirect("/courses");
  const { next = "", mode } = await searchParams;
  return (
    <>
      <AuthTop back={mode === "login" ? "/login" : "/signup"} />
      <AuthHeading
        title="What’s your phone number?"
        lead="We’ll text you a 6-digit code to confirm it’s you."
      />
      <PhoneForm next={next} />
    </>
  );
}
