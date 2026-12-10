import { NextResponse, type NextRequest } from "next/server";
import { eq } from "@/lib/db";
import { db, s } from "@/lib/db";
import { guestMode } from "@/lib/access";
import { freshGuest, readGuest, writeGuest } from "@/lib/guest";
import { safeNext } from "@/lib/auth";

/**
 * Opens the learner app for a guest (testing mode): starts their in-browser progress and, when
 * heading into a course, adds it to their learning. Nothing is written to the database.
 */
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"), "/home");
  const to = NextResponse.redirect(new URL(next, req.url));
  if (!guestMode()) return to;
  const g = (await readGuest()) ?? freshGuest();
  const slug = /^\/learn\/([a-z0-9-]+)/.exec(next)?.[1];
  if (slug) {
    const [course] = await db.select({ id: s.courses.id }).from(s.courses).where(eq(s.courses.slug, slug)).limit(1);
    if (course) g.courses = [course.id, ...g.courses.filter((c) => c !== course.id)];
  }
  await writeGuest(g);
  return to;
}
