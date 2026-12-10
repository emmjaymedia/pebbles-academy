"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { Upload } from "lucide-react";
import { setLessonVideo } from "@/app/actions/admin";

/** Uploads a lesson video straight from the browser to Vercel Blob, then saves its link. */
export function VideoUpload({ lessonId, hasVideo }: { lessonId: string; hasVideo: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setDone(false);
    setProgress(0);
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const blob = await upload(`lessons/${lessonId}/${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        multipart: file.size > 50 * 1024 * 1024,
        onUploadProgress: (p) => setProgress(Math.round(p.percentage)),
      });
      await setLessonVideo(lessonId, blob.url);
      setDone(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload didn’t finish. Try again.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <label
        htmlFor={`video-${lessonId}`}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line px-4 py-6 text-[0.9375rem] font-bold text-action hover:bg-action-soft"
      >
        <Upload className="size-5" aria-hidden />
        {progress !== null ? `Uploading… ${progress}%` : hasVideo ? "Replace video (MP4, WebM or MOV)" : "Upload video (MP4, WebM or MOV)"}
      </label>
      <input
        ref={input}
        id={`video-${lessonId}`}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="sr-only"
        disabled={progress !== null}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {progress !== null && (
        <div className="mt-3 h-2 rounded-full bg-section" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-2 rounded-full bg-action transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && (
        <p role="alert" className="field-error mt-2">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="mt-2 text-[0.875rem] font-bold text-success-edge">
          Video saved.
        </p>
      )}
    </div>
  );
}
