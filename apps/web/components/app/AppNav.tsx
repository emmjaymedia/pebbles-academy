"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BookOpen, CalendarDays, Compass, Home, LogOut, User } from "lucide-react";

export const appLinks = [
  { href: "/home", label: "Home", short: "Home", icon: Home, match: ["/home"] },
  { href: "/explore", label: "Explore", short: "Explore", icon: Compass, match: ["/explore"] },
  { href: "/learning", label: "My learning", short: "Learning", icon: BookOpen, match: ["/learning", "/learn/"] },
  { href: "/my-cohorts", label: "Cohorts", short: "Cohorts", icon: CalendarDays, match: ["/my-cohorts"] },
  { href: "/profile", label: "Profile", short: "Profile", icon: User, match: ["/profile", "/settings", "/plans", "/checkout"] },
];

function useActive() {
  const path = usePathname();
  return (m: string[]) => m.some((p) => path === p || path.startsWith(p.endsWith("/") ? p : p + "/") || path.startsWith(p));
}

export function SidebarLinks({ logout }: { logout?: () => Promise<void> }) {
  const isActive = useActive();
  return (
    <nav aria-label="App" className="mt-6 space-y-1">
      {appLinks.map((l) => {
        const active = isActive(l.match);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "flex h-11 items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-bold transition-colors",
              active ? "bg-action-soft text-action" : "text-ink hover:bg-section",
            )}
          >
            <l.icon className="size-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
            {l.label}
          </Link>
        );
      })}
      {logout && (
        <form action={logout}>
          <button className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-bold text-ink transition-colors hover:bg-section">
            <LogOut className="size-5" strokeWidth={1.75} aria-hidden />
            Log out
          </button>
        </form>
      )}
    </nav>
  );
}

export function TabBar() {
  const isActive = useActive();
  const tabs = appLinks.filter((l) => l.href !== "/my-cohorts");
  return (
    <nav
      aria-label="App"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg justify-around px-2 py-2">
        {tabs.map((l) => {
          const active = isActive(l.match);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={clsx("flex w-[72px] flex-col items-center gap-1 text-[0.75rem] font-medium", active ? "text-action" : "text-muted")}
              >
                <span className={clsx("grid h-8 w-14 place-items-center rounded-full", active && "bg-action-soft")}>
                  <l.icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                </span>
                {l.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
