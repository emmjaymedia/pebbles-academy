import type { Metadata } from "next";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { requireUser } from "@/lib/auth";
import { BirthdayForm } from "../forms";

export const metadata: Metadata = { title: "About you" };

export default async function BirthdayPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await requireUser("/onboarding/birthday");
  const { next = "" } = await searchParams;
  return (
    <>
      <AuthTop progress={25} />
      <AuthHeading title="When’s your birthday?" lead="This helps Pebbles pick the right lessons and keep young learners safe." />
      <BirthdayForm name={user.name} next={next} />
    </>
  );
}
