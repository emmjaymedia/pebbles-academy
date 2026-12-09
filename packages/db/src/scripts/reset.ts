import { rmSync } from "node:fs";
import { sql } from "drizzle-orm";
import { closeDb, getDb, pgliteDir, usingPglite } from "../client";
import { runMigrations } from "./migrate";
import { seed } from "./seed";

async function main() {
  if (usingPglite()) {
    rmSync(pgliteDir(), { recursive: true, force: true });
  } else {
    if (process.env.NODE_ENV === "production") throw new Error("Refusing to reset a production database.");
    const db = getDb();
    await db.execute(sql`drop schema if exists public cascade; create schema public; drop schema if exists drizzle cascade;`);
  }
  await runMigrations();
  await seed();
  console.log("Database reset and seeded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(closeDb);
