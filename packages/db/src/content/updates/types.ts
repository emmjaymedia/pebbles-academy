/** A question as written in a content update. `answer` follows the questions table (see schema). */
export type ContentQuestion = {
  type: "choose" | "order" | "concept" | "tap";
  overline?: string;
  prompt: string;
  body?: string;
  options?: string[];
  answer?: number | number[] | null;
  explanation?: string;
  hint?: string;
  theory?: string;
  image?: string;
  peekSeconds?: number;
};

export type ContentLesson = {
  /** The lesson to update, by its slug within the course. */
  slug: string;
  title?: string;
  summary?: string;
  minutes?: number;
  reading?: string;
  /** When given, replaces all of the lesson's questions. */
  questions?: ContentQuestion[];
  /**
   * Adds the lesson when the course doesn't have it yet: to the module at this position (1-based),
   * right after the lesson `after` (or at the end of the module).
   */
  create?: { module: number; title: string; kind: "interactive" | "video" | "quiz" | "lab"; after?: string };
};

/**
 * A one-time change to published course content. Each update runs once (recorded in
 * content_syncs), so edits made later in /admin are never overwritten by a deploy.
 */
export type ContentUpdate = {
  id: string;
  courseSlug: string;
  lessons: ContentLesson[];
};
