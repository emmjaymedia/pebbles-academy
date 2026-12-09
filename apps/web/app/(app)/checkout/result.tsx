import "server-only";
import { and, eq } from "@/lib/db";
import { db, s } from "@/lib/db";

export async function paymentFor(userId: string, ref: string | undefined) {
  if (!ref) return null;
  const [p] = await db.select().from(s.payments).where(and(eq(s.payments.reference, ref), eq(s.payments.userId, userId))).limit(1);
  return p ?? null;
}

export function ResultShell({ icon, tone, title, lead, children }: { icon: React.ReactNode; tone: "success" | "warm" | "danger"; title: string; lead: React.ReactNode; children: React.ReactNode }) {
  const ring = { success: "bg-success shadow-[0_6px_0_0_#128a5b]", warm: "bg-xp shadow-[0_6px_0_0_#e08f00]", danger: "bg-danger shadow-[0_6px_0_0_#b8323a]" }[tone];
  return (
    <div className="mx-auto max-w-md py-6 text-center">
      <span className={`mx-auto grid size-20 place-items-center rounded-full text-white ${ring}`}>{icon}</span>
      <h1 className="t-h2 mt-6 !text-[2rem]">{title}</h1>
      <p className="t-lead mt-3">{lead}</p>
      <div className="mt-8 text-left">{children}</div>
    </div>
  );
}
