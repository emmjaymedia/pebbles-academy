"use server";

import { guestMode } from "@/lib/access";
import { isAdminAccount } from "@/lib/admin";

import { and, desc, eq, gt, isNull } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, s, hashPassword, verifyPassword, sha256 } from "@/lib/db";
import {
  endSession,
  getUser,
  requireUser,
  safeNext,
  startSession,
} from "@/lib/auth";

export type AuthState = {
  error?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const smsLive = () => process.env.SMS_MODE === "live";

function errorsOf(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0] ?? "form")] ??= i.message;
  return out;
}

export async function normalisePhone(raw: string): Promise<string | null> {
  const digits = raw.replace(/[^\d+]/g, "");
  if (/^\+\d{10,15}$/.test(digits)) return digits;
  if (/^0\d{10}$/.test(digits)) return `+234${digits.slice(1)}`; // Nigerian local format 080…
  if (/^234\d{10}$/.test(digits)) return `+${digits}`;
  return null;
}

/* ── Email ─────────────────────────────────────────── */

const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your first name"),
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Use at least 8 characters"),
});

export async function signUpWithEmail(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  if (guestMode()) redirect("/courses");
  const values = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
  };
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: errorsOf(parsed.error), values };
  const { name, email, password } = parsed.data;
  const [taken] = await db
    .select({ id: s.users.id })
    .from(s.users)
    .where(eq(s.users.email, email))
    .limit(1);
  if (taken)
    return {
      errors: {
        email: "There’s already an account with this email. Log in instead?",
      },
      values,
    };
  const [user] = await db
    .insert(s.users)
    .values({ name, email, passwordHash: await hashPassword(password) })
    .returning({ id: s.users.id });
  await startSession(user!.id);
  redirect(
    `/onboarding/birthday?next=${encodeURIComponent(safeNext(String(form.get("next") ?? ""), "/home"))}`,
  );
}

export async function logInWithEmail(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { email };
  if (!email || !password)
    return { error: "Enter your email and password.", values };
  const [user] = await db
    .select()
    .from(s.users)
    .where(eq(s.users.email, email))
    .limit(1);
  if (!user || !(await verifyPassword(password, user.passwordHash)))
    return {
      error:
        "That email and password don’t match. Try again, or reset your password.",
      values,
    };
  // Guest mode: sign-in is for admins only.
  if (guestMode() && !isAdminAccount(user))
    return {
      error:
        "That email and password don’t match. Try again, or reset your password.",
      values,
    };
  await startSession(user.id);
  redirect(
    safeNext(
      String(form.get("next") ?? ""),
      user.onboardedAt ? "/home" : "/onboarding/birthday",
    ),
  );
}

/* ── Phone codes ───────────────────────────────────── */

