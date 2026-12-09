import { FlaskConical, Play, PlayCircle, Target } from "lucide-react";

export function LessonIcon({ kind, className = "size-4" }: { kind: string; className?: string }) {
  if (kind === "quiz") return <Target className={className} aria-hidden />;
  if (kind === "lab") return <FlaskConical className={className} aria-hidden />;
  if (kind === "video") return <PlayCircle className={className} aria-hidden />;
  return <Play className={className} aria-hidden />;
}

export const kindLabel: Record<string, string> = {
  interactive: "Lesson",
  video: "Video",
  quiz: "Quiz",
  lab: "Lab",
};
