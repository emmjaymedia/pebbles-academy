import { relations, sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/* ───────────────────────── Enums ───────────────────────── */

export const roleEnum = pgEnum("role", ["learner", "guardian", "instructor", "admin"]);
export const courseFormatEnum = pgEnum("course_format", ["bite_size", "expert", "cohort"]);
export const courseStatusEnum = pgEnum("course_status", ["draft", "in_review", "published", "archived"]);
export const lessonKindEnum = pgEnum("lesson_kind", ["interactive", "video", "quiz", "lab"]);
export const questionTypeEnum = pgEnum("question_type", ["choose", "order", "concept", "tap"]);
export const progressStatusEnum = pgEnum("progress_status", ["started", "completed"]);
export const consentStatusEnum = pgEnum("consent_status", ["pending", "approved", "declined", "withdrawn"]);
export const seatStatusEnum = pgEnum("seat_status", ["held", "paid", "released", "waitlisted"]);
export const paymentMethodEnum = pgEnum("payment_method", ["card", "bank_transfer", "ussd"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "succeeded", "failed", "refunded"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "cancelled", "expired"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

/* ───────────────────────── Identity ───────────────────────── */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    nickname: text("nickname"),
    email: text("email"),
    phone: text("phone"),
    passwordHash: text("password_hash"),
    role: roleEnum("role").notNull().default("learner"),
    birthDate: date("birth_date"),
    city: text("city"),
    /** Minutes per day the learner wants to spend. */
    dailyGoalMinutes: integer("daily_goal_minutes").notNull().default(10),
    reminderTime: text("reminder_time"),
    interests: jsonb("interests").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    xp: integer("xp").notNull().default(0),
    streakDays: integer("streak_days").notNull().default(0),
    streakFreezes: integer("streak_freezes").notNull().default(2),
    lastActiveOn: date("last_active_on"),
    dataSaver: boolean("data_saver").notNull().default(true),
    onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email), uniqueIndex("users_phone_idx").on(t.phone)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** One-time codes for phone sign-in, password reset and guardian approval. */
export const verificationCodes = pgTable("verification_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  target: text("target").notNull(),
  purpose: text("purpose").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const guardianConsents = pgTable("guardian_consents", {
  id: uuid("id").primaryKey().defaultRandom(),
  learnerId: uuid("learner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  guardianId: uuid("guardian_id").references(() => users.id, { onDelete: "set null" }),
  guardianName: text("guardian_name").notNull(),
  guardianContact: text("guardian_contact").notNull(),
  status: consentStatusEnum("status").notNull().default("pending"),
  method: text("method"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  ...timestamps,
});

/* ───────────────────────── Catalogue ───────────────────────── */

export const subjects = pgTable("subjects", {
  id: text("id").primaryKey(), // design | networking | ai | security | brand
  name: text("name").notNull(),
  position: integer("position").notNull().default(0),
});

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull(),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjects.id),
    format: courseFormatEnum("format").notNull(),
    level: text("level").notNull().default("Beginner"),
    durationLabel: text("duration_label").notNull(),
    unitLabel: text("unit_label").notNull(), // "12 lessons" | "8 videos" | "6 weeks"
    freeLessons: integer("free_lessons").notNull().default(3),
    outcomes: jsonb("outcomes").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    faqs: jsonb("faqs").$type<{ q: string; a: string }[]>().notNull().default(sql`'[]'::jsonb`),
    instructorId: uuid("instructor_id").references(() => users.id, { onDelete: "set null" }),
    instructorTitle: text("instructor_title"),
    status: courseStatusEnum("status").notNull().default("draft"),
    popularity: integer("popularity").notNull().default(0),
    version: integer("version").notNull().default(1),
    ...timestamps,
  },
  (t) => [uniqueIndex("courses_slug_idx").on(t.slug)],
);

export const modules = pgTable("modules", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  title: text("title").notNull(),
  summary: text("summary"),
});

export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  moduleId: uuid("module_id")
    .notNull()
    .references(() => modules.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  summary: text("summary"),
  kind: lessonKindEnum("kind").notNull().default("interactive"),
  minutes: integer("minutes").notNull().default(5),
  isFree: boolean("is_free").notNull().default(false),
  xpReward: integer("xp_reward").notNull().default(20),
  /** Lesson video (Vercel Blob or any https URL), shown before the questions. */
  videoUrl: text("video_url"),
  /** The lesson's reading, in Markdown. */
  reading: text("reading"),
  /** The practice task / project step, in Markdown. */
  practice: text("practice"),
});

/**
 * A step inside an interactive lesson. `answer` and `explanation` never leave the
 * server until the learner submits — grading happens server-side.
 */
export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  type: questionTypeEnum("type").notNull(),
  overline: text("overline"),
  prompt: text("prompt").notNull(),
  body: text("body"),
  mock: jsonb("mock").$type<QuestionMock | null>(),
  options: jsonb("options").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  answer: jsonb("answer").$type<number | number[] | null>(),
  explanation: text("explanation"),
  whyBreakdown: jsonb("why_breakdown").$type<{ option: string; note: string; correct: boolean }[] | null>(),
  hint: text("hint"),
  theory: text("theory"),
  /** "tap" questions: the screen picture learners tap on. Its answer is the correct area as [x, y, w, h] in % of the picture, or null when any tap is fine. */
  image: text("image"),
  /** "tap" questions: show the picture this many seconds, then blur it before learners tap. */
  peekSeconds: integer("peek_seconds"),
});