async function issueCode(target: string, purpose: string) {
  const recent = await db
    .select({ id: s.verificationCodes.id })
    .from(s.verificationCodes)
    .where(
      and(
        eq(s.verificationCodes.target, target),
        gt(s.verificationCodes.createdAt, new Date(Date.now() - 30_000)),
      ),
    )
    .limit(1);
  if (recent.length) return { throttled: true as const };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await db.insert(s.verificationCodes).values({
    target,
    purpose,
    codeHash: sha256(`${target}:${code}`),
    expiresAt: new Date(Date.now() + 10 * 60_000),
  });
  if (smsLive()) {
    // TODO(sms): send via provider (Termii / Africa's Talking) once credentials are configured.
  } else {
    // Development / preview: show the code on the next screen instead of sending an SMS.
    (await cookies()).set("pb_devcode", code, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
  }
  return { throttled: false as const };
}

async function consumeCode(
  target: string,
  purpose: string,
  code: string,
): Promise<"ok" | "wrong" | "expired"> {
  const [row] = await db
    .select()
    .from(s.verificationCodes)
    .where(
      and(
        eq(s.verificationCodes.target, target),
        eq(s.verificationCodes.purpose, purpose),
        isNull(s.verificationCodes.consumedAt),
      ),
    )
    .orderBy(desc(s.verificationCodes.createdAt))
    .limit(1);
  if (!row || row.expiresAt < new Date() || row.attempts >= 5) return "expired";
  if (row.codeHash !== sha256(`${target}:${code}`)) {
    await db
      .update(s.verificationCodes)
      .set({ attempts: row.attempts + 1 })
      .where(eq(s.verificationCodes.id, row.id));
    return "wrong";
  }
  await db
    .update(s.verificationCodes)
    .set({ consumedAt: new Date() })
    .where(eq(s.verificationCodes.id, row.id));
  return "ok";
}

export async function requestPhoneCode(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  if (guestMode()) redirect("/courses");
  const raw = String(form.get("phone") ?? "");
  const phone = await normalisePhone(raw);
  if (!phone)
    return {
      errors: { phone: "Enter a phone number like 0803 123 4567" },
      values: { phone: raw },
    };
  await issueCode(phone, "phone");
  const next = safeNext(String(form.get("next") ?? ""), "");
  redirect(
    `/verify?phone=${encodeURIComponent(phone)}${next ? `&next=${encodeURIComponent(next)}` : ""}`,
  );
}

export async function resendPhoneCode(form: FormData) {
  const phone = String(form.get("phone") ?? "");
  await issueCode(phone, "phone");
  redirect(`/verify?phone=${encodeURIComponent(phone)}&resent=1`);
}

export async function verifyPhoneCode(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  if (guestMode()) redirect("/courses");
  const phone = String(form.get("phone") ?? "");
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { error: "Enter all 6 digits." };
  const result = await consumeCode(phone, "phone", code);
  if (result === "wrong")
    return {
      error:
        "That code isn’t right. Check the latest SMS, or request a new code.",
    };
  if (result === "expired")
    return { error: "This code has expired. Request a new one." };
  (await cookies()).delete("pb_devcode");
  let [user] = await db
    .select()
    .from(s.users)
    .where(eq(s.users.phone, phone))
    .limit(1);
  if (!user)
    [user] = await db.insert(s.users).values({ name: "", phone }).returning();
  await startSession(user!.id);
  const next = safeNext(String(form.get("next") ?? ""), "/home");
  redirect(
    user!.onboardedAt
      ? next
      : `/onboarding/birthday?next=${encodeURIComponent(next)}`,
  );
}

/* ── Password reset ────────────────────────────────── */

export async function requestReset(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!z.email().safeParse(email).success)
    return {
      errors: { email: "Enter the email you signed up with" },
      values: { email },
    };
  const [user] = await db
    .select({ id: s.users.id })
    .from(s.users)
    .where(eq(s.users.email, email))
    .limit(1);
  // Same response whether or not the account exists, to avoid revealing who has an account.
  if (user) await issueCode(email, "reset");
  redirect(`/forgot/reset?email=${encodeURIComponent(email)}`);
}

export async function resetPassword(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "");
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  const password = String(form.get("password") ?? "");
  if (code.length !== 6) return { errors: { code: "Enter the 6-digit code" } };
  if (password.length < 8)
    return { errors: { password: "Use at least 8 characters" } };
  const res = await consumeCode(email, "reset", code);
  if (res !== "ok")
    return {
      errors: {
        code:
          res === "wrong"
            ? "That code isn’t right"
            : "This code has expired. Start again.",
      },
    };
  const [user] = await db
    .select()
    .from(s.users)
    .where(eq(s.users.email, email))
    .limit(1);
  if (!user) return { error: "We couldn’t find that account." };
  await db
    .update(s.users)
    .set({ passwordHash: await hashPassword(password), updatedAt: new Date() })
    .where(eq(s.users.id, user.id));
  await db.delete(s.sessions).where(eq(s.sessions.userId, user.id)); // log out other devices
  (await cookies()).delete("pb_devcode");
  redirect("/login/email?reset=1");
}

export async function signOutAction() {
  await endSession();
  redirect("/");
}

