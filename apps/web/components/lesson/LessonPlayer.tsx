"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Clock,
  Flame,
  GripVertical,
  Lightbulb,
  MoreHorizontal,
  Star,
  Target,
  X,
  Zap,
} from "lucide-react";
import type { PublicQuestion } from "@/lib/learning";
import {
  checkAnswer,
  completeLesson,
  reportProblem,
  type CheckResult,
  type LessonSummary,
} from "@/app/actions/lesson";
import { TapScreen } from "./TapScreen";
import { OutlineButton, useOutline } from "./CourseOutline";

type Mode = "lesson" | "try";

type Props = {
  mode: Mode;
  lessonId: string;
  lessonTitle: string;
  courseTitle: string;
  questions: PublicQuestion[];
  exitHref: string;
  nextHref: string;
  startXp?: number;
  topics?: {
    current: string;
    options: { id: string; label: string; href: string }[];
  };
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function LessonPlayer(props: Props) {
  const { mode, questions, exitHref } = props;
  const router = useRouter();
  const [queue, setQueue] = useState<number[]>(() =>
    questions.map((_, i) => i),
  );
  const [pos, setPos] = useState(0);
  const [retried, setRetried] = useState<Set<number>>(new Set());
  const q = questions[queue[pos]!]!;
  const [choice, setChoice] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>(() =>
    q.options.map((_, i) => i),
  );
  const [tap, setTap] = useState<[number, number] | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [hint, setHint] = useState(false);
  const [theory, setTheory] = useState(false);
  const [why, setWhy] = useState(false);
  const [leave, setLeave] = useState(false);
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState(false);
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [xp, setXp] = useState(props.startXp ?? 0);
  const startedAt = useRef(Date.now());
  const correctCount = useRef(0);
  /** First-try result per question, so a guest's score can be shown without saving anything. */
  const firstTry = useRef<Record<string, boolean>>({});
  const outline = useOutline();
  // Leaving through the course outline mid-lesson asks first, like the close button does.
  const inProgress = useRef(false);
  inProgress.current =
    !summary && (pos > 0 || result !== null || choice !== null || tap !== null);
  useEffect(() => {
    outline?.setGuard(() => inProgress.current);
    return () => outline?.setGuard(null);
  }, [outline]);

  // Reset per-question state when the question changes
  useEffect(() => {
    setChoice(null);
    setOrder(q.options.map((_, i) => i));
    setTap(null);
    setResult(null);
    setHint(false);
    setTheory(false);
    setWhy(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);

  const progress = summary ? 100 : Math.round((pos / queue.length) * 100);
  const canCheck =
    q.type === "concept" ||
    (q.type === "choose"
      ? choice !== null
      : q.type === "tap"
        ? tap !== null
        : true);

  function check() {
    setError(null);
    if (q.type === "concept") return advance();
    const response =
      q.type === "choose" ? choice! : q.type === "tap" ? tap! : order;
    start(async () => {
      try {
        const r = await checkAnswer(q.id, response);
        setResult(r);
        if (!(q.id in firstTry.current)) firstTry.current[q.id] = r.correct;
        if (r.correct) {
          correctCount.current += 1;
          setXp((x) => x + 10);
        } else if (!retried.has(queue[pos]!) && mode === "lesson") {
          setRetried((s) => new Set(s).add(queue[pos]!));
          setQueue((qq) => [...qq, qq[pos]!]);
        }
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Something went wrong. Check your connection and try again.",
        );
      }
    });
  }

  function advance() {
    setWhy(false);
    if (mode === "try") {
      router.push(`/try/result?correct=${result?.correct ? 1 : 0}`);
      return;
    }
    if (pos + 1 < queue.length) {
      setPos(pos + 1);
      return;
    }
    start(async () => {
      try {
        const sum = await completeLesson(
          props.lessonId,
          Math.round((Date.now() - startedAt.current) / 1000),
          firstTry.current,
        );
        setSummary(sum);
        outline?.markDone(props.lessonId);
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "We couldn’t save your progress. Try again.",
        );
      }
    });
  }

  const slotText =
    q.type === "choose" && choice !== null ? q.options[choice] : null;
  const correctIdx =
    result && typeof result.answer === "number" ? result.answer : null;

  if (summary) return <Complete summary={summary} {...props} xp={xp} />;

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-line-soft bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-3 sm:h-[72px] sm:gap-4 sm:px-10">
          <button
            type="button"
            onClick={() =>
              mode === "try" ? router.push(exitHref) : setLeave(true)
            }
            aria-label="Close lesson"
            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-section hover:text-ink"
          >
            <X className="size-6" />
          </button>
          {mode === "lesson" && <OutlineButton className="-ml-2 sm:-ml-3" />}
          <div
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-line-soft"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Lesson progress"
          >
            <div
              className="h-full rounded-full bg-action transition-[width] duration-500"
              style={{ width: `${Math.max(progress, 4)}%` }}
            />
          </div>
          {mode === "lesson" ? (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[0.9375rem] font-bold"
              aria-label={`${xp} XP`}
            >
              <Zap className="size-[18px] fill-xp text-xp" aria-hidden /> {xp}
            </span>
          ) : (
            <span className="text-[0.8125rem] text-muted">1 of 1</span>
          )}
          {mode === "lesson" && (
            <div className="relative">
              <button
                type="button"
                aria-label="More"
                aria-expanded={menu}
                onClick={() => setMenu((m) => !m)}
                className="grid size-11 place-items-center rounded-xl text-muted hover:bg-section hover:text-ink"
              >
                <MoreHorizontal className="size-6" />
              </button>
              {menu && (
                <div
                  className="card-md absolute right-0 top-12 z-30 w-56 p-1.5 shadow-e3"
                  role="menu"
                >
                  <button
                    role="menuitem"
                    className="w-full rounded-lg px-3 py-2.5 text-left font-medium hover:bg-section"
                    onClick={() => {
                      setMenu(false);
                      setReport(true);
                    }}
                  >
                    Report a problem
                  </button>
                  <button
                    role="menuitem"
                    className="w-full rounded-lg px-3 py-2.5 text-left font-medium hover:bg-section"
                    onClick={() => router.push(exitHref)}
                  >
                    Back to path
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Question */}
      <main id="main" className="flex-1">
        <div className="mx-auto w-full max-w-[680px] px-5 pb-10 pt-6 sm:pt-10">
          {props.topics ? (
            <TopicRow topics={props.topics} />
          ) : (
            q.overline && (
              <p className="t-overline !text-[#8c66ff]">{q.overline}</p>
            )
          )}
          <h1
            className={clsx(
              "mt-2 font-bold tracking-[-0.02em]",
              q.type === "concept"
                ? "text-[1.75rem] leading-tight"
                : "text-[1.375rem] leading-snug sm:text-2xl",
            )}
          >
            {renderPrompt(q.prompt)}
          </h1>
          {q.body && q.type !== "concept" && (
            <p className="mt-2 text-[0.9375rem] text-muted">{q.body}</p>
          )}

          {q.type === "concept" && (
            <div className="mt-5 space-y-5">
              {q.mock && <MockCard mock={q.mock} />}
              <p className="text-[1.0625rem] leading-relaxed text-ink-2">
                {q.body}
              </p>
              {q.theory && (
                <p className="flex gap-3 rounded-2xl bg-[#FFF1D6] p-4 text-[0.9375rem] text-ink-2">
                  <Lightbulb
                    className="mt-0.5 size-5 shrink-0 text-xp-edge"
                    aria-hidden
                  />{" "}
                  {q.theory}
                </p>
              )}
            </div>
          )}

          {q.mock && q.type !== "concept" && (
            <MockCard mock={q.mock} slot={slotText} className="mt-5" />
          )}

          {q.theory && q.type !== "concept" && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setTheory((t) => !t)}
                aria-expanded={theory}
                className="inline-flex items-center gap-1.5 text-[0.9375rem] font-bold text-action"
              >
                <BookOpen className="size-4" aria-hidden />{" "}
                {theory ? "Hide theory" : "View theory"}
              </button>
              {theory && (
                <p className="mt-2 rounded-xl bg-action-soft p-3 text-[0.9375rem] text-ink-2">
                  {q.theory}
                </p>
              )}
            </div>
          )}

          {q.type === "choose" && (
            <div
              role="radiogroup"
              aria-label="Answers"
              className="mt-5 space-y-3"
            >
              {q.options.map((opt, i) => {
                const picked = choice === i;
                const isRight = result && correctIdx === i;
                const isWrong = result && picked && !result.correct;
                const dim = result && !isRight && !isWrong;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    disabled={!!result}
                    onClick={() => setChoice(i)}
                    className={clsx(
                      "flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 bg-white px-3.5 py-2.5 text-left text-[1.0625rem] font-medium transition-[transform,box-shadow] active:translate-y-0.5",
                      isRight
                        ? "border-success bg-success-soft shadow-[0_3px_0_0_#21b57c]"
                        : isWrong
                          ? "border-danger bg-danger-soft shadow-[0_3px_0_0_#e5484d]"
                          : picked
                            ? "border-action bg-action-soft shadow-[0_3px_0_0_#6b3fe0]"
                            : "border-line shadow-[0_3px_0_0_#e2d9c8] hover:border-[#d9cfbd]",
                      dim && "opacity-60",
                    )}
                  >
                    <span
                      className={clsx(
                        "grid size-8 shrink-0 place-items-center rounded-lg text-[0.875rem] font-bold",
                        isRight
                          ? "bg-success text-white"
                          : isWrong
                            ? "bg-danger text-white"
                            : picked
                              ? "bg-action text-white"
                              : "bg-section text-ink",
                      )}
                    >
                      {LETTERS[i]}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {isRight && (
                      <Check
                        className="size-5 text-success"
                        aria-label="Correct answer"
                      />
                    )}
                    {isWrong && (
                      <X
                        className="size-5 text-danger"
                        aria-label="Your answer"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {q.type === "tap" && q.image && (
            <TapScreen
              key={`${queue[pos]}-${pos}`}
              image={q.image}
              peekSeconds={q.peekSeconds}
              tap={tap}
              onTap={setTap}
              locked={!!result}
              answer={
                result
                  ? Array.isArray(result.answer)
                    ? result.answer
                    : null
                  : undefined
              }
            />
          )}

          {q.type === "order" && (
            <OrderList
              options={q.options}
              order={order}
              setOrder={setOrder}
              locked={!!result}
              result={result}
            />
          )}

          {hint && q.hint && !result && (
            <p
              className="mt-5 flex gap-3 rounded-2xl bg-[#FFF1D6] p-4 text-[0.9375rem]"
              role="note"
            >
              <Lightbulb
                className="mt-0.5 size-5 shrink-0 text-xp-edge"
                aria-hidden
              />{" "}
              {q.hint}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-danger-soft px-4 py-3 text-[0.9375rem] font-medium text-danger-edge"
            >
              {error}
            </p>
          )}
        </div>
      </main>

      {/* Bottom bar / feedback */}
      {result ? (
        <div
          role="status"
          aria-live="polite"
          className={clsx(
            "sticky bottom-0 border-t",
            result.correct
              ? "border-success/20 bg-success-soft"
              : "border-danger/20 bg-danger-soft",
          )}
        >
          <div className="mx-auto max-w-[680px] px-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <p
                className={clsx(
                  "flex items-center gap-2.5 text-xl font-bold",
                  result.correct ? "text-success-edge" : "text-danger",
                )}
              >
                <span
                  className={clsx(
                    "grid size-8 place-items-center rounded-full text-white",
                    result.correct ? "bg-success" : "bg-danger",
                  )}
                >
                  {result.correct ? (
                    <Check className="size-5" strokeWidth={3} />
                  ) : (
                    <X className="size-5" strokeWidth={3} />
                  )}
                </span>
                {result.correct
                  ? q.type === "tap" && result.answer === null
                    ? "Hard to choose? That’s the point."
                    : "Nice — that’s right!"
                  : "Not quite"}
              </p>
              {result.correct && mode === "lesson" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[0.875rem] font-bold">
                  <Zap className="size-4 fill-xp text-xp" aria-hidden /> +10 XP
                </span>
              )}
            </div>
            <p className="mt-2 text-[0.9375rem] text-ink">
              {result.correct
                ? result.explanation
                : q.type === "choose" && correctIdx !== null
                  ? `The answer is ${LETTERS[correctIdx]}, “${q.options[correctIdx]}”.${mode === "lesson" ? " You’ll get another try at the end of the lesson." : ""}`
                  : `${result.explanation ?? ""}${mode === "lesson" ? " You’ll get another try at the end of the lesson." : ""}`}
            </p>
            <div className="mt-4 flex gap-3">
              {!result.correct && (result.why || result.explanation) && (
                <button
                  type="button"
                  className="btn btn-secondary px-5"
                  onClick={() => setWhy(true)}
                >
                  Why?
                </button>
              )}
              <button
                type="button"
                className={clsx(
                  "btn flex-1",
                  result.correct ? "btn-success" : "btn-danger",
                )}
                onClick={advance}
                disabled={pending}
                autoFocus
              >
                {pending ? "Saving…" : "Continue"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="sticky bottom-0 border-t border-line-soft bg-white">
          <div className="mx-auto flex max-w-[680px] gap-3 px-5 py-4">
            {q.hint && q.type !== "concept" && (
              <button
                type="button"
                className="btn btn-secondary px-5"
                onClick={() => setHint(true)}
                disabled={hint}
              >
                <Lightbulb className="size-5 text-xp" aria-hidden /> Hint
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={check}
              disabled={!canCheck || pending}
            >
              {pending
                ? "Checking…"
                : q.type === "concept"
                  ? "Continue"
                  : "Check"}
            </button>
          </div>
        </div>
      )}

      {why && result && (
        <Modal
          onClose={() => setWhy(false)}
          title={
            q.type === "choose" && correctIdx !== null
              ? `Why “${q.options[correctIdx]}” is clearer`
              : "Why"
          }
        >
          {result.why ? (
            <ul className="space-y-3">
              {result.why.map((w) => (
                <li
                  key={w.option}
                  className={clsx(
                    "flex items-start gap-3 rounded-2xl p-4",
                    w.correct ? "bg-success-soft" : "bg-bg",
                  )}
                >
                  {w.correct ? (
                    <Check className="mt-0.5 size-5 text-success" aria-hidden />
                  ) : (
                    <X className="mt-0.5 size-5 text-danger" aria-hidden />
                  )}
                  <span>
                    <span className="block font-bold">{w.option}</span>
                    <span className="block text-[0.875rem] text-muted">
                      {w.note}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {result.explanation && (
            <p className="mt-4 text-[0.9375rem]">{result.explanation}</p>
          )}
          {q.theory && (
            <p className="mt-3 text-[0.9375rem] text-muted">{q.theory}</p>
          )}
          <button
            type="button"
            className="btn btn-primary btn-block mt-6"
            onClick={() => setWhy(false)}
          >
            Got it
          </button>
        </Modal>
      )}

      {leave && (
        <Modal onClose={() => setLeave(false)} title="Leave this lesson?">
          <p className="text-muted">
            You’re doing well. If you leave now, your answers in this lesson
            won’t be saved.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => setLeave(false)}
              autoFocus
            >
              Keep learning
            </button>
            <Link href={exitHref} className="btn btn-ghost btn-block">
              Leave lesson
            </Link>
          </div>
        </Modal>
      )}

      {report && (
        <ReportDialog questionId={q.id} onClose={() => setReport(false)} />
      )}
    </div>
  );
}

function TopicRow({ topics }: { topics: NonNullable<Props["topics"]> }) {
  const [open, setOpen] = useState(false);
  const current = topics.options.find((o) => o.id === topics.current);
  return (
    <div className="relative mb-5 flex items-center justify-between gap-3">
      <p className="flex items-center gap-2 text-[0.8125rem] text-muted">
        <span className="tag tag-action !font-bold">{current?.label}</span> 1
        min · no sign-up
      </p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="py-2.5 text-[0.875rem] font-bold text-action"
      >
        Change topic
      </button>
      {open && (
        <div className="card-md absolute right-0 top-11 z-30 w-48 p-1.5 shadow-e3">
          {topics.options.map((o) => (
            <Link
              key={o.id}
              href={o.href}
              className={clsx(
                "block rounded-lg px-3 py-2.5 font-medium hover:bg-section",
                o.id === topics.current && "text-action",
              )}
            >
              {o.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function renderPrompt(p: string) {
  // *word* → emphasis
  const parts = p.split(/(\*[^*]+\*)/g);
  return parts.map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      part
    ),
  );
}

function MockCard({
  mock,
  slot,
  className,
}: {
  mock: NonNullable<PublicQuestion["mock"]>;
  slot?: string | null;
  className?: string;
}) {
  return (
    <div className={clsx("card p-4 sm:p-5", className)}>
      <p className="font-bold">{mock.title}</p>
      <dl className="mt-2 space-y-1.5 text-[0.9375rem]">
        {mock.rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-4">
            <dt className="text-muted">{r.label}</dt>
            <dd className="font-bold">{r.value}</dd>
          </div>
        ))}
      </dl>
      {mock.slot && (
        <div
          className={clsx(
            "mt-3 grid h-11 place-items-center rounded-xl text-[0.9375rem] font-bold",
            slot
              ? "bg-action text-white shadow-[0_3px_0_0_#4c25b5]"
              : "border-2 border-dashed border-[#8c66ff] bg-action-soft text-action",
          )}
          aria-label={
            slot ? `Button preview: ${slot}` : "Empty button — choose a label"
          }
        >
          {slot ?? "?"}
        </div>
      )}
    </div>
  );
}

function OrderList({
  options,
  order,
  setOrder,
  locked,
  result,
}: {
  options: string[];
  order: number[];
  setOrder: (o: number[]) => void;
  locked: boolean;
  result: CheckResult | null;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  const answer = Array.isArray(result?.answer) ? result!.answer : null;
  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const o = [...order];
    const [x] = o.splice(from, 1);
    o.splice(to, 0, x!);
    setOrder(o);
  };
  return (
    <ol className="mt-5 space-y-2.5" aria-label="Reorder the items">
      {order.map((optIdx, i) => {
        const right = answer ? answer[i] === optIdx : null;
        return (
          <li
            key={optIdx}
            draggable={!locked}
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (drag !== null) move(drag, i);
              setDrag(null);
            }}
            className={clsx(
              "flex min-h-14 items-center gap-3 rounded-2xl border-2 bg-white px-3 py-2",
              right === true
                ? "border-success bg-success-soft"
                : right === false
                  ? "border-danger bg-danger-soft"
                  : "border-line shadow-[0_3px_0_0_#e2d9c8]",
              drag === i && "opacity-50",
            )}
          >
            {!locked && (
              <GripVertical
                className="size-5 shrink-0 cursor-grab text-muted"
                aria-hidden
              />
            )}
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-section text-[0.8125rem] font-bold text-action">
              {i + 1}
            </span>
            <span className="flex-1 font-medium">{options[optIdx]}</span>
            {!locked && (
              <span className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0}
                  aria-label={`Move “${options[optIdx]}” up`}
                  className="grid size-9 place-items-center rounded-lg border border-line bg-white disabled:opacity-30"
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === order.length - 1}
                  aria-label={`Move “${options[optIdx]}” down`}
                  className="grid size-9 place-items-center rounded-lg border border-line bg-white disabled:opacity-30"
                >
                  <ArrowDown className="size-4" />
                </button>
              </span>
            )}
            {right === true && (
              <Check className="size-5 text-success" aria-hidden />
            )}
            {right === false && answer && (
              <span className="text-[0.8125rem] text-danger-edge">
                → {options[answer[i]!]}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // No close() in cleanup: React's dev double-invoke would fire onClose and unmount the dialog.
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-auto mb-0 w-full max-w-none rounded-t-[28px] bg-white p-0 text-ink backdrop:bg-night/45 sm:mb-auto sm:max-w-[520px] sm:rounded-[28px]"
    >
      <div className="px-6 pb-7 pt-3 sm:px-7 sm:pt-7">
        <div
          className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line sm:hidden"
          aria-hidden
        />
        <h2 className="t-title mb-4 text-center !text-xl">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

function ReportDialog({
  questionId,
  onClose,
}: {
  questionId: string;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("The answer is wrong");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  const reasons = [
    "The answer is wrong",
    "The question is unclear",
    "Something on screen is broken",
    "It’s offensive or unsafe",
  ];
  return (
    <Modal title="Report a problem" onClose={onClose}>
      {sent ? (
        <>
          <p className="text-center text-muted">
            Thanks — our content team will take a look.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-block mt-6"
            onClick={onClose}
          >
            Back to the lesson
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              await reportProblem(questionId, reason, note);
              setSent(true);
            });
          }}
        >
          <fieldset className="space-y-2">
            <legend className="field-label">What’s wrong?</legend>
            {reasons.map((r) => (
              <label
                key={r}
                className="flex items-center gap-3 rounded-xl px-1 py-1.5"
              >
                <input
                  type="radio"
                  name="reason"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="size-5 accent-[#6b3fe0]"
                />
                {r}
              </label>
            ))}
          </fieldset>
          <label className="field-label mt-4" htmlFor="report-note">
            Tell us more (optional)
          </label>
          <textarea
            id="report-note"
            className="input"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button className="btn btn-primary btn-block mt-5" disabled={pending}>
            {pending ? "Sending…" : "Send report"}
          </button>
        </form>
      )}
    </Modal>
  );
}

function Complete({
  summary,
  lessonTitle,
  courseTitle,
  nextHref,
  exitHref,
  xp,
}: Props & { summary: LessonSummary; xp: number }) {
  const confetti = useMemo(
    () => [
      ["#21b57c", "left-[46%] top-[2%] size-5"],
      ["#8c66ff", "left-[54%] top-[8%] size-3.5"],
      ["#ffb627", "left-[60%] top-[6%] size-3"],
      ["#3aa0ff", "left-[40%] top-[10%] size-4"],
      ["#ff6b4a", "left-[34%] top-[16%] size-3.5"],
      ["#ffb627", "left-[37%] top-[30%] size-5"],
      ["#e5484d", "left-[62%] top-[20%] size-3"],
      ["#3aa0ff", "left-[66%] top-[34%] size-3"],
    ],
    [],
  );
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="border-b border-line-soft bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-3 sm:h-[72px] sm:px-10">
          <Link
            href={exitHref}
            aria-label="Close"
            className="grid size-11 place-items-center rounded-xl text-muted hover:bg-section"
          >
            <X className="size-6" />
          </Link>
          <OutlineButton className="-ml-3" />
          <div className="h-2.5 flex-1 rounded-full bg-action" aria-hidden />
          <span className="inline-flex items-center gap-1 text-[0.9375rem] font-bold">
            <Zap className="size-[18px] fill-xp text-xp" aria-hidden /> {xp}
          </span>
        </div>
      </header>
      <main id="main" className="relative flex-1">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64"
          aria-hidden
        >
          {confetti.map(([c, cls], i) => (
            <span
              key={i}
              className={`pebble ${cls}`}
              style={{
                ["--pb" as string]: c,
                ["--pb-light" as string]: c,
                ["--pb-dark" as string]: c,
              }}
            />
          ))}
        </div>
        <div className="relative mx-auto max-w-[680px] px-5 pb-10 pt-12 text-center">
          <span className="mx-auto grid size-24 place-items-center rounded-full bg-xp text-white shadow-[0_6px_0_0_#e08f00]">
            <Star className="size-11 fill-white" aria-hidden />
          </span>
          <h1 className="t-h2 mt-6">Lesson complete!</h1>
          <p className="mt-2 text-muted">
            {lessonTitle} · {courseTitle}
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              {
                icon: <Zap className="size-5 fill-xp text-xp" />,
                v: `+${summary.xp} XP`,
                l: "Earned",
              },
              {
                icon: <Target className="size-5 text-success" />,
                v: summary.total
                  ? `${summary.correct} / ${summary.total}`
                  : "—",
                l: "Correct",
              },
              {
                icon: <Clock className="size-5 text-action" />,
                v: `${summary.minutes} min`,
                l: "Time",
              },
            ].map((s) => (
              <div key={s.l} className="card-md py-4">
                <span className="inline-block" aria-hidden>
                  {s.icon}
                </span>
                <p className="mt-1 text-lg font-bold">{s.v}</p>
                <p className="text-[0.8125rem] text-muted">{s.l}</p>
              </div>
            ))}
          </div>
          {summary.streak > 0 && (
            <div className="card-md mt-3 flex items-center gap-3 p-4 text-left">
              <Flame className="size-6 fill-streak text-streak" aria-hidden />
              <p className="font-bold">
                {summary.streak}-day streak
                {summary.streak > 1
                  ? " — keep it going!"
                  : " — you’ve started!"}
              </p>
            </div>
          )}
        </div>
      </main>
      <div className="sticky bottom-0 border-t border-line-soft bg-white">
        <div className="mx-auto max-w-[680px] px-5 py-4">
          <Link href={nextHref} className="btn btn-primary btn-block">
            Continue
          </Link>
          {summary.missed.length > 0 && (
            <p className="mt-3 text-center text-[0.875rem] text-muted">
              To review: {summary.missed.slice(0, 2).join(" · ")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
