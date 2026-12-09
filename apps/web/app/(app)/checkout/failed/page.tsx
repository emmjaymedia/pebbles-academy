import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { X } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { paymentFor, ResultShell } from "../result";

export const metadata: Metadata = { title: "Payment didn’t go through" };

export default async function FailedPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const user = await requireUser("/plans");
  const p = await paymentFor(user.id, (await searchParams).ref);
  if (!p) redirect("/plans");
  const [kind, id] = p.purpose.split(":");
  const retry = kind === "subscription" ? `/checkout?plan=${id}` : "/my-cohorts";
  return (
    <ResultShell
      tone="danger"
      icon={<X className="size-9" strokeWidth={3} aria-hidden />}
      title="Payment didn’t go through"
      lead="Your bank declined the card and no money was taken. Try another method, or check with your bank."
    >
      <p className="rounded-2xl bg-action-soft p-4 text-[0.9375rem]">Tip: bank transfer and USSD work even when online card payments are blocked.</p>
      <Link href={retry} className="btn btn-primary btn-block mt-6">
        Try another method
      </Link>
      <Link href="/help?topic=payments" className="btn btn-ghost btn-block mt-2">
        Get help
      </Link>
    </ResultShell>
  );
}
