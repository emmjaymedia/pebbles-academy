"use server";

import { eq } from "@/lib/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, s } from "@/lib/db";
import { getUser } from "@/lib/auth";

export async function saveCourseAction(form: FormData) {
  const slug = String(form.get("slug") ?? "");
  const user = await getUser();
  if (!user) redirect(`/signup?next=${encodeURIComponent(`/courses/${slug}`)}`);
  const [course] = await db.select({ id: s.courses.id }).from(s.courses).where(eq(s.courses.slug, slug)).limit(1);
  if (!course) redirect("/courses");
  await db.insert(s.enrollments).values({ userId: user.id, courseId: course.id, savedOnly: true }).onConflictDoNothing();
  revalidatePath("/learning");
  redirect("/learning?saved=1");
}
