import Link from "next/link";
import { ChevronLeft, Clock, Signal, Target, X } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";

export function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[linear-gradient(160deg,#7d4dff_0%,#6b3fe0_40%,#4a24b0_100%)] p-14 text-white lg:flex lg:flex-col">
      <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Pebbles Academy home">
        <LogoMark tone="white" />
        <span className="text-lg font-bold">Pebbles Academy</span>
      </Link>
      <div className="mt-auto">
        <p className="text-[3.5rem] font-extrabold leading-[1.02] tracking-[-0.04em]">Learn tech by doing.</p>
        <p className="mt-6 max-w-sm text-white/85">Short lessons, real practice and expert courses — made for learners across Africa.</p>
        <ul className="mt-8 space-y-4 font-bold">
          {[
            { icon: Clock, t: "Lessons that fit into 5–10 minutes" },
            { icon: Target, t: "Practise real tasks and get feedback" },
            { icon: Signal, t: "Works on low data and offline" },
          ].map(({ icon: I, t }) => (
            <li key={t} className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-lg bg-white/15">
                <I className="size-[18px]" aria-hidden />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative mt-10 h-40" aria-hidden>
        <div className="pebble left-2 top-8 h-28 w-32 [--pb:#8c66ff] [--pb-light:#b9a2ff] [--pb-dark:#5a32c9]" />
        <div className="pebble left-28 top-0 h-32 w-36 [--pb:#ff9a3d] [--pb-light:#ffc06e] [--pb-dark:#f0661e]" />
        <div className="pebble left-52 top-16 h-20 w-24 [--pb:#3aa0ff] [--pb-light:#86c4ff] [--pb-dark:#1f7fd6]" />
        <div className="pebble left-0 top-28 size-7 [--pb:#21b57c] [--pb-light:#5ed6a6] [--pb-dark:#128a5b]" />
        <div className="absolute left-64 top-0 h-8 w-10 rounded-full bg-white/90" />
      </div>
    </aside>
  );
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(420px,560px)_1fr]">
      <BrandPanel />
      <div className="flex min-h-dvh flex-col bg-bg">
        <header className="flex h-16 items-center px-5 lg:hidden">
          <Logo />
        </header>
        <main id="main" className="flex flex-1 items-start justify-center px-5 pb-10 pt-4 sm:items-center sm:pt-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function AuthTop({ back, close, progress }: { back?: string; close?: string; progress?: number }) {
  return (
    <div className="mb-6 flex h-11 items-center gap-3">
      {back && (
        <Link href={back} aria-label="Back" className="-ml-2.5 grid size-11 place-items-center rounded-xl hover:bg-section">
          <ChevronLeft className="size-6" />
        </Link>
      )}
      {close && (
        <Link href={close} aria-label="Close" className="-ml-2.5 grid size-11 place-items-center rounded-xl hover:bg-section">
          <X className="size-6" />
        </Link>
      )}
      {progress !== undefined && (
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line-soft" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-action" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

export function AuthHeading({ title, lead }: { title: string; lead?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h1 className="t-h3 !text-[1.625rem] !font-extrabold">{title}</h1>
      {lead && <p className="mt-2 text-muted">{lead}</p>}
    </div>
  );
}
