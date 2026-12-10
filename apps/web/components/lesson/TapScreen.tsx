"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Eye } from "lucide-react";

type Props = {
  image: string;
  /** Show the screen this long, then blur it before the learner taps. 0 or null: no timer. */
  peekSeconds: number | null;
  tap: [number, number] | null;
  onTap: (point: [number, number]) => void;
  /** After checking: the correct area [x, y, w, h] in %, or null when any tap was fine. */
  answer?: number[] | null;
  locked: boolean;
};

/** A screen picture the learner taps to show where they would press. */
export function TapScreen({
  image,
  peekSeconds,
  tap,
  onTap,
  answer,
  locked,
}: Props) {
  const peek = Math.max(0, peekSeconds ?? 0);
  const [phase, setPhase] = useState<"peek" | "tap">(peek ? "peek" : "tap");
  const [left, setLeft] = useState(peek);
  const ref = useRef<HTMLSpanElement>(null);
  const answerRef = useRef<HTMLSpanElement>(null);

  // After checking, bring the correct area into view above the feedback panel.
  useEffect(() => {
    if (locked && answerRef.current) answerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [locked]);

  useEffect(() => {
    if (!peek) return;
    const started = Date.now();
    const id = setInterval(() => {
      const remaining = Math.max(0, peek - (Date.now() - started) / 1000);
      setLeft(remaining);
      if (remaining <= 0) {
        setPhase("tap");
        clearInterval(id);
      }
    }, 100);
    return () => clearInterval(id);
  }, [peek]);

  const hidden = phase === "tap" && peek > 0 && !locked;
  const canTap = phase === "tap" && !locked;

  function place(e: React.MouseEvent<HTMLButtonElement>) {
    if (!canTap) return;
    const box = ref.current!.getBoundingClientRect();
    // Keyboard activation has no pointer position: use the middle.
    const x = e.detail === 0 ? 50 : ((e.clientX - box.left) / box.width) * 100;
    const y = e.detail === 0 ? 50 : ((e.clientY - box.top) / box.height) * 100;
    onTap([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  }

  return (
    <div className="mt-5">
      <p
        className="mb-3 flex items-center gap-2 text-[0.9375rem] font-bold text-muted"
        aria-live="polite"
      >
        {phase === "peek" ? (
          <>
            <Eye className="size-5 text-action" aria-hidden /> Look closely…{" "}
            {Math.ceil(left)}
          </>
        ) : locked ? (
          answer ? (
            "The green box shows where to tap."
          ) : (
            "There was no clear place to tap."
          )
        ) : tap ? (
          "Tap somewhere else to change your answer, or press Check."
        ) : peek ? (
          "Now tap where you would press."
        ) : (
          "Tap where you would press."
        )}
      </p>
      {phase === "peek" && (
        <div
          className="mb-3 h-1.5 overflow-hidden rounded-full bg-line-soft"
          aria-hidden
        >
          <div
            className="h-full rounded-full bg-action"
            style={{ width: `${(left / peek) * 100}%` }}
          />
        </div>
      )}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={place}
          disabled={!canTap}
          aria-label={
            canTap
              ? "Screen picture: tap where you would press"
              : "Screen picture"
          }
          className={clsx(
            "overflow-hidden rounded-[28px] border-[6px] border-ink bg-white shadow-e2",
            canTap ? "cursor-crosshair" : "cursor-default",
          )}
        >
          <span ref={ref} className="relative block">
            {/* Sized to fit the screen, so the whole picture is visible without scrolling. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              draggable={false}
              className={clsx(
                "block h-auto max-h-[calc(100dvh-330px)] min-h-[300px] w-auto max-w-[min(340px,100%)] select-none transition-[filter] duration-500",
                hidden && "blur-[14px]",
              )}
            />
            {locked && answer && answer.length === 4 && (
              <span
                ref={answerRef}
            className="absolute scroll-mb-64 rounded-xl border-[3px] border-success bg-success/15"
                style={{
                  left: `${answer[0]}%`,
                  top: `${answer[1]}%`,
                  width: `${answer[2]}%`,
                  height: `${answer[3]}%`,
                }}
                aria-hidden
              />
            )}
            {tap && (
              <span
                className="pointer-events-none absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-action/70 shadow-e2"
                style={{ left: `${tap[0]}%`, top: `${tap[1]}%` }}
                aria-hidden
              />
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
