import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import type { SessionUser } from "./auth";
import { todayInLagos } from "./format";

/**
 * Guest learners (testing mode). Their progress lives only in this browser cookie:
 * nothing about a guest is ever written to the database.
 */
export const GUEST_COOKIE = "pb_demo";
/** Never a real user id, so any query keyed on it simply finds nothing. */
export const GUEST_ID = "00000000-0000-0000-0000-000000000000";

export type GuestState = {
  v: 1;
  since: string;
  xp: number;
  streak: number;
  last: string | null;
  /** Minutes learnt per day (Lagos date), last 14 days. */
  days: Record<string, number>;
  /** Completed lesson ids. */
  done: string[];
  /** Started course ids, most recent first. */
  courses: string[];
};

export function freshGuest(): GuestState {
  return { v: 1, since: todayInLagos(), xp: 0, streak: 0, last: null, days: {}, done: [], courses: [] };
}

function parse(raw: string | undefined): GuestState | null {
  if (!raw) return null;
  try {
    const g = JSON.parse(raw) as Partial<GuestState>;
    if (g?.v !== 1) return null;
    const base = freshGuest();
    return {
      v: 1,
      since: typeof g.since === "string" ? g.since : base.since,
      xp: Number(g.xp) || 0,
      streak: Number(g.streak) || 0,
      last: typeof g.last === "string" ? g.last : null,
      days: g.days && typeof g.days === "object" ? g.days : {},
      done: Array.isArray(g.done) ? g.done.filter((x) => typeof x === "string").slice(0, 80) : [],
      courses: Array.isArray(g.courses) ? g.courses.filter((x) => typeof x === "string").slice(0, 20) : [],
    };
  } catch {
    return null;
  }
}

/** The guest's saved state, or null when this browser has not started yet. */
export const readGuest = cache(async () => parse((await cookies()).get(GUEST_COOKIE)?.value));

/** Only from a server action or route handler. */
export async function writeGuest(g: GuestState) {
  (await cookies()).set(GUEST_COOKIE, JSON.stringify(g), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function clearGuest() {
  (await cookies()).delete(GUEST_COOKIE);
}

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Records a finished lesson in the guest's cookie and returns the new streak. */
export async function recordGuestLesson(lessonId: string, courseId: string | null, minutes: number, xp: number) {
  const g = (await readGuest()) ?? freshGuest();
  const today = todayInLagos();
  const firstTime = !g.done.includes(lessonId);
  if (g.last !== today) g.streak = g.last === addDays(today, -1) ? g.streak + 1 : 1;
  g.last = today;
  g.xp += xp;
  g.days[today] = (g.days[today] ?? 0) + minutes;
  const cutoff = addDays(today, -14);
  for (const d of Object.keys(g.days)) if (d < cutoff) delete g.days[d];
  if (firstTime) g.done.push(lessonId);
  if (courseId) g.courses = [courseId, ...g.courses.filter((c) => c !== courseId)];
  await writeGuest(g);
  return { streak: g.streak, firstTime };
}

export function isGuest(user: { id: string } | null | undefined) {
  return user?.id === GUEST_ID;
}

/** A stand-in user so the app screens render for a guest. Never saved. */
export function guestUser(g: GuestState): SessionUser {
  const since = new Date(`${g.since}T12:00:00Z`);
  const today = todayInLagos();
  const live = g.last === today || g.last === addDays(today, -1);
  return {
    id: GUEST_ID,
    name: "Guest",
    nickname: null,
    email: null,
    phone: null,
    passwordHash: null,
    role: "learner",
    birthDate: null,
    city: null,
    dailyGoalMinutes: 10,
    reminderTime: null,
    interests: ["design"],
    xp: g.xp,
    streakDays: live ? g.streak : 0,
    streakFreezes: 0,
    lastActiveOn: g.last,
    dataSaver: true,
    onboardedAt: since,
    createdAt: since,
    updatedAt: since,
  } as SessionUser;
}