export type QuestionMock = {
  title: string;
  rows: { label: string; value: string }[];
  slot?: boolean;
};

/* ───────────────────────── Learning records ───────────────────────── */

export const enrollments = pgTable(
  "enrollments",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    savedOnly: boolean("saved_only").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.userId, t.courseId] })],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: progressStatusEnum("status").notNull().default("started"),
    correct: integer("correct").notNull().default(0),
    total: integer("total").notNull().default(0),
    xpEarned: integer("xp_earned").notNull().default(0),
    secondsSpent: integer("seconds_spent").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    /** Anonymous try-it attempts carry a guest id instead of a user. */
    guestId: text("guest_id"),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    response: jsonb("response").$type<number | number[]>().notNull(),
    correct: boolean("correct").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("attempts_user_idx").on(t.userId)],
);

export const activityDays = pgTable(
  "activity_days",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    minutes: integer("minutes").notNull().default(0),
    xp: integer("xp").notNull().default(0),
    frozen: boolean("frozen").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);

/* ───────────────────────── Cohorts ───────────────────────── */

export const cohorts = pgTable(
  "cohorts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull(),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjects.id),
    startsOn: date("starts_on").notNull(),
    scheduleLabel: text("schedule_label").notNull(),
    weeks: jsonb("weeks").$type<{ title: string; summary: string }[]>().notNull().default(sql`'[]'::jsonb`),
    seatsTotal: integer("seats_total").notNull(),
    /** Seats taken outside the app (e.g. sponsor block bookings). */
    seatsReserved: integer("seats_reserved").notNull().default(0),
    priceKobo: integer("price_kobo").notNull(),
    minAge: integer("min_age").notNull().default(16),
    instructorName: text("instructor_name"),
    instructorTitle: text("instructor_title"),
    fitChecks: jsonb("fit_checks").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    faqs: jsonb("faqs").$type<{ q: string; a: string }[]>().notNull().default(sql`'[]'::jsonb`),
    status: courseStatusEnum("status").notNull().default("published"),
    ...timestamps,
  },
  (t) => [uniqueIndex("cohorts_slug_idx").on(t.slug)],
);

export const cohortSeats = pgTable("cohort_seats", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id")
    .notNull()
    .references(() => cohorts.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  status: seatStatusEnum("status").notNull().default("held"),
  heldUntil: timestamp("held_until", { withTimezone: true }),
  ...timestamps,
});

/* ───────────────────────── Money ───────────────────────── */

export const plans = pgTable("plans", {
  id: text("id").primaryKey(), // plus_monthly | plus_quarterly | plus_yearly
  name: text("name").notNull(),
  intervalMonths: integer("interval_months").notNull(),
  priceKobo: integer("price_kobo").notNull(),
  active: boolean("active").notNull().default(true),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  planId: text("plan_id")
    .notNull()
    .references(() => plans.id),
  status: subscriptionStatusEnum("status").notNull().default("active"),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }).notNull(),
  cancelAt: timestamp("cancel_at", { withTimezone: true }),
  ...timestamps,
});

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reference: text("reference").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    purpose: text("purpose").notNull(), // subscription:<plan> | cohort:<id>
    amountKobo: integer("amount_kobo").notNull(),
    method: paymentMethodEnum("method").notNull(),
    status: paymentStatusEnum("status").notNull().default("pending"),
    provider: text("provider").notNull().default("test"),
    providerRef: text("provider_ref"),
    failureReason: text("failure_reason"),
    ...timestamps,
  },
  (t) => [uniqueIndex("payments_reference_idx").on(t.reference)],
);

/* ───────────────────────── Leads ───────────────────────── */

export const schoolLeads = pgTable("school_leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  organisation: text("organisation").notNull(),
  email: text("email").notNull(),
  learners: text("learners"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const instructorApplications = pgTable("instructor_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  sampleUrl: text("sample_url"),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ───────────────────────── Relations ───────────────────────── */

export const coursesRelations = relations(courses, ({ one, many }) => ({
  subject: one(subjects, { fields: [courses.subjectId], references: [subjects.id] }),
  instructor: one(users, { fields: [courses.instructorId], references: [users.id] }),
  modules: many(modules),
}));

export const modulesRelations = relations(modules, ({ one, many }) => ({
  course: one(courses, { fields: [modules.courseId], references: [courses.id] }),
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  module: one(modules, { fields: [lessons.moduleId], references: [modules.id] }),
  questions: many(questions),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  lesson: one(lessons, { fields: [questions.lessonId], references: [lessons.id] }),
}));

/* ───────────────────────── Content updates ───────────────────────── */

/** Content updates (packages/db/src/content/updates) already applied to this database. */
export const contentSyncs = pgTable("content_syncs", {
  id: text("id").primaryKey(),
  appliedAt: timestamp("applied_at", { withTimezone: true }).notNull().defaultNow(),
});
