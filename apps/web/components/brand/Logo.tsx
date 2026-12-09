import Link from "next/link";
import clsx from "clsx";

export function LogoMark({ className, tone = "ink" }: { className?: string; tone?: "ink" | "white" }) {
  return (
    <svg
      viewBox="0 0 100 42"
      aria-hidden="true"
      className={clsx("h-[22px] w-auto shrink-0", tone === "white" ? "fill-white" : "fill-ink", className)}
    >
      <circle cx="20" cy="21" r="20" />
      <ellipse cx="50" cy="21" rx="9" ry="21" />
      <circle cx="80" cy="21" r="20" />
    </svg>
  );
}

export function Logo({ href = "/", tone = "ink", className }: { href?: string; tone?: "ink" | "white"; className?: string }) {
  return (
    <Link
      href={href}
      className={clsx("inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label="Pebbles Academy home"
    >
      <LogoMark tone={tone} />
      <span className={clsx("whitespace-nowrap text-lg font-bold tracking-[-0.01em]", tone === "white" ? "text-white" : "text-ink")}>
        Pebbles Academy
      </span>
    </Link>
  );
}
