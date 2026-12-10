import { closeDb, usingPglite } from "../client";
import { runMigrations } from "./migrate";
import { seed } from "./seed";
import { applyContentUpdates } from "./content";

/** Applies migrations, seeds an empty database, then applies new content updates. Safe to run repeatedly. */
async function main() {
  // Run migrations over a direct (non-pooled) connection when one is provided (Neon on Vercel).
  if (process.env.DATABASE_URL_UNPOOLED) process.env.DATABASE_URL = process.env.DATABASE_URL_UNPOOLED;
  if (process.env.VERCEL && usingPglite()) {
    console.warn("Skipping database setup: DATABASE_URL is not set for this Vercel build.");
    return;
  }
  await runMigrations();
  await seed();
  await applyContentUpdates();
  console.log(`Database ready (${usingPglite() ? "local PGlite in .data/pglite" : "Postgres"}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(closeDb);
