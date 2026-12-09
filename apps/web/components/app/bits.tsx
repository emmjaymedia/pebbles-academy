import clsx from "clsx";
import { Check, Flame, Snowflake } from "lucide-react";

export function ProgressBar({ value, className, tone = "action", label }: { value: number; className?: string; tone?: "action" | "white" | "info" | "success"; label?: string }) {
  const fill = { action: "bg-action", white: "bg-white", info: "bg-info", success: "bg-success" }[tone];
  return (
    <div
      className={clsx("h-2 overflow-hidden rounded-full", tone === "white" ? "bg-white/25" : "bg-line-soft", className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={clsx("h-full rounded-full", fill)} style={{ width: `${Math.min(100, Math.max(value, value > 0 ? 3 : 0))}%` }} />
    </div>
  );
}

export type WeekDay = { day: string; label: string; short: string; state: "done" | "frozen" | "today" | "empty" };

export function WeekDots({ days, size = "md" }: { days: WeekDay[]; size?: "sm" | "md" }) {
  const dot = size === "md" ? "size-9" : "size-8";
  return (
    <ol className="flex justify-between gap-1" aria-label="This week">
      {days.map((d) => (
        <li key={d.day} className="flex flex-col items-center gap-1.5">
          <span
            className={clsx(
              "grid place-items-center rounded-full",
              dot,
              d.state === "done" && "bg-streak text-white shadow-[0_2px_0_0_#d9532f]",
              d.state === "frozen" && "bg-info text-white shadow-[0_2px_0_0_#1f7fd6]",
              d.state === "today" && "border-2 border-dashed border-streak/60 bg-white",
              d.state === "empty" && "bg-section",
            )}
            aria-label={`${d.label}: ${d.state === "done" ? "practised" : d.state === "frozen" ? "streak freeze used" : d.state === "today" ? "today" : "no practice"}`}
          >
            {d.state === "done" && <Check className="size-4" strokeWidth={3} aria-hidden />}
            {d.state === "frozen" && <Snowflake className="size-4" aria-hidden />}
          </span>
          <span className="text-[0.75rem] text-muted" aria-hidden>
            {d.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function StreakCard({ streak, days }: { streak: number; days: WeekDay[] }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <Flame className="size-7 fill-streak text-streak" aria-hidden />
        <div>
          <p className="t-title">{streak}-day streak</p>
          <p className="text-[0.8125rem] text-muted">{streak ? "Practise today to keep it going" : "Finish a lesson to start one"}</p>
        </div>
      </div>
      <div className="mt-4">
        <WeekDots days={days} />
      </div>
    </div>
  );
}

export function PageTitle({ title, lead, action }: { title: string; lead?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="t-h1 !text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)]">{title}</h1>
        {lead && <p className="mt-2 text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
