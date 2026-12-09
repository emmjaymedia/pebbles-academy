import { join } from "node:path";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migratePostgres } from "drizzle-orm/postgres-js/migrator";
import { closeDb, getDb, usingPglite, workspaceRoot } from "../client";

export async function runMigrations() {
  const migrationsFolder = join(workspaceRoot(), "packages", "db", "migrations");
  const db = getDb();
  if (usingPglite()) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await migratePglite(db as any, { migrationsFolder });
  } else {
    await migratePostgres(db, { migrationsFolder });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(() => console.log(`Migrations applied (${usingPglite() ? "local PGlite" : "Postgres"}).`))
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(closeDb);
}
