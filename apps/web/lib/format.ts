export function naira(kobo: number, opts: { decimals?: boolean } = {}) {
  const value = kobo / 100;
  return (
    "₦" +
    value.toLocaleString("en-NG", {
      minimumFractionDigits: opts.decimals ? 2 : 0,
      maximumFractionDigits: opts.decimals ? 2 : 0,
    })
  );
}

const WAT = "Africa/Lagos";

export function formatDate(d: string | Date, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) {
  const date = typeof d === "string" ? new Date(`${d}T12:00:00+01:00`) : d;
  return date.toLocaleDateString("en-GB", { timeZone: WAT, ...opts });
}

export function todayInLagos(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: WAT });
}

export function greeting(): string {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: WAT }));
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export const formatLabel: Record<string, string> = {
  bite_size: "Bite-size",
  expert: "Expert course",
  cohort: "Live cohort",
};
