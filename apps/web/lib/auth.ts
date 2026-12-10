import "server-only";
import { guestMode } from "./access";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "@/lib/db";
import { db, s, randomToken, sha256 } from "./db";

const COOKIE = "pb_session";
const SESSION_DAYS = 60;

export type SessionUser = typeof s.users.$inferSelect;

/** Creates a session row (storing only a hash of the token) and sets the cookie. */
export async function startSession(userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await db
    .insert(s.sessions)
    .values({ id: sha256(token), userId, expiresAt, userAgent: ua });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token)
    await db.delete(s.sessions).where(eq(s.sessions.id, sha256(token)));
  jar.delete(COOKIE);
}

/** Current signed-in user, or null. Cached per request. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({ user: s.users })
    .from(s.sessions)
    .innerJoin(s.users, eq(s.users.id, s.sessions.userId))
    .where(
      and(
        eq(s.sessions.id, sha256(token)),
        gt(s.sessions.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return rows[0]?.user ?? null;
});

export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getUser();
  if (!user) {
    // Guest mode: visitors have no accounts, so account pages send them to the courses. Admin pages still go to sign-in.
    if (guestMode() && !next?.startsWith("/admin")) redirect("/home");
    redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }
  return user;
}

/**
 * For the learner app screens. A signed-in user, or (guest mode) the guest whose progress lives
 * in this browser. A visitor who has not started yet is sent through /start first.
 */
export async function requireViewer(next = "/home"): Promise<SessionUser> {
  const user = await getUser();
  if (user) return user;
  if (guestMode()) {
    const { readGuest, guestUser } = await import("./guest");
    const g = await readGuest();
    if (g) return guestUser(g);
    redirect(`/start?next=${encodeURIComponent(next)}`);
  }
  return requireUser(next);
}

/** Anonymous id for the no-account "try a question" flow. */
export async function guestId(): Promise<string> {
  const jar = await cookies();
  let id = jar.get("pb_guest")?.value;
  if (!id) {
    id = randomToken(12);
    jar.set("pb_guest", id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return id;
}

export function safeNext(next: string | null | undefined, fallback = "/home") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
