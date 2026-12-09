import { closeDb, usingPglite } from "../client";
import { runMigrations } from "./migrate";
import { seed } from "./seed";

/** Applies migrations then seeds an empty database. Safe to run repeatedly. */
async function main() {
  if (process.env.VERCEL && usingPglite()) {
    console.warn("Skipping database setup: DATABASE_URL is not set for this Vercel build.");
    return;
  }
  await runMigrations();
  await seed();
  console.log(`Database ready (${usingPglite() ? "local PGlite in .data/pglite" : "Postgres"}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(closeDb);
