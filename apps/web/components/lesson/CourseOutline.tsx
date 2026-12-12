"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import clsx from "clsx";
import {
  BookOpen,
  Check,
  ChevronDown,
  FlaskConical,
  ListTree,
  Lock,
  PanelLeftClose,
  PlayCircle,
  Sparkles,
  Star,
  Target,
  X,
} from "lucide-react";
import { ProgressBar } from "@/components/app/bits";

/* ── Data ─────────────────────────────────────────── */

export type OutlineLessonData = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  minutes: number;
  questionCount: number;
  video: boolean;
  reading: boolean;
  ready: boolean;
  done: boolean;
  plus: boolean;
};

export type OutlineData = {
  courseSlug: string;
  courseTitle: string;
  pathHref: string;
  modules: {
    id: string;
    position: number;
    title: string;
    lessons: OutlineLessonData[];
  }[];
};

/** done: finished · open: can be taken now · locked: finish the lessons before it first · soon: still being made */
type Status = "done" | "open" | "locked" | "soon";
type Step = "study" | "questions";

/**
 * Works out each lesson's state. A learner can open any lesson they have finished, the lesson
 * they are on, and the first lesson they haven't finished yet (skipping ones still being made).
 * The rest stay locked, the same rule as the course path.
 */
function withStatus(data: OutlineData, viewing: string, extraDone: Set<string>) {
  const isDone = (l: OutlineLessonData) => l.done || extraDone.has(l.id);
  const all = data.modules.flatMap((m) => m.lessons);
  const upNext = all.find((l) => !isDone(l) && l.ready && l.id !== viewing) ?? null;
  const frontier = all.find((l) => !isDone(l) && l.ready) ?? null;
  const modules = data.modules.map((m) => {
    const lessons = m.lessons.map((l) => {
      const status: Status = isDone(l)
        ? "done"
        : !l.ready
          ? "soon"
          : l.id === viewing || l.id === frontier?.id
            ? "open"
            : "locked";
      return { ...l, status };
    });
    return {
      ...m,
      lessons,
      doneCount: lessons.filter((l) => l.status === "done").length,
      hasViewing: lessons.some((l) => l.id === viewing),
    };
  });
  const total = all.length;
  const completed = all.filter(isDone).length;
  return {
    modules,
    total,
    completed,
    pct: total ? Math.round((completed / total) * 100) : 0,
    upNextId: upNext?.id ?? null,
  };
}

/* ── Context: lets the lesson screens open the outline and report progress ── */

type Ctx = {
  /** Opens the drawer on small screens, or shows the sidebar again on large ones. */
  open: () => void;
  collapsed: boolean;
  /** Marks a lesson done straight away, so the outline updates without a reload. */
  markDone: (lessonId: string) => void;
  /** While it returns true, leaving through the outline asks first (answers would be lost). */
  setGuard: (fn: (() => boolean) | null) => void;
};

const OutlineCtx = createContext<Ctx | null>(null);
export const useOutline = () => useContext(OutlineCtx);

const KEY = "pb_outline_hidden";
const DESKTOP = "(min-width: 1024px)";

