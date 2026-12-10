import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getUser } from "@/lib/auth";
import { guestMode } from "@/lib/access";
import { DesktopLinks, MobileMenu } from "./SiteNav";

export async function SiteHeader() {
  const user = await getUser();
  const guest = guestMode();
  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-site flex h-[60px] items-center justify-between gap-6 lg:h-[72px]">
        <Logo />
        <DesktopLinks guest={guest} />
        <div className="flex items-center gap-3 lg:gap-6">
          {user && !guest ? (
            <Link
              href="/home"
              className="btn btn-primary btn-sm lg:min-h-11 lg:px-4"
            >
              My learning
            </Link>
          ) : guest ? (
            // Guest mode: "Get started" opens the available course; "Log in" is shown but disabled.
            <>
              <button
                type="button"
                disabled
                className="hidden cursor-not-allowed text-[0.9375rem] font-bold text-muted opacity-60 lg:inline"
              >
                Log in
              </button>
              <Link
                href="/courses/ui-ux-fundamentals"
                className="btn btn-primary btn-sm lg:min-h-11 lg:px-4"
              >
                Get started
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-[0.9375rem] font-bold text-action hover:underline lg:inline"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="btn btn-primary btn-sm lg:min-h-11 lg:px-4"
              >
                Start free
              </Link>
            </>
          )}
          <MobileMenu signedIn={!!user && !guest} guest={guest} />
        </div>
      </div>
    </header>
  );
}
