"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { ImagePlus } from "lucide-react";
import { createTapQuestion } from "@/app/actions/admin";

type Box = { x: number; y: number; w: number; h: number };

/** Admin form for a "tap where you would press" question: upload a screen, drag a box over the right spot. */
export function TapQuestionForm({ lessonId }: { lessonId: string }) {
  const [image, setImage] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [noAnswer, setNoAnswer] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);

  async function onFile(f: File | undefined) {
    if (!f) return;
    setError(null);
    setProgress(0);
    try {
      const safeName = f.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const blob = await upload(`images/${lessonId}/${safeName}`, f, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        onUploadProgress: (p) => setProgress(Math.round(p.percentage)),
      });
      setImage(blob.url);
      setBox(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload didn’t finish. Try again.");
    } finally {
      setProgress(null);
      if (file.current) file.current.value = "";
    }
  }

  const point = (e: React.PointerEvent) => {
    const r = frame.current!.getBoundingClientRect();
    const clamp = (n: number) => Math.min(100, Math.max(0, n));
    return { x: clamp(((e.clientX - r.left) / r.width) * 100), y: clamp(((e.clientY - r.top) / r.height) * 100) };
  };
  const round = (n: number) => Math.round(n * 10) / 10;

  function down(e: React.PointerEvent) {
    if (noAnswer) return;
    e.preventDefault();
    frame.current!.setPointerCapture(e.pointerId);
    start.current = point(e);
    setBox({ ...start.current, w: 0, h: 0 });
  }
  function move(e: React.PointerEvent) {
    if (!start.current) return;
    const p = point(e);
    const s = start.current;
    setBox({ x: round(Math.min(s.x, p.x)), y: round(Math.min(s.y, p.y)), w: round(Math.abs(p.x - s.x)), h: round(Math.abs(p.y - s.y)) });
  }
  function up() {
    start.current = null;
    setBox((b) => (b && (b.w < 1 || b.h < 1) ? null : b));
  }

  const ready = !!image && (noAnswer || !!box);

  return (
    <form action={createTapQuestion} className="card space-y-4 p-6">
      <h3 className="t-title">Add a “tap where you’d press” question</h3>
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="image" value={image ?? ""} />
      {box && !noAnswer && (
        <>
          <input type="hidden" name="x" value={box.x} />
          <input type="hidden" name="y" value={box.y} />
          <input type="hidden" name="w" value={box.w} />
          <input type="hidden" name="h" value={box.h} />
        </>
      )}

      <div>
        <label htmlFor="tq-prompt" className="field-label">
          Question
        </label>
        <input id="tq-prompt" name="prompt" required className="input" defaultValue="Where would you tap to finish the main job on this screen?" />
      </div>

      <div>
        <p className="field-label">Screen picture</p>
        {!image ? (
          <label
            htmlFor="tq-file"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line px-4 py-8 text-[0.9375rem] font-bold text-action hover:bg-action-soft"
          >
            <ImagePlus className="size-5" aria-hidden />
            {progress !== null ? `Uploading… ${progress}%` : "Upload a screen (PNG or JPG)"}
          </label>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[260px_1fr]">
            <div
              ref={frame}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              className="relative touch-none select-none overflow-hidden rounded-2xl border border-line"
              style={{ cursor: noAnswer ? "default" : "crosshair" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="Uploaded screen" draggable={false} className="pointer-events-none block w-full" />
              {box && !noAnswer && (
                <span
                  className="pointer-events-none absolute rounded-lg border-[3px] border-success bg-success/20"
                  style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
                />
              )}
            </div>
            <div className="space-y-3 text-[0.9375rem]">
              <p className="text-muted">
                {noAnswer
                  ? "Any tap counts. Use this for screens that are broken on purpose."
                  : box
                    ? "Green box = correct area. Drag again to redraw it."
                    : "Drag a box over the right place to tap, like the main button."}
              </p>
              <label className="flex items-center gap-3 font-bold">
                <input type="checkbox" name="noAnswer" checked={noAnswer} onChange={(e) => setNoAnswer(e.target.checked)} className="size-5 accent-[var(--color-action)]" />
                No right answer (broken on purpose)
              </label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}>
                Use a different picture
              </button>
            </div>
          </div>
        )}
        <input
          ref={file}
          id="tq-file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={progress !== null}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {error && (
          <p role="alert" className="field-error mt-2">
            {error}
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="tq-peek" className="field-label">
            Show the screen for
          </label>
          <select id="tq-peek" name="peekSeconds" defaultValue="5" className="input">
            <option value="0">The whole time</option>
            <option value="3">3 seconds, then blur</option>
            <option value="5">5 seconds, then blur</option>
            <option value="8">8 seconds, then blur</option>
          </select>
        </div>
        <div>
          <label htmlFor="tq-overline" className="field-label">
            Small label above the question
          </label>
          <input id="tq-overline" name="overline" className="input" defaultValue="5-second test" />
        </div>
      </div>
      <div>
        <label htmlFor="tq-explanation" className="field-label">
          Feedback after they tap
        </label>
        <textarea
          id="tq-explanation"
          name="explanation"
          rows={3}
          className="input !h-auto py-3 leading-relaxed"
          placeholder="You came here to finish your order. The big orange button is the only filled one, and that’s on purpose."
        />
      </div>
      <button className="btn btn-primary btn-block" disabled={!ready}>
        Add question
      </button>
    </form>
  );
}
