import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { guestMode } from "@/lib/access";

const cols = [
  {
    title: "Learn",
    links: [
      { href: "/courses", label: "Courses" },
      { href: "/cohorts", label: "Cohorts" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "For you",
    links: [
      { href: "/parents-and-schools", label: "Parents & schools" },
      { href: "/parents-and-schools#schools", label: "Sponsors" },
      { href: "/teach", label: "Teach on Pebbles" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/help", label: "Help & FAQ" },
      { href: "mailto:help@pebbles.academy", label: "Contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-night text-white">
      <div className="container-site grid gap-10 py-16 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:gap-8">
        <div>
          <Logo tone="white" />
          <p className="mt-4 max-w-sm text-[0.9375rem] text-white/75">
            Tech skills in small, steady steps. Made for learners across Africa.
          </p>
        </div>
        {cols
          .map((c) => ({
            ...c,
            links: guestMode()
              ? c.links.filter((l) => l.href !== "/pricing")
              : c.links,
          }))
          .map((c) => (
            <div key={c.title}>
              <h2 className="text-sm font-bold">{c.title}</h2>
              <ul className="mt-3 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[0.9375rem] text-white/80 hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
      <div className="container-site flex flex-col gap-2 border-t border-white/10 py-6 text-[0.8125rem] text-white/70 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} Pebbles Academy</span>
        <span>Prices in Naira · Times in WAT</span>
      </div>
    </footer>
  );
}
