import type { Metadata } from "next";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { RequestResetForm } from "./ResetForms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPage() {
  return (
    <>
      <AuthTop back="/login/email" />
      <AuthHeading title="Reset your password" lead="We’ll send a reset code to the email on your account." />
      <RequestResetForm />
    </>
  );
}
