import type { Metadata } from "next";
import Link from "next/link";
import { Check, RotateCcw, Sparkles, X } from "lucide-react";
import { getUser } from "@/lib/auth";
import { guestMode } from "@/lib/access";

export const metadata: Metadata = { title: "Your result" };

export default async function TryResultPage({
  searchParams,
}: {
  searchParams: Promise<{ correct?: string }>;
}) {
  const { correct } = await searchParams;
  const right = correct === "1";
  const user = await getUser();
  const guest = guestMode();
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex h-14 items-center px-3 sm:h-[72px] sm:px-10">
        <Link
          href="/"
          aria-label="Close"
          className="grid size-11 place-items-center rounded-xl text-muted hover:bg-section"
        >
          <X className="size-6" />
        </Link>
      </header>
      <main
        id="main"
        className="flex flex-1 items-center justify-center px-5 pb-16"
      >
        <div className="w-full max-w-[440px] text-center">
          <span
            className={`mx-auto grid size-24 place-items-center rounded-full text-white ${right ? "bg-success shadow-[0_6px_0_0_#128a5b]" : "bg-action shadow-[0_6px_0_0_#4c25b5]"}`}
          >
            {right ? (
              <Check className="size-11" strokeWidth={3} aria-hidden />
            ) : (
              <RotateCcw className="size-10" aria-hidden />
            )}
          </span>
          <h1 className="t-h2 mt-7">
            {right ? "Nice eye for design!" : "Good try — that’s how it works"}
          </h1>
          <p className="t-lead mt-3">
            {right
              ? "That’s how emphasis works: what’s different gets noticed. UI/UX Fundamentals shows you how to use it."
              : "You get it wrong, you see why, you try again. Five minutes a day adds up fast."}
          </p>
          {!guest && (
            <div className="card-md mt-6 flex items-start gap-3 p-4 text-left">
              <Sparkles
                className="mt-0.5 size-5 shrink-0 text-xp"
                aria-hidden
              />
              <p className="text-[0.9375rem]">
                Create a free account to save your progress, keep a streak and
                get 3 free lessons in every course.
              </p>
            </div>
          )}
          <div className="mt-7 flex flex-col gap-3">
            {guest ? (
              <a
                href="/start?next=%2Flearn%2Fui-ux-fundamentals"
                className="btn btn-primary btn-block"
              >
                Start UI/UX Fundamentals
              </a>
            ) : user ? (
              <Link
                href="/learn/ui-ux-fundamentals"
                className="btn btn-primary btn-block"
              >
                Continue learning
              </Link>
            ) : (
              <Link
                href="/signup?next=%2Flearn%2Fui-ux-fundamentals"
                className="btn btn-primary btn-block"
              >
                Save my progress
              </Link>
            )}
            {!guest && (
              <Link
                href={user ? "/home" : "/try?topic=networking"}
                className="btn btn-ghost btn-block"
              >
                {user ? "Go to my home" : "Try another question"}
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
