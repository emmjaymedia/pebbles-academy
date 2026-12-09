import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { requireUser } from "@/lib/auth";
import { hasPlus } from "@/lib/learning";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/home");
  if (!user.onboardedAt) redirect("/onboarding/birthday");
  const plus = await hasPlus(user.id);
  return (
    <AppShell user={user} plus={plus}>
      {children}
    </AppShell>
  );
}
