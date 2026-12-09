import type { Metadata } from "next";
import { Brain, Network, Palette, PenTool, Shield } from "lucide-react";
import { AuthHeading, AuthTop } from "@/components/auth/AuthShell";
import { requireUser } from "@/lib/auth";
import { saveSubjects } from "@/app/actions/auth";

export const metadata: Metadata = { title: "What would you like to learn?" };

const options = [
  { id: "design", t: "UI/UX design", d: "Design screens people love to use", icon: PenTool, c: "bg-action-soft text-action" },
  { id: "networking", t: "Networking", d: "How devices connect and talk", icon: Network, c: "bg-info-soft text-info" },
  { id: "brand", t: "Brand design", d: "Logos, colour and identity", icon: Palette, c: "bg-warm-soft text-streak" },
  { id: "ai", t: "AI engineering", d: "Build with AI, safely", icon: Brain, c: "bg-success-soft text-success" },
  { id: "security", t: "Cybersecurity", d: "Protect people and systems", icon: Shield, c: "bg-danger-soft text-danger" },
];

export default async function SubjectsPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await requireUser("/onboarding/subjects");
  const { next = "" } = await searchParams;
  const picked = new Set(user.interests.length ? user.interests : ["design"]);
  return (
    <>
      <AuthTop progress={60} />
      <AuthHeading title="What would you like to learn?" lead="Pick one or more. You can change this any time." />
      <form action={saveSubjects}>
        <input type="hidden" name="next" value={next} />
        <fieldset className="space-y-3">
          <legend className="sr-only">Subjects</legend>
          {options.map((o) => (
            <label
              key={o.id}
              className="card-md flex cursor-pointer items-center gap-3 p-4 ring-action has-[:checked]:bg-action-soft/60 has-[:checked]:ring-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-action/50"
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${o.c}`}>
                <o.icon className="size-5" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block font-bold">{o.t}</span>
                <span className="block text-[0.8125rem] text-muted">{o.d}</span>
              </span>
              <input type="checkbox" name="subject" value={o.id} defaultChecked={picked.has(o.id)} className="size-5 accent-[#6b3fe0]" />
            </label>
          ))}
        </fieldset>
        <button className="btn btn-primary btn-block mt-6">Continue</button>
      </form>
    </>
  );
}
