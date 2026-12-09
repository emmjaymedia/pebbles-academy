import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-6 py-16 text-center">
      <div>
        <Logo className="justify-center" />
        <p className="t-overline mt-10">404</p>
        <h1 className="t-h2 mt-2">We couldn’t find that page</h1>
        <p className="t-lead mx-auto mt-3 max-w-md">The link may be old, or the page has moved.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary">
            Go to the home page
          </Link>
          <Link href="/courses" className="btn btn-secondary">
            Browse courses
          </Link>
        </div>
      </div>
    </main>
  );
}
