import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

/** Walk up from cwd to the workspace root (the folder with pnpm-workspace.yaml). */
export function workspaceRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return process.cwd();
}

export function pgliteDir(): string {
  return process.env.PGLITE_DIR ? resolve(process.env.PGLITE_DIR) : join(workspaceRoot(), ".data", "pglite");
}

/** DATABASE_URL, or POSTGRES_URL as set by Vercel's Neon / Postgres integrations. */
export function databaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

export const usingPglite = () => !databaseUrl();

type Holder = { db?: Db; pglite?: PGlite; sql?: ReturnType<typeof postgres> };
const g = globalThis as unknown as { __pebblesDb?: Holder };
const holder: Holder = (g.__pebblesDb ??= {});

/**
 * Returns the shared database handle.
 * - With DATABASE_URL set: Postgres via postgres-js (staging / production).
 * - Without it: an embedded PGlite database stored in .data/pglite (local dev, zero setup).
 */
export function getDb(): Db {
  if (holder.db) return holder.db;
  const url = databaseUrl();
  if (url) {
    // prepare:false keeps us compatible with poolers such as Neon's and PgBouncer.
    holder.sql = postgres(url, { max: process.env.VERCEL ? 3 : 10, prepare: false, idle_timeout: 20 });
    holder.db = drizzlePostgres(holder.sql, { schema });
  } else {
    if (process.env.VERCEL) {
      throw new Error("DATABASE_URL is not set. Add a Postgres database (e.g. Neon) and set DATABASE_URL.");
    }
    const dir = pgliteDir();
    mkdirSync(dir, { recursive: true });
    holder.pglite = new PGlite(dir);
    holder.db = drizzlePglite(holder.pglite, { schema }) as unknown as Db;
  }
  return holder.db;
}

export async function closeDb() {
  await holder.sql?.end();
  await holder.pglite?.close();
  holder.db = undefined;
  holder.sql = undefined;
  holder.pglite = undefined;
}
