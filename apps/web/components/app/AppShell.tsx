import Link from "next/link";
import { Flame, Search, Sparkles, Zap } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import type { SessionUser } from "@/lib/auth";
import { initials } from "@/lib/format";
import { openAccess } from "@/lib/access";
import { signOutAction } from "@/app/actions/auth";
import { SidebarLinks, TabBar } from "./AppNav";

export function AppShell({ user, plus, children }: { user: SessionUser; plus: boolean; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg lg:grid lg:grid-cols-[248px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line-soft bg-white px-4 py-6 lg:flex">
        <Logo href="/home" className="px-2" />
        <SidebarLinks logout={signOutAction} />
        {!plus && !openAccess() && (
          <div className="mt-auto rounded-2xl bg-section p-4">
            <Sparkles className="size-5 text-action" aria-hidden />
            <p className="mt-2 font-bold">Academy Plus</p>
            <p className="mt-1 text-[0.8125rem] text-muted">Unlock full paths, expert courses and labs.</p>
            <Link href="/plans" className="btn btn-primary btn-sm mt-3">
              See plans
            </Link>
          </div>
        )}
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="sticky top-0 z-30 border-b border-line-soft bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center gap-4 px-5 lg:h-[72px] lg:px-10">
            <Link href="/home" className="lg:hidden" aria-label="Home">
              <span className="grid size-10 place-items-center rounded-full bg-action-soft text-sm font-bold text-action">
                {initials(user.name || "P")}
              </span>
            </Link>
            <form action="/explore" role="search" className="relative hidden max-w-[420px] flex-1 md:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" aria-hidden />
              <label htmlFor="app-search" className="sr-only">
                Search
              </label>
              <input id="app-search" name="q" type="search" placeholder="Search skills, courses, experts" className="input h-11 rounded-xl bg-bg pl-11 text-[0.9375rem]" />
            </form>
            <div className="ml-auto flex items-center gap-2 sm:gap-4">
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.9375rem] font-bold" title="Day streak">
                <Flame className="size-5 fill-streak text-streak" aria-hidden />
                <span className="sr-only">Streak:</span> {user.streakDays}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.9375rem] font-bold" title="Total XP">
                <Zap className="size-5 fill-xp text-xp" aria-hidden />
                <span className="sr-only">XP:</span> {user.xp.toLocaleString("en-NG")}
              </span>
              <Link href="/profile" className="hidden size-11 place-items-center rounded-full bg-action-soft text-sm font-bold text-action lg:grid" aria-label="Profile">
                {initials(user.name || "P")}
              </Link>
            </div>
          </div>
        </header>
        <main id="main" className="px-5 py-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
      <TabBar />
    </div>
  );
}
