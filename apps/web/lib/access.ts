/**
 * Access rules while Pebbles is in testing mode (ACCESS_MODE unset).
 *
 * Testing mode is guest mode: visitors use the app without an account, nothing they do is
 * saved, and sign-up / sign-in are hidden (sign-in stays at /login for admins only).
 * Set ACCESS_MODE=paid to bring back accounts, sign-in and the Academy Plus paywall.
 */
export function openAccess() {
  return process.env.ACCESS_MODE !== "paid";
}

/** Guest mode: no sign-up, no visitor sign-in, nothing saved for visitors. */
export const guestMode = openAccess;

/** True when anyone may take lessons in a course with this format. In guest mode every course is open. */
export function isOpenFormat(_format: string) {
  return openAccess();
}

type LessonLike = {
  kind: string;
  videoUrl: string | null;
  reading: string | null;
  questionCount: number;
};

/**
 * Whether a lesson is ready to take. In guest mode a lesson needs real content (a video or a
 * reading; a quiz lesson needs questions); lessons without it show as "Coming soon".
 */
export function lessonReady(l: LessonLike) {
  if (!openAccess()) return l.questionCount > 0 || !!l.videoUrl || !!l.reading;
  return (
    !!l.videoUrl || !!l.reading || (l.kind === "quiz" && l.questionCount > 0)
  );
}