export function LessonFrame({
  outline,
  viewing,
  step,
  children,
}: {
  outline: OutlineData;
  /** The lesson on screen. */
  viewing: string;
  step: Step;
  children: React.ReactNode;
}) {
  const [extraDone, setExtraDone] = useState<Set<string>>(() => new Set());
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const guard = useRef<(() => boolean) | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "1") setCollapsed(true);
    } catch {}
  }, []);

  const setHidden = useCallback((hidden: boolean) => {
    setCollapsed(hidden);
    try {
      localStorage.setItem(KEY, hidden ? "1" : "0");
    } catch {}
  }, []);

  const open = useCallback(() => {
    trigger.current = document.activeElement as HTMLElement | null;
    if (window.matchMedia(DESKTOP).matches) setHidden(false);
    else setDrawer(true);
  }, [setHidden]);

  const markDone = useCallback(
    (id: string) => setExtraDone((s) => (s.has(id) ? s : new Set(s).add(id))),
    [],
  );
  const setGuard = useCallback((fn: (() => boolean) | null) => {
    guard.current = fn;
  }, []);

  const ctx = useMemo(
    () => ({ open, collapsed, markDone, setGuard }),
    [open, collapsed, markDone, setGuard],
  );
  const view = useMemo(
    () => withStatus(outline, viewing, extraDone),
    [outline, viewing, extraDone],
  );

  /** Called before following a link in the outline. Returns false to stay put. */
  const beforeLeave = useCallback((href: string) => {
    if (guard.current?.()) {
      setLeaveTo(href);
      return false;
    }
    setDrawer(false);
    return true;
  }, []);

  const panel = (mode: "sidebar" | "drawer") => (
    <OutlinePanel
      data={outline}
      view={view}
      viewing={viewing}
      step={step}
      mode={mode}
      beforeLeave={beforeLeave}
      onStay={() => setDrawer(false)}
      onClose={() => (mode === "drawer" ? setDrawer(false) : setHidden(true))}
    />
  );

  return (
    <OutlineCtx.Provider value={ctx}>
      <div className="flex min-h-dvh bg-bg">
        <aside
          aria-label="Course outline"
          className={clsx(
            "sticky top-0 h-dvh w-[320px] shrink-0 flex-col border-r border-line-soft bg-white xl:w-[340px]",
            collapsed ? "hidden" : "hidden lg:flex",
          )}
        >
          {panel("sidebar")}
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      {drawer && (
        <Drawer
          onClose={() => {
            setDrawer(false);
            trigger.current?.focus();
          }}
        >
          {panel("drawer")}
        </Drawer>
      )}

      {leaveTo && (
        <LeaveDialog href={leaveTo} onClose={() => setLeaveTo(null)} />
      )}
    </OutlineCtx.Provider>
  );
}

/** The button in a lesson's top bar that opens the outline. Hidden while the sidebar is showing. */
export function OutlineButton({ className }: { className?: string }) {
  const o = useOutline();
  if (!o) return null;
  return (
    <button
      type="button"
      onClick={o.open}
      aria-label="Show course outline"
      title="Course outline"
      className={clsx(
        "grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-section hover:text-ink",
        !o.collapsed && "lg:hidden",
        className,
      )}
    >
      <ListTree className="size-6" aria-hidden />
    </button>
  );
}

/* ── Panel ────────────────────────────────────────── */

type View = ReturnType<typeof withStatus>;

