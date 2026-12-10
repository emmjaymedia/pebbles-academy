"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Menu, X } from "lucide-react";

export const siteLinks = [
  { href: "/courses", label: "Courses" },
  { href: "/cohorts", label: "Cohorts" },
  { href: "/pricing", label: "Pricing" },
  { href: "/parents-and-schools", label: "For parents & schools" },
  { href: "/teach", label: "Teach" },
];

/** In guest mode there's nothing to buy, so the pricing page is hidden. */
const linksFor = (guest: boolean) =>
  guest ? siteLinks.filter((l) => l.href !== "/pricing") : siteLinks;

export function DesktopLinks({ guest = false }: { guest?: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
      {linksFor(guest).map((l) => {
        const active = path === l.href || path.startsWith(l.href + "/");
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "text-[0.9375rem] font-bold transition-colors hover:text-action",
              active ? "text-action" : "text-ink",
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileMenu({
  signedIn,
  guest = false,
}: {
  signedIn: boolean;
  guest?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="-mr-2 grid size-11 place-items-center rounded-xl text-ink hover:bg-section"
      >
        {open ? <X className="size-6" /> : <Menu className="size-6" />}
      </button>
      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-[60px] bottom-0 z-40 overflow-y-auto bg-bg"
        >
          <nav aria-label="Main" className="container-site flex flex-col py-4">
            {linksFor(guest).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  "border-b border-line-soft py-4 text-lg font-bold",
                  path.startsWith(l.href) ? "text-action" : "text-ink",
                )}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/help"
              className="border-b border-line-soft py-4 text-lg font-bold text-ink"
            >
              Help &amp; FAQ
            </Link>
            <div className="mt-6 flex flex-col gap-3">
              {signedIn ? (
                <Link href="/home" className="btn btn-primary btn-block">
                  Go to my learning
                </Link>
              ) : guest ? (
                <>
                  <Link
                    href="/courses/ui-ux-fundamentals"
                    className="btn btn-primary btn-block"
                  >
                    Get started
                  </Link>
                  <button
                    type="button"
                    disabled
                    className="btn btn-secondary btn-block cursor-not-allowed opacity-50"
                  >
                    Log in
                  </button>
                </>
              ) : (
                <>
                  <Link href="/try" className="btn btn-primary btn-block">
                    Try a free lesson
                  </Link>
                  <Link href="/login" className="btn btn-secondary btn-block">
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
