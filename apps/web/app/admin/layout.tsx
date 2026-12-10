import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { requireAdmin } from "@/lib/admin";
import { signOutAction } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-line-soft bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-5">
          <Logo href="/admin" />
          <span className="tag tag-action">Admin</span>
          <nav aria-label="Admin" className="ml-4 flex gap-1 text-[0.9375rem] font-bold">
            <Link href="/admin" className="rounded-xl px-3 py-2 hover:bg-section">
              Courses
            </Link>
            <Link href="/courses" className="rounded-xl px-3 py-2 text-muted hover:bg-section">
              View site
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-[0.875rem] text-muted sm:inline">{user.email}</span>
            <form action={signOutAction}>
              <button className="btn btn-ghost btn-sm">Log out</button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[1200px] px-5 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