function OutlinePanel({
  data,
  view,
  viewing,
  step,
  mode,
  beforeLeave,
  onStay,
  onClose,
}: {
  data: OutlineData;
  view: View;
  viewing: string;
  step: Step;
  mode: "sidebar" | "drawer";
  beforeLeave: (href: string) => boolean;
  onStay: () => void;
  onClose: () => void;
}) {
  const scroller = useRef<HTMLElement>(null);
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(view.modules.filter((m) => m.hasViewing).map((m) => m.id)),
  );

  // Bring the lesson on screen into view inside the list (never scrolls the page itself).
  useEffect(() => {
    const box = scroller.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !el) return;
    const delta =
      el.getBoundingClientRect().top - box.getBoundingClientRect().top;
    box.scrollTop += delta - box.clientHeight / 3;
  }, []);

  const toggle = (id: string) =>
    setOpenIds((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const base = `/learn/${data.courseSlug}`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Course title: the same height as the lesson's top bar, so their edges line up */}
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line-soft pl-5 pr-3 sm:h-[72px]">
        <div className="min-w-0 flex-1">
          <p className="text-[0.75rem] font-bold text-action">Course outline</p>
          <h2 className="truncate text-[0.9375rem] font-bold text-ink" title={data.courseTitle}>
            {data.courseTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={
            mode === "drawer" ? "Close course outline" : "Hide course outline"
          }
          title={mode === "drawer" ? "Close" : "Hide outline"}
          className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-section hover:text-ink"
        >
          {mode === "drawer" ? (
            <X className="size-6" aria-hidden />
          ) : (
            <PanelLeftClose className="size-5" aria-hidden />
          )}
        </button>
      </div>

      {/* Overall progress */}
      <div className="shrink-0 border-b border-line-soft px-5 py-4">
        <p className="mb-2 flex items-baseline justify-between text-[0.8125rem] text-muted">
          <span>
            {view.completed} of {view.total} lessons done
          </span>
          <span className="font-bold text-ink">{view.pct}%</span>
        </p>
        <ProgressBar
          value={view.pct}
          tone={view.pct === 100 ? "success" : "action"}
          label="Course progress"
        />
      </div>

      {/* Modules and lessons */}
      <nav
        ref={scroller}
        aria-label="Course outline"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3"
      >
        <ol className="space-y-1">
          {view.modules.map((m) => {
            const isOpen = openIds.has(m.id);
            const listId = `outline-${mode}-${m.id}`;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  onClick={() => toggle(m.id)}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-section",
                    m.hasViewing && !isOpen && "bg-section",
                  )}
                >
                  <ChevronDown
                    className={clsx(
                      "size-4 shrink-0 text-muted transition-transform motion-reduce:transition-none",
                      !isOpen && "-rotate-90",
                    )}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={clsx(
                        "block text-[0.75rem] font-bold",
                        m.hasViewing ? "text-action" : "text-muted",
                      )}
                    >
                      Module {m.position}
                    </span>
                    <span className="block text-[0.9375rem] font-bold leading-snug text-ink">
                      {m.title}
                    </span>
                  </span>
                  <ModuleRing done={m.doneCount} total={m.lessons.length} />
                </button>

                {isOpen && (
                  <ol id={listId} className="mb-2 mt-1 space-y-0.5 pl-2">
                    {m.lessons.map((l) => (
                      <LessonRow
                        key={l.id}
                        lesson={l}
                        href={`${base}/${l.slug}`}
                        viewing={l.id === viewing}
                        upNext={l.id === view.upNextId}
                        step={step}
                        beforeLeave={beforeLeave}
                        onStay={onStay}
                      />
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Key + way back */}
      <div className="border-t border-line-soft px-5 py-3">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.75rem] text-muted">
          <li className="flex items-center gap-1.5">
            <StatusDot status="done" small /> Done
          </li>
          <li className="flex items-center gap-1.5">
            <StatusDot status="open" active small /> In progress
          </li>
          <li className="flex items-center gap-1.5">
            <StatusDot status="open" small /> Not started
          </li>
        </ul>
        <Link
          href={data.pathHref}
          onClick={(e) => {
            if (!beforeLeave(data.pathHref)) e.preventDefault();
          }}
          className="mt-2 -ml-2 inline-flex min-h-11 items-center rounded-lg px-2 text-[0.875rem] font-bold text-action hover:bg-action-soft"
        >
          Back to course path
        </Link>
      </div>
    </div>
  );
}

const KIND = {
  quiz: { icon: Target, label: "Quiz" },
  lab: { icon: FlaskConical, label: "Lab" },
  video: { icon: PlayCircle, label: "Video" },
  reading: { icon: BookOpen, label: "Reading" },
  lesson: { icon: Star, label: "Lesson" },
};

function kindOf(l: OutlineLessonData) {
  if (l.kind === "quiz") return KIND.quiz;
  if (l.kind === "lab") return KIND.lab;
  if (l.video) return KIND.video;
  if (l.reading) return KIND.reading;
  return KIND.lesson;
}

const STATUS_TEXT: Record<Status, string> = {
  done: "Completed",
  open: "Not started",
  locked: "Locked. Finish the lessons before it first",
  soon: "Coming soon",
};

function LessonRow({
  lesson: l,
  href,
  viewing,
  upNext,
  step,
  beforeLeave,
  onStay,
}: {
  lesson: OutlineLessonData & { status: Status };
  href: string;
  viewing: boolean;
  upNext: boolean;
  step: Step;
  beforeLeave: (href: string) => boolean;
  onStay: () => void;
}) {
  const kind = kindOf(l);
  const KindIcon = kind.icon;
  const clickable = l.status === "done" || l.status === "open";
  const muted = l.status === "locked" || l.status === "soon";
  const meta =
    l.kind === "quiz" && l.questionCount
      ? `${l.questionCount} question${l.questionCount === 1 ? "" : "s"}`
      : `${l.minutes} min`;
  const statusText = viewing && l.status !== "done" ? "In progress" : STATUS_TEXT[l.status];

  const body = (
    <>
      {viewing && (
        <span
          className="absolute inset-y-2 left-0 w-1 rounded-full bg-action"
          aria-hidden
        />
      )}
      <StatusDot status={l.status} active={viewing} />
      <span className="min-w-0 flex-1">
        <span
          className={clsx(
            "block text-[0.9375rem] leading-snug",
            viewing
              ? "font-bold text-ink"
              : muted
                ? "font-medium text-muted"
                : "font-medium text-ink-2",
          )}
        >
          {l.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[0.75rem] text-muted">
          <KindIcon className="size-3.5 shrink-0" aria-hidden />
          {kind.label} · {meta}
          {l.status === "soon" && <> · Coming soon</>}
        </span>
      </span>
      {upNext && !viewing && l.status === "open" && (
        <span className="tag tag-action shrink-0 !text-[0.6875rem]">Up next</span>
      )}
      {l.plus && l.status !== "done" && (
        <Sparkles className="mt-0.5 size-4 shrink-0 text-xp-edge" aria-label="Academy Plus" />
      )}
      <span className="sr-only">, {statusText}</span>
    </>
  );

  const rowClass = clsx(
    "relative flex items-start gap-3 rounded-xl py-2.5 pl-3 pr-2.5",
    viewing && "bg-action-soft",
  );

  // Sub-steps of the lesson on screen: watch / read, then its questions.
  const steps =
    viewing && (l.video || l.reading) && l.questionCount > 0
      ? [
          {
            key: "study" as const,
            label: l.video && l.reading ? "Watch & read" : l.video ? "Watch" : "Read",
            href,
            done: l.status === "done" || step === "questions",
          },
          {
            key: "questions" as const,
            label: l.kind === "quiz" ? "Quiz" : "Practice questions",
            href: `${href}?step=questions`,
            done: l.status === "done",
          },
        ]
      : null;

  return (
    <li>
      {clickable ? (
        <Link
          href={href}
          aria-current={viewing ? "page" : undefined}
          onClick={(e) => {
            // Already here: just close the drawer.
            if (viewing && (!steps || step === "study")) {
              e.preventDefault();
              onStay();
              return;
            }
            if (!beforeLeave(href)) e.preventDefault();
          }}
          className={clsx(rowClass, !viewing && "transition-colors hover:bg-section")}
        >
          {body}
        </Link>
      ) : (
        <span
          aria-current={viewing ? "page" : undefined}
          aria-disabled="true"
          className={clsx(rowClass, "cursor-not-allowed")}
          title={l.status === "soon" ? "Coming soon" : "Finish the lessons before this one to open it"}
        >
          {body}
        </span>
      )}

      {steps && (
        <ol className="mb-1 ml-[1.375rem] mt-0.5 space-y-0.5 border-l-2 border-action-tint pl-4">
          {steps.map((s) => {
            const active = s.key === step;
            return (
              <li key={s.key}>
                <Link
                  href={s.href}
                  aria-current={active ? "step" : undefined}
                  onClick={(e) => {
                    if (active) {
                      e.preventDefault();
                      onStay();
                      return;
                    }
                    if (!beforeLeave(s.href)) e.preventDefault();
                  }}
                  className={clsx(
                    "flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-[0.875rem]",
                    active
                      ? "font-bold text-action"
                      : "font-medium text-muted hover:bg-section hover:text-ink",
                  )}
                >
                  <span
                    className={clsx(
                      "size-2.5 shrink-0 rounded-full",
                      s.done
                        ? "bg-success"
                        : active
                          ? "bg-action"
                          : "border-2 border-subtle",
                    )}
                    aria-hidden
                  />
                  {s.label}
                  <span className="sr-only">
                    , {s.done ? "completed" : active ? "you are here" : "not started"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </li>
  );
}

/** Filled when done, half-filled while in progress, empty when not started. */
function StatusDot({
  status,
  active,
  small,
}: {
  status: Status;
  active?: boolean;
  small?: boolean;
}) {
  const size = small ? "size-3.5" : "mt-px size-[22px]";
  if (status === "done")
    return (
      <span
        className={clsx("grid shrink-0 place-items-center rounded-full bg-success text-white", size)}
        aria-hidden
      >
        {!small && <Check className="size-3.5" strokeWidth={3.5} />}
      </span>
    );
  if (active)
    return (
      <span
        className={clsx("shrink-0 rounded-full border-2 border-action", size)}
        style={{
          background:
            "conic-gradient(var(--color-action) 0 50%, var(--color-surface) 0)",
        }}
        aria-hidden
      />
    );
  if (status === "locked")
    return (
      <span
        className={clsx("grid shrink-0 place-items-center rounded-full border-2 border-line bg-section text-subtle", size)}
        aria-hidden
      >
        {!small && <Lock className="size-3" strokeWidth={2.5} />}
      </span>
    );
  return (
    <span
      className={clsx(
        "shrink-0 rounded-full border-2 bg-white",
        status === "soon" ? "border-dashed border-line" : "border-subtle",
        size,
      )}
      aria-hidden
    />
  );
}

/** Module progress: a ring that fills as its lessons are done, a check when all are. */
function ModuleRing({ done, total }: { done: number; total: number }) {
  const label = `${done} of ${total} done`;
  if (total > 0 && done >= total)
    return (
      <span
        className="grid size-7 shrink-0 place-items-center rounded-full bg-success text-white"
        role="img"
        aria-label={label}
      >
        <Check className="size-4" strokeWidth={3.5} aria-hidden />
      </span>
    );
  const r = 11;
  const c = 2 * Math.PI * r;
  const frac = total ? done / total : 0;
  return (
    <span className="flex shrink-0 items-center gap-2" role="img" aria-label={label}>
      <span className="text-[0.75rem] font-bold tabular-nums text-muted" aria-hidden>
        {done}/{total}
      </span>
      <svg viewBox="0 0 28 28" className="size-7 -rotate-90" aria-hidden>
        <circle cx="14" cy="14" r={r} fill="none" strokeWidth="3.5" className="stroke-line-soft" />
        {frac > 0 && (
          <circle
            cx="14"
            cy="14"
            r={r}
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={`${c * frac} ${c}`}
            className="stroke-action"
          />
        )}
      </svg>
    </span>
  );
}

/* ── Drawer (small screens) and leave confirmation ── */

function Drawer({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Course outline"
      className="outline-drawer m-0 h-dvh max-h-none w-[min(88vw,380px)] max-w-none bg-white p-0 text-ink shadow-e3 backdrop:bg-night/45"
    >
      {children}
    </dialog>
  );
}

function LeaveDialog({ href, onClose }: { href: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="leave-title"
      className="m-auto mb-0 w-full max-w-none rounded-t-[28px] bg-white p-0 text-ink backdrop:bg-night/45 sm:mb-auto sm:max-w-[520px] sm:rounded-[28px]"
    >
      <div className="px-6 pb-7 pt-3 sm:px-7 sm:pt-7">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden />
        <h2 id="leave-title" className="t-title mb-4 text-center !text-xl">
          Leave this lesson?
        </h2>
        <p className="text-muted">
          You’re in the middle of this lesson. If you leave now, your answers in it won’t be saved.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" className="btn btn-primary btn-block" onClick={onClose} autoFocus>
            Keep learning
          </button>
          <Link href={href} className="btn btn-ghost btn-block" onClick={onClose}>
            Leave lesson
          </Link>
        </div>
      </div>
    </dialog>
  );
}
