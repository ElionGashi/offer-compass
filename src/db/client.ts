import { mkdirSync } from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/** Driver-agnostic Drizzle handle: node-postgres in prod, PGlite locally. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export const MIGRATIONS_FOLDER = path.join(process.cwd(), "drizzle");

async function connectPostgres(url: string): Promise<Db> {
  const { Pool } = await import("pg");
  const { drizzle } = await import("drizzle-orm/node-postgres");
  // Small pool: serverless functions each hold their own.
  return drizzle(new Pool({ connectionString: url, max: 3 }), { schema });
}

/**
 * Embedded Postgres (WASM) so `npm run dev` works with zero setup.
 * Pass "memory" for a throwaway database (tests).
 */
export async function connectPglite(dataDir: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");

  if (dataDir !== "memory") mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir === "memory" ? undefined : dataDir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  return db;
}

async function createDb(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) return connectPostgres(url);

  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL is not set. Add your Neon connection string in the Vercel project settings.",
    );
  }
  return connectPglite(process.env.PGLITE_DIR ?? ".data/pglite");
}

// Reuse one connection across hot reloads and requests.
const globalForDb = globalThis as unknown as { __offerCompassDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!globalForDb.__offerCompassDb) {
    globalForDb.__offerCompassDb = createDb().catch((err) => {
      globalForDb.__offerCompassDb = undefined; // allow a retry next request
      throw err;
    });
  }
  return globalForDb.__offerCompassDb;
}
