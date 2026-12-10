import Link from "next/link";
import { asc, desc, sql } from "@/lib/db";
import { db, s } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatLabel } from "@/lib/format";
import { createCourse } from "@/app/actions/admin";
import { FormMessage } from "@/components/ui/Field";
import { AdminField, AdminSelect, StatusTag } from "./ui";

type SP = Promise<{ saved?: string; error?: string }>;

export default async function AdminHome({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const [courses, subjects] = await Promise.all([
    db
      .select({
        course: s.courses,
        modules: sql<number>`(select count(*)::int from ${s.modules} m where m.course_id = "courses"."id")`,
        lessons: sql<number>`(select count(*)::int from ${s.lessons} l join ${s.modules} m on m.id = l.module_id where m.course_id = "courses"."id")`,
        videos: sql<number>`(select count(*)::int from ${s.lessons} l join ${s.modules} m on m.id = l.module_id where m.course_id = "courses"."id" and l.video_url is not null)`,
      })
      .from(s.courses)
      .orderBy(asc(s.courses.status), desc(s.courses.updatedAt)),
    db.select().from(s.subjects).orderBy(asc(s.subjects.position)),
  ]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <section aria-labelledby="courses">
        <h1 id="courses" className="t-h2">
          Courses
        </h1>
        <p className="mt-2 text-muted">Add, edit and remove courses. Open a course to manage its modules, lessons, videos and readings.</p>
        <div className="mt-5 space-y-3">
          {saved === "deleted" && <FormMessage ok>Course deleted.</FormMessage>}
          {error === "title" && <FormMessage>Give the new course a title.</FormMessage>}
        </div>

        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[0.9375rem]">
            <thead className="border-b border-line-soft text-[0.8125rem] text-muted">
              <tr>
                <th className="px-5 py-3 font-bold">Course</th>
                <th className="px-3 py-3 font-bold">Format</th>
                <th className="px-3 py-3 font-bold">Status</th>
                <th className="px-3 py-3 font-bold">Modules</th>
                <th className="px-3 py-3 font-bold">Lessons</th>
                <th className="px-3 py-3 font-bold">Videos</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(({ course: c, modules, lessons, videos }) => (
                <tr key={c.id} className="border-b border-line-soft last:border-0">
                  <td className="px-5 py-3">
                    <Link href={`/admin/courses/${c.id}`} className="font-bold text-action hover:underline">
                      {c.title}
                    </Link>
                    <span className="block text-[0.8125rem] text-muted">/{c.slug}</span>
                  </td>
                  <td className="px-3 py-3">{formatLabel[c.format]}</td>
                  <td className="px-3 py-3">
                    <StatusTag status={c.status} />
                  </td>
                  <td className="px-3 py-3">{modules}</td>
                  <td className="px-3 py-3">{lessons}</td>
                  <td className="px-3 py-3">{videos}</td>
                </tr>
              ))}
              {!courses.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    No courses yet. Create the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <aside aria-labelledby="new-course">
        <form action={createCourse} className="card space-y-4 p-6">
          <h2 id="new-course" className="t-title">
            New course
          </h2>
          <AdminField label="Title" name="title" required placeholder="UI/UX Fundamentals" />
          <AdminField label="One-line description" name="subtitle" placeholder="What learners will get from it" />
          <AdminSelect
            label="Subject"
            name="subjectId"
            options={subjects.map((x) => ({ value: x.id, label: x.name }))}
          />
          <AdminSelect
            label="Format"
            name="format"
            options={[
              { value: "bite_size", label: "Bite-size" },
              { value: "expert", label: "Expert course" },
              { value: "cohort", label: "Live cohort" },
            ]}
          />
          <p className="text-[0.8125rem] text-muted">New courses start as drafts, hidden from learners until you publish them.</p>
          <button className="btn btn-primary btn-block">Create course</button>
        </form>
      </aside>
    </div>
  );
}
