import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { Check, Clock, Plus, type LucideIcon } from "lucide-react";
import { formatLabel } from "@/lib/format";

/* ── Layout ─────────────────────────────────────────── */

const toneBg = {
  white: "bg-white",
  bg: "bg-bg",
  section: "bg-section",
  lavender: "bg-[#E8E0FF]",
  sky: "bg-[#DEEEFF]",
  mint: "bg-[#D6F2E4]",
  blush: "bg-[#FDE3DD]",
} as const;
export type Tone = keyof typeof toneBg;

export function Section({
  tone = "white",
  className,
  children,
  id,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={clsx(toneBg[tone], "py-16 md:py-24", className)}
    >
      <div className="container-site">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
  as: As = "h2",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={clsx(
        align === "center" && "mx-auto text-center",
        "max-w-3xl",
        className,
      )}
    >
      {eyebrow && <p className="t-overline mb-3">{eyebrow}</p>}
      <As className={As === "h1" ? "t-h1" : "t-h2"}>{title}</As>
      {lead && <p className="t-lead mt-4">{lead}</p>}
    </div>
  );
}

/* ── Icon tiles & feature cards ─────────────────────── */

const iconTone = {
  purple: "bg-action-soft text-action",
  blue: "bg-info-soft text-info",
  green: "bg-success-soft text-success",
  red: "bg-danger-soft text-danger",
  orange: "bg-warm-soft text-streak",
  yellow: "bg-[#FFF1D6] text-xp-edge",
} as const;
export type IconTone = keyof typeof iconTone;

export function IconTile({
  icon: Icon,
  tone = "purple",
  size = "md",
}: {
  icon: LucideIcon;
  tone?: IconTone;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={clsx(
        "inline-grid shrink-0 place-items-center rounded-xl",
        size === "md" ? "size-12" : "size-10",
        iconTone[tone],
      )}
    >
      <Icon
        className={size === "md" ? "size-6" : "size-5"}
        strokeWidth={1.75}
        aria-hidden
      />
    </span>
  );
}

export function FeatureCard({
  icon,
  tone,
  title,
  children,
  flat,
}: {
  icon: LucideIcon;
  tone?: IconTone;
  title: string;
  children: React.ReactNode;
  flat?: boolean;
}) {
  return (
    <div
      className={clsx(
        "h-full p-6",
        flat ? "rounded-3xl bg-bg shadow-[0_1px_0_0_#efe7da]" : "card",
      )}
    >
      <IconTile icon={icon} tone={tone} />
      <h3 className="t-title mt-5">{title}</h3>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
        {children}
      </p>
    </div>
  );
}