/* ── Onboarding ────────────────────────────────────── */

export async function saveBirthday(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const user = await requireUser("/onboarding/birthday");
  const name = String(form.get("name") ?? user.name).trim();
  const d = Number(form.get("day")),
    m = Number(form.get("month")),
    y = Number(form.get("year"));
  const values = {
    name,
    day: String(form.get("day") ?? ""),
    month: String(form.get("month") ?? ""),
    year: String(form.get("year") ?? ""),
  };
  if (name.length < 2)
    return { errors: { name: "Enter your first name" }, values };
  const date = new Date(Date.UTC(y, m - 1, d));
  const valid =
    y > 1900 &&
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d &&
    date < new Date();
  if (!valid)
    return {
      errors: { birth: "Enter a real date, like 14 / 05 / 2009" },
      values,
    };
  const age = (Date.now() - date.getTime()) / (365.25 * 86_400_000);
  if (age < 8)
    return {
      errors: { birth: "Pebbles is for learners aged 8 and over." },
      values,
    };
  await db
    .update(s.users)
    .set({
      name,
      birthDate: date.toISOString().slice(0, 10),
      updatedAt: new Date(),
    })
    .where(eq(s.users.id, user.id));
  const next = String(form.get("next") ?? "");
  redirect(
    age < 18
      ? `/onboarding/guardian?next=${encodeURIComponent(next)}`
      : `/onboarding/subjects?next=${encodeURIComponent(next)}`,
  );
}

export async function saveGuardian(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const user = await requireUser("/onboarding/guardian");
  const guardianName = String(form.get("guardianName") ?? "").trim();
  const contact = String(form.get("guardianContact") ?? "").trim();
  const values = { guardianName, guardianContact: contact };
  if (guardianName.length < 2)
    return {
      errors: { guardianName: "Enter your parent or guardian’s name" },
      values,
    };
  const phone = await normalisePhone(contact);
  const isEmail = z.email().safeParse(contact).success;
  if (!phone && !isEmail)
    return {
      errors: { guardianContact: "Enter their phone number or email" },
      values,
    };
  await db.insert(s.guardianConsents).values({
    learnerId: user.id,
    guardianName,
    guardianContact: phone ?? contact.toLowerCase(),
    method: phone ? "sms" : "email",
  });
  // TODO(sms): send the guardian an approval link + code.
  redirect("/onboarding/waiting");
}

export async function approveConsentDev() {
  // Preview-only shortcut standing in for the guardian's approval link.
  if (smsLive()) return;
  const user = await requireUser();
  await db
    .update(s.guardianConsents)
    .set({ status: "approved", decidedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(s.guardianConsents.learnerId, user.id),
        eq(s.guardianConsents.status, "pending"),
      ),
    );
  redirect("/onboarding/subjects");
}

export async function saveSubjects(form: FormData) {
  const user = await requireUser("/onboarding/subjects");
  const picked = form
    .getAll("subject")
    .map(String)
    .filter((v) =>
      ["design", "networking", "brand", "ai", "security"].includes(v),
    );
  await db
    .update(s.users)
    .set({ interests: picked, updatedAt: new Date() })
    .where(eq(s.users.id, user.id));
  redirect(
    `/onboarding/goal?next=${encodeURIComponent(String(form.get("next") ?? ""))}`,
  );
}

export async function saveGoal(form: FormData) {
  const user = await requireUser("/onboarding/goal");
  const minutes = [5, 10, 15, 20].includes(Number(form.get("minutes")))
    ? Number(form.get("minutes"))
    : 10;
  const remind = form.get("remind") === "on";
  await db
    .update(s.users)
    .set({
      dailyGoalMinutes: minutes,
      reminderTime: remind ? "19:00" : null,
      onboardedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(s.users.id, user.id));
  redirect(
    `/onboarding/ready?next=${encodeURIComponent(String(form.get("next") ?? ""))}`,
  );
}

export async function currentUserName() {
  return (await getUser())?.name ?? null;
}
