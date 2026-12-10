import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, BookOpen, Clock, Download, Plus } from "lucide-react";
import { Breadcrumbs, CheckList, Faq, Section } from "@/components/site/blocks";
import { LessonIcon } from "@/components/site/LessonIcon";
import { getCourse, listPlans } from "@/lib/catalogue";
import { formatLabel, initials, naira } from "@/lib/format";
import { saveCourseAction } from "@/app/actions/learning";
import { guestMode, isOpenFormat, lessonReady } from "@/lib/access";

const heroTone: Record<string, string> = {
  design: "bg-[#E8E0FF]",
  networking: "bg-[#DEEEFF]",
  ai: "bg-[#D6F2E4]",
  security: "bg-[#FFE1E1]",
  brand: "bg-[#FDE3DD]",
};
const subjectName: Record<string, string> = {
  design: "Design",
  networking: "Networking",
  ai: "AI",
  security: "Security",
  brand: "Brand",
};

type P = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: P;
}): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  return course ? { title: course.title, description: course.subtitle } : {};
}

export default async function CoursePage({ params }: { params: P }) {
  const { slug } = await params;
  const [course, plans] = await Promise.all([getCourse(slug), listPlans()]);
  if (!course) notFound();
  const monthly = plans.find((p) => p.id === "plus_monthly");
  const firstLesson = course.modules[0]?.lessons[0];
  const unit = course.format === "expert" ? "videos" : "lessons";
  const open = isOpenFormat(course.format);
  const guest = guestMode();
  const firstReady = course.modules
    .flatMap((m) => m.lessons)
    .find((l) => lessonReady(l));

  return (
    <>
      <section className={heroTone[course.subjectId] ?? "bg-section"}>
        <div className="container-site grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div>
            <Breadcrumbs
              items={[
                { href: "/courses", label: "Courses" },
                {
                  href: `/courses?subject=${course.subjectId}`,
                  label: subjectName[course.subjectId] ?? course.subjectId,
                },
                { label: course.title },
              ]}
            />
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="tag tag-action">
                {formatLabel[course.format]} course
              </span>
              <span className="tag bg-white/70">{course.level}</span>
            </div>
            <h1 className="t-display mt-4 !text-[clamp(2.25rem,1.5rem+3vw,3.75rem)]">
              {course.title}
            </h1>
            <p className="t-lead mt-5 max-w-2xl !text-ink-2/80">
              {course.subtitle}
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[0.9375rem] font-bold">
              <li className="flex items-center gap-2">
                <BookOpen className="size-5 text-action" aria-hidden />{" "}
                {course.lessonCount} {unit}
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-5 text-action" aria-hidden />{" "}
                {course.durationLabel}
              </li>
              <li className="flex items-center gap-2">
                <Download className="size-5 text-action" aria-hidden /> Offline
                ready
              </li>
              <li className="flex items-center gap-2">
                <Award className="size-5 text-action" aria-hidden /> Certificate
              </li>
            </ul>
          </div>

          <aside className="card h-fit p-6 shadow-e2 lg:mt-8">
            {guest ? (
              firstReady ? (
                <>
                  <h2 className="t-title">Free</h2>
                  <a
                    href={`/start?next=${encodeURIComponent(`/learn/${course.slug}`)}`}
                    className="btn btn-primary btn-block mt-5"
                  >
                    Start learning
                  </a>
                </>
              ) : (
                <>
                  <h2 className="t-title">Coming soon</h2>
                  <p className="mt-2 text-[0.9375rem] text-muted">
                    Stay tuned.
                  </p>
                </>
              )
            ) : (
              <>
                {open ? (
                  <h2 className="t-title">Free</h2>
                ) : (
                  <>
                    <h2 className="t-title">
                      First {course.freeCount} {unit} free
                    </h2>
                    {monthly && (
                      <p className="mt-2 text-[0.9375rem] text-muted">
                        Then included in Academy Plus ·{" "}
                        {naira(monthly.priceKobo)}/month (example price)
                      </p>
                    )}
                  </>
                )}
                <div className="mt-5 flex flex-col gap-3">
                  {firstLesson && (
                    <Link
                      href={`/learn/${course.slug}/${firstLesson.slug}`}
                      className="btn btn-primary btn-block"
                    >
                      {open ? "Start learning" : "Start free lesson"}
                    </Link>
                  )}
                  <form action={saveCourseAction}>
                    <input type="hidden" name="slug" value={course.slug} />
                    <button className="btn btn-secondary btn-block">
                      Save for later
                    </button>
                  </form>
                </div>
                <CheckList
                  className="mt-5"
                  size="sm"
                  items={[
                    "No card needed to start",
                    "Download lessons for offline",
                    "Cancel any time in one step",
                  ]}
                />
              </>
            )}
          </aside>
        </div>
      </section>

      <Section tone="bg">
        <div className="grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div>
            <h2 className="t-h3">What you’ll be able to do</h2>
            <CheckList className="mt-5" items={course.outcomes} />

            <h2 className="t-h3 mt-12">Syllabus</h2>
            <div className="mt-5 space-y-3">
              {course.modules.map((m, i) => (
                <details
                  key={m.id}
                  open={i === 0}
                  className="card-md group px-5 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5">
                    <span>
                      <span className="block font-bold">
                        Module {m.position} · {m.title}
                      </span>
                      <span className="mt-1 block text-[0.875rem] text-muted group-open:hidden">
                        {m.lessons.length}{" "}
                        {m.lessons.length === 1 ? "item" : "items"}
                        {m.lessons.some((l) => l.kind === "lab")
                          ? " · includes a lab"
                          : ""}
                      </span>
                    </span>
                    <Plus
                      className="mt-0.5 size-5 shrink-0 text-muted transition-transform group-open:rotate-45"
                      aria-hidden
                    />
                  </summary>
                  <ul className="-mt-2 space-y-1 pb-5">
                    {m.lessons.map((l) => (
                      <li
                        key={l.id}
                        className="flex items-center gap-3 py-1.5 text-[0.9375rem]"
                      >
                        <span className="text-action">
                          <LessonIcon kind={l.kind} />
                        </span>
                        <span className="flex-1">
                          {open && lessonReady(l) ? (
                            <Link
                              href={`/learn/${course.slug}/${l.slug}`}
                              className="hover:text-action hover:underline"
                            >
                              {l.title}
                            </Link>
                          ) : (
                            l.title
                          )}{" "}
                          · {l.minutes} min
                        </span>
                        {guest
                          ? !lessonReady(l) && (
                              <span className="tag">Coming soon</span>
                            )
                          : (open || l.isFree) && (
                              <span className="tag tag-success">Free</span>
                            )}
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {course.instructor && (
              <div className="card p-6">
                <p className="text-[0.875rem] font-bold text-muted">
                  Your instructor
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-action-soft font-bold text-action">
                    {initials(course.instructor.name)}
                  </span>
                  <div>
                    <p className="font-bold">{course.instructor.name}</p>
                    <p className="text-[0.875rem] text-muted">
                      {course.instructorTitle}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {course.faqs.length > 0 && (
              <div>
                <h2 className="t-h3 mb-4">Questions</h2>
                <Faq items={course.faqs} />
              </div>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
