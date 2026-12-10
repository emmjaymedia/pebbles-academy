"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { ImagePlus } from "lucide-react";

/**
 * Uploads a picture to Vercel Blob and inserts it as Markdown into a textarea at the cursor.
 * The admin still presses Save to keep it.
 */
export function InsertImage({ lessonId, targetId }: { lessonId: string; targetId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    const area = document.getElementById(targetId) as HTMLTextAreaElement | null;
    setMessage(null);
    setBusy(0);
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const blob = await upload(`images/${lessonId}/${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        onUploadProgress: (p) => setBusy(Math.round(p.percentage)),
      });
      const alt = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() || "Image";
      const snippet = `\n![${alt}](${blob.url})\n\n[Download ${alt}](${blob.url})\n`;
      if (area) {
        const start = area.selectionStart ?? area.value.length;
        const end = area.selectionEnd ?? start;
        area.value = area.value.slice(0, start) + snippet + area.value.slice(end);
        area.focus();
        area.selectionStart = area.selectionEnd = start + snippet.length;
      }
      setMessage({ ok: true, text: "Picture added where your cursor was. Press Save lesson to keep it." });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "The upload didn’t finish. Try again." });
    } finally {
      setBusy(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="mt-2">
      <label
        htmlFor={`img-${targetId}`}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-[0.875rem] font-bold text-action hover:bg-action-soft"
      >
        <ImagePlus className="size-4" aria-hidden />
        {busy !== null ? `Uploading… ${busy}%` : "Insert picture"}
      </label>
      <input
        ref={input}
        id={`img-${targetId}`}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        disabled={busy !== null}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {message && (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "mt-1 text-[0.8125rem] font-bold text-success-edge" : "field-error mt-1"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
