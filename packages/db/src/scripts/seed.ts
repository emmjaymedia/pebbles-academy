import { closeDb, getDb } from "../client";
import { hashPassword } from "../crypto";
import * as s from "../schema";
import { catalogue, cohortsSeed, plansSeed } from "../content/catalogue";

/** Idempotent-ish seed: only runs when the catalogue is empty. */
export async function seed() {
  const db = getDb();
  const existing = await db.select({ id: s.courses.id }).from(s.courses).limit(1);
  if (existing.length) {
    console.log("Seed skipped: catalogue already present.");
    return;
  }

  await db.insert(s.subjects).values([
    { id: "design", name: "Design", position: 1 },
    { id: "networking", name: "Networking", position: 2 },
    { id: "brand", name: "Brand", position: 3 },
    { id: "ai", name: "AI", position: 4 },
    { id: "security", name: "Security", position: 5 },
  ]);

  await db.insert(s.plans).values(plansSeed);

  const demoPassword = await hashPassword("pebbles123");
  const [tolu, chinedu, ngozi] = await db
    .insert(s.users)
    .values([
      { name: "Tolu Adeyemi", email: "tolu@pebbles.academy", role: "instructor", passwordHash: demoPassword, onboardedAt: new Date() },
      { name: "Chinedu Okeke", email: "chinedu@pebbles.academy", role: "instructor", passwordHash: demoPassword, onboardedAt: new Date() },
      { name: "Ngozi Bello", email: "ngozi@pebbles.academy", role: "instructor", passwordHash: demoPassword, onboardedAt: new Date() },
    ])
    .returning();
  const instructors = { tolu: tolu!.id, chinedu: chinedu!.id, ngozi: ngozi!.id };

  await db.insert(s.users).values({
    name: "Amaka Obi",
    nickname: "amaka.designs",
    email: "amaka@example.com",
    phone: "+2348030000000",
    passwordHash: demoPassword,
    role: "learner",
    city: "Lagos",
    birthDate: "2000-05-14",
    interests: ["design", "networking"],
    dailyGoalMinutes: 10,
    reminderTime: "19:00",
    onboardedAt: new Date(),
  });

  for (const c of catalogue) {
    const [course] = await db
      .insert(s.courses)
      .values({
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        subjectId: c.subject,
        format: c.format,
        level: c.level,
        durationLabel: c.durationLabel,
        unitLabel: c.unitLabel,
        outcomes: c.outcomes,
        faqs: c.faqs,
        popularity: c.popularity,
        instructorId: instructors[c.instructor],
        instructorTitle: c.instructorTitle,
        status: "published",
      })
      .returning();

    for (const [mi, m] of c.modules.entries()) {
      const [mod] = await db
        .insert(s.modules)
        .values({ courseId: course!.id, position: mi + 1, title: m.title, summary: m.summary })
        .returning();
      for (const [li, l] of m.lessons.entries()) {
        const [lesson] = await db
          .insert(s.lessons)
          .values({
            moduleId: mod!.id,
            position: li + 1,
            slug: l.slug,
            title: l.title,
            summary: l.summary,
            kind: l.kind ?? "interactive",
            minutes: l.minutes,
            isFree: !!l.free,
            xpReward: l.kind === "lab" ? 40 : l.kind === "quiz" ? 50 : 20,
          })
          .returning();
        if (l.questions?.length) {
          await db.insert(s.questions).values(
            l.questions.map((q, qi) => ({
              lessonId: lesson!.id,
              position: qi + 1,
              type: q.type,
              overline: q.overline,
              prompt: q.prompt,
              body: q.body,
              mock: q.mock ?? null,
              options: q.options ?? [],
              answer: q.answer ?? null,
              explanation: q.explanation,
              whyBreakdown: q.why ?? null,
              hint: q.hint,
              theory: q.theory,
            })),
          );
        }
      }
    }
  }

  for (const co of cohortsSeed) {
    await db.insert(s.cohorts).values({
      slug: co.slug,
      title: co.title,
      subtitle: co.subtitle,
      subjectId: co.subject,
      startsOn: co.startsOn,
      scheduleLabel: co.scheduleLabel,
      seatsTotal: co.seatsTotal,
      seatsReserved: co.seatsReserved,
      priceKobo: co.priceKobo,
      minAge: co.minAge,
      instructorName: co.instructorName,
      instructorTitle: co.instructorTitle,
      weeks: co.weeks,
      fitChecks: co.fitChecks,
      faqs: co.faqs,
    });
  }

  console.log(`Seeded ${catalogue.length} courses, ${cohortsSeed.length} cohort, demo users (password: pebbles123).`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(closeDb);
}
