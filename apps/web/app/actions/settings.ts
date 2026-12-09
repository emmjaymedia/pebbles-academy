"use server";

import { eq } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, s, hashPassword, verifyPassword } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export type SettingsState = { ok?: string; errors?: Record<string, string> };

export async function updateProfile(_: SettingsState, form: FormData): Promise<SettingsState> {
  const user = await requireUser("/settings");
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Enter your name").max(60),
      nickname: z
        .string()
        .trim()
        .max(30)
        .regex(/^[a-z0-9._]*$/i, "Use letters, numbers, dots and underscores")
        .optional(),
      city: z.string().trim().max(60).optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors };
  }
  await db
    .update(s.users)
    .set({ name: parsed.data.name, nickname: parsed.data.nickname || null, city: parsed.data.city || null, updatedAt: new Date() })
    .where(eq(s.users.id, user.id));
  revalidatePath("/", "layout");
  return { ok: "Profile saved." };
}

export async function updateLearning(_: SettingsState, form: FormData): Promise<SettingsState> {
  const user = await requireUser("/settings");
  const minutes = Number(form.get("minutes"));
  await db
    .update(s.users)
    .set({
      dailyGoalMinutes: [5, 10, 15, 20].includes(minutes) ? minutes : user.dailyGoalMinutes,
      reminderTime: form.get("remind") === "on" ? String(form.get("time") || "19:00") : null,
      dataSaver: form.get("dataSaver") === "on",
      updatedAt: new Date(),
    })
    .where(eq(s.users.id, user.id));
  revalidatePath("/", "layout");
  return { ok: "Learning settings saved." };
}

export async function changePassword(_: SettingsState, form: FormData): Promise<SettingsState> {
  const user = await requireUser("/settings");
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (user.passwordHash && !(await verifyPassword(current, user.passwordHash))) return { errors: { current: "That’s not your current password" } };
  if (next.length < 8) return { errors: { next: "Use at least 8 characters" } };
  await db.update(s.users).set({ passwordHash: await hashPassword(next), updatedAt: new Date() }).where(eq(s.users.id, user.id));
  return { ok: user.passwordHash ? "Password updated." : "Password set — you can now log in with email too." };
}