export function Steps({
  items,
  cols = 3,
}: {
  items: { title: string; body: string }[];
  cols?: 3 | 4;
}) {
  return (
    <ol
      className={clsx(
        "mt-10 grid gap-8",
        cols === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4",
      )}
    >
      {items.map((s, i) => (
        <li key={s.title}>
          <span className="grid size-10 place-items-center rounded-full bg-action text-base font-bold text-white">
            {i + 1}
          </span>
          <h3 className="t-title mt-5">{s.title}</h3>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
            {s.body}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function CheckList({
  items,
  tone = "green",
  className,
  size = "md",
}: {
  items: string[];
  tone?: "green" | "purple" | "orange";
  className?: string;
  size?: "sm" | "md";
}) {
  const dot = {
    green: "bg-success-soft text-success",
    purple: "bg-action-soft text-action",
    orange: "bg-warm-soft text-streak",
  }[tone];
  return (
    <ul className={clsx("space-y-3", className)}>
      {items.map((t) => (
        <li
          key={t}
          className={clsx(
            "flex items-start gap-3",
            size === "md" ? "text-base" : "text-[0.9375rem]",
          )}
        >
          <span
            className={clsx(
              "mt-px grid size-[22px] shrink-0 place-items-center rounded-full",
              dot,
            )}
          >
            <Check className="size-3.5" strokeWidth={3} aria-hidden />
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── FAQ ─────────────────────────────────────────────── */

export function Faq({
  items,
  openFirst = true,
}: {
  items: { q: string; a: string }[];
  openFirst?: boolean;
}) {
  return (
    <div className="space-y-3">
      {items.map((f, i) => (
        <details
          key={f.q}
          open={openFirst && i === 0}
          className="card-md group px-5 [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-bold">
            {f.q}
            <Plus
              className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45 group-open:text-action"
              aria-hidden
            />
          </summary>
          <p className="-mt-1 pb-5 text-base leading-relaxed text-muted">
            {f.a}
          </p>
        </details>
      ))}
    </div>
  );
}

/* ── CTA band ────────────────────────────────────────── */

export function CtaBand({
  title = "Start with a free lesson today",
  body = "Five minutes. No card. No sign-up until you’re ready.",
  cta = { href: "/try", label: "Try a free lesson" },
}: {
  title?: string;
  body?: string;
  cta?: { href: string; label: string };
}) {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="container-site">
        <div className="relative overflow-hidden rounded-[32px] bg-action px-6 py-14 text-center text-white md:py-16">
          <div className="pebble left-[-40px] top-[-30px] size-32 opacity-30 [--pb:#a98bff] [--pb-light:#c4b0ff] [--pb-dark:#8c66ff]" />
          <div className="pebble bottom-[-50px] right-[6%] size-40 opacity-25 [--pb:#a98bff] [--pb-light:#c4b0ff] [--pb-dark:#8c66ff]" />
          <h2 className="t-h2 relative">{title}</h2>
          <p className="relative mt-4 text-lg text-white/90">{body}</p>
          <Link
            href={cta.href}
            className="btn btn-secondary relative mt-8 border-transparent"
          >
            {cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Device frames ───────────────────────────────────── */

export function PhoneFrame({
  src,
  alt,
  className,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={clsx(
        "overflow-hidden rounded-[38px] border-[6px] border-night bg-bg shadow-[0_30px_60px_-24px_rgb(30_26_43/0.45)]",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={390}
        height={844}
        priority={priority}
        className="block h-auto w-full"
      />
    </div>
  );
}

/* ── Course tile & card ──────────────────────────────── */

const subjectArt: Record<
  string,
  {
    tile: string;
    pb: string;
    light: string;
    dark: string;
    ink: string;
    blob: string;
  }
> = {
  design: {
    tile: "#E6DCFF",
    pb: "#8C66FF",
    light: "#B9A2FF",
    dark: "#6B3FE0",
    ink: "#6B3FE0",
    blob: "#D2C2FF",
  },
  networking: {
    tile: "#DDEEFF",
    pb: "#3AA0FF",
    light: "#86C4FF",
    dark: "#1F7FD6",
    ink: "#1F7FD6",
    blob: "#BFE0FF",
  },
  ai: {
    tile: "#D6F2E4",
    pb: "#21B57C",
    light: "#5ED6A6",
    dark: "#128A5B",
    ink: "#128A5B",
    blob: "#B8EAD2",
  },
  security: {
    tile: "#FFDCDC",
    pb: "#F25358",
    light: "#FF8D90",
    dark: "#C8343A",
    ink: "#D23C42",
    blob: "#FFBFC1",
  },
  brand: {
    tile: "#FFE3DC",
    pb: "#FF6B4A",
    light: "#FF9C84",
    dark: "#E04A28",
    ink: "#E2532F",
    blob: "#FFC9BB",
  },
};

export function subjectInk(subject: string) {
  return subjectArt[subject]?.ink ?? "#6B3FE0";
}

export function PebbleTile({
  subject,
  className,
}: {
  subject: string;
  className?: string;
}) {
  const a = subjectArt[subject] ?? subjectArt.design!;
  return (
    <div
      className={clsx("relative overflow-hidden", className)}
      style={{ background: a.tile }}
      aria-hidden
    >
      <div
        className="absolute bottom-[-38%] left-[60%] h-[95%] w-[31%] rounded-full"
        style={{ background: a.blob }}
      />
      <div
        className="pebble left-[40%] top-[22%] aspect-[1.12] w-[20%]"
        style={{
          ["--pb" as string]: a.pb,
          ["--pb-light" as string]: a.light,
          ["--pb-dark" as string]: a.dark,
        }}
      />
      <div className="absolute left-[59%] top-[18%] aspect-[1.15] w-[8.5%] rounded-full bg-white shadow-[0_3px_0_-1px_rgb(30_26_43/0.08)]" />
      <div
        className="absolute left-[32%] top-[62%] aspect-[1.15] w-[5.5%] rounded-full"
        style={{ background: a.light }}
      />
    </div>
  );
}

export type CourseCardData = {
  href: string;
  title: string;
  subject: string;
  format: string;
  meta: string;
  /** Not ready yet: shown as "Coming soon". */
  soon?: boolean;
};

export function CourseCard({ c }: { c: CourseCardData }) {
  return (
    <Link
      href={c.href}
      className="card group block overflow-hidden transition-transform hover:-translate-y-0.5"
    >
      <div className="relative">
        <PebbleTile subject={c.subject} className="h-32" />
        {c.soon && (
          <span className="tag absolute left-3 top-3 bg-white/95 text-ink">
            Coming soon
          </span>
        )}
      </div>
      <div className="p-4 pb-5">
        <p
          className="text-[0.8125rem] font-medium"
          style={{ color: subjectInk(c.subject) }}
        >
          {formatLabel[c.format] ?? c.format}
        </p>
        <h3 className="mt-1 text-lg font-bold tracking-[-0.01em] group-hover:text-action">
          {c.title}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[0.8125rem] text-muted">
          <Clock className="size-4" strokeWidth={2} aria-hidden />
          {c.meta}
        </p>
      </div>
    </Link>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: { href?: string; label: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-[0.8125rem] text-ink-2">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? (
              <Link
                href={it.href}
                className="hover:text-action hover:underline"
              >
                {it.label}
              </Link>
            ) : (
              <span aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
