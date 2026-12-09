"use server";

import { z } from "zod";
import { db, s } from "@/lib/db";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> };

const schoolSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  organisation: z.string().trim().min(2, "Enter your school or organisation"),
  email: z.email("Enter a valid email address").trim(),
  learners: z.string().trim().max(40).optional(),
});

function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? "form");
    out[k] ??= issue.message;
  }
  return out;
}

export async function submitSchoolLead(_: FormState, form: FormData): Promise<FormState> {
  const parsed = schoolSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await db.insert(s.schoolLeads).values(parsed.data);
  return { ok: true, message: "Thanks — our schools team will reply by email within two working days." };
}

const applySchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.email("Enter a valid email address").trim(),
  subject: z.string().trim().min(2, "Tell us what you teach"),
  sampleUrl: z.union([z.url("Enter a full link, starting with https://"), z.literal("")]).optional(),
  note: z.string().trim().max(1000).optional(),
});

export async function submitInstructorApplication(_: FormState, form: FormData): Promise<FormState> {
  const parsed = applySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await db.insert(s.instructorApplications).values({ ...parsed.data, sampleUrl: parsed.data.sampleUrl || null });
  return { ok: true, message: "Application received. We’ll be in touch by email with next steps and payment terms." };
}
