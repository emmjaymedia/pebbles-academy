import "server-only";
import { getDb, schema } from "@pebbles/db";

export const db = getDb();
export const s = schema;
export * from "@pebbles/db";
