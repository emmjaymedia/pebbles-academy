import "server-only";
import { notFound } from "next/navigation";
import { inArray, sql } from "@/lib/db";
import { db, s } from "./db";
import { requireUser, type SessionUser } from "./auth";

/**
 * Admins are users with role "admin", plus any account whose email is listed in
 * ADMIN_EMAILS (comma-separated). The fallback keeps the founder's account working
 * even before the variable is set.
 */
function adminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "emmjaymedia1@gmail.com";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdmin(user: SessionUser | null | undefined): boolean {
  return isAdminAccount(user);
}

/** Admin check for any user record with a role and email. */
export function isAdminAccount(
  user: { role: string; email: string | null } | null | undefined,
): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return !!user.email && adminEmails().includes(user.email.toLowerCase());
}

/** For admin pages and actions: signs in first, then hides the page from everyone else. */
export async function requireAdmin(next = "/admin"): Promise<SessionUser> {
  const user = await requireUser(next);
  if (!isAdmin(user)) notFound();
  return user;
}

/** How many questions each lesson has (lessons with none are watch/read/practice only). */
export async function questionCounts(lessonIds: string[]) {
  if (!lessonIds.length) return new Map<string, number>();
  const rows = await db
    .select({ lessonId: s.questions.lessonId, n: sql<number>`count(*)::int` })
    .from(s.questions)
    .where(inArray(s.questions.lessonId, lessonIds))
    .groupBy(s.questions.lessonId);
  return new Map(rows.map((r) => [r.lessonId, r.n]));
}
