import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { BookOpen, Check, FlaskConical, Lock, Sparkles, Star, Target } from "lucide-react";
import { ProgressBar } from "@/components/app/bits";
import { requireViewer } from "@/lib/auth";
import { getPath } from "@/lib/learning";
import { openAccess } from "@/lib/access";

type P = Promise<{ course: string }>;

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const path = await getPath(null, (await params).course);
  return { title: path?.course.title ?? "Path" };
}

const ZIG = [0, -70, -20, 60, 20, -50];

export default async function PathPage({ params }: { params: P }) {
  const { course: slug } = await params;
  const user = await requireViewer(`/learn/${slug}`);
  const path = await getPath(user.id, slug);
  if (!path) notFound();
  const { course, modules } = path;
  let n = 0;

  return (
    <div className="grid gap-10 xl:grid-cols-[1fr_320px]">
      <div className="mx-auto w-full max-w-[560px]">
        {modules.map((m) => (
          <section key={m.id} aria-labelledby={`unit-${m.position}`} className="mb-14">
            <div className={clsx("flex items-center justify-between gap-4 rounded-3xl p-5 text-white", m.status === "locked" ? "bg-[#b6a6ea]" : "bg-[#8c66ff]")}>
              <div>
                <p className="text-[0.8125rem] font-bold text-white/90">
                  Unit {m.position} · {m.doneCount} of {m.lessons.length} done
                </p>
                <h2 id={`unit-${m.position}`} className="mt-1 text-xl font-bold tracking-[-0.01em]">
                  {m.title}
                </h2>
                {m.summary && <p className="mt-1 text-[0.9375rem] text-white/85">{m.summary}</p>}
              </div>
              <Link
                href={`/courses/${course.slug}`}
                aria-label="Course overview"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-action"
              >
                <BookOpen className="size-5" aria-hidden />
              </Link>
            </div>

            <ol className="mt-8 flex flex-col items-center gap-6">
              {m.lessons.map((l) => {
                const x = ZIG[n++ % ZIG.length]!;
                const playable = l.ready;
                const href = `/learn/${course.slug}/${l.slug}`;
                const clickable = l.state !== "locked" && playable;
                const Icon = l.state === "done" ? Check : l.state === "locked" ? Lock : l.kind === "quiz" ? Target : l.kind === "lab" ? FlaskConical : Star;
                const node = (
                  <span
                    className={clsx(
                      "relative grid place-items-center rounded-full transition-transform",
                      l.state === "current" ? "size-[84px]" : "size-[72px]",
                      l.state === "done" && "bg-success text-white shadow-[0_6px_0_0_#128a5b]",
                      l.state === "current" && "bg-action text-white shadow-[0_6px_0_0_#4c25b5] ring-[10px] ring-action-soft",
                      l.state === "locked" && "bg-[#ece5d9] text-muted shadow-[0_6px_0_0_#ddd3c2]",
                      clickable && "group-hover:-translate-y-0.5 group-active:translate-y-1",
                    )}
                  >
                    <Icon className={clsx(l.state === "current" ? "size-9" : "size-8", l.state === "current" && "fill-white")} strokeWidth={l.state === "done" ? 3 : 2} aria-hidden />
                    {l.needsPlus && l.state !== "done" && (
                      <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-xp text-white ring-2 ring-bg" title="Academy Plus">
                        <Sparkles className="size-3.5" aria-hidden />
                      </span>
                    )}
                  </span>
                );
                const label = (
                  <span className={clsx("max-w-[150px] text-[0.875rem]", l.state === "current" ? "font-bold text-ink" : "font-medium text-ink-2")}>
                    {l.title}
                    {!playable && <span className="block text-[0.75rem] font-normal text-muted">Coming soon</span>}
                  </span>
                );
                const left = x <= 0;
                return (
                  <li key={l.id} style={{ transform: `translateX(${x}px)` }} className="relative">
                    {l.state === "current" && (
                      <span className="absolute -top-11 left-1/2 -translate-x-1/2 rounded-lg bg-night px-3 py-1.5 text-[0.8125rem] font-bold text-white" aria-hidden>
                        {path.completed ? "Next" : "Start"}
                      </span>
                    )}
                    {clickable ? (
                      <Link
                        href={href}
                        className={clsx("group flex items-center gap-4", left ? "flex-row-reverse" : "flex-row")}
                        aria-label={`${l.title} — ${l.state === "done" ? "completed, practise again" : "start"}${l.needsPlus ? " (Academy Plus)" : ""}`}
                      >
                        {label}
                        {node}
                      </Link>
                    ) : (
                      <span className={clsx("flex items-center gap-4", left ? "flex-row-reverse" : "flex-row")} aria-label={`${l.title} — locked until you finish the lessons before it`}>
                        {label}
                        {node}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <aside className="xl:sticky xl:top-28 xl:h-fit">
        <div className="card p-6">
          <h1 className="t-h3">{course.title}</h1>
          <ProgressBar value={path.pct} className="mt-4" label="Course progress" />
          <p className="mt-2 text-[0.8125rem] text-muted">
            {path.completed} of {path.total} lessons done
          </p>
          <ul className="mt-6 space-y-4">
            {modules.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3">
                <a href={`#unit-${m.position}`} className="text-[0.9375rem] font-bold hover:text-action">
                  Unit {m.position} · {m.title}
                </a>
                <span className={clsx("tag shrink-0", m.status === "done" ? "tag-success" : m.status === "current" ? "tag-action" : "")}>
                  {m.status === "done" ? "Done" : m.status === "current" ? "In progress" : "Locked"}
                </span>
              </li>
            ))}
          </ul>
          {!path.plus && !openAccess() && (
            <Link href="/plans" className="mt-6 flex items-center gap-2 rounded-2xl bg-[#FFF1D6] p-3 text-[0.875rem] font-medium">
              <Sparkles className="size-4 shrink-0 text-xp-edge" aria-hidden />
              Lessons marked with a star badge need Academy Plus.
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
