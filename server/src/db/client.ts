import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

export interface DbHandle {
  db: Db;
  pool: pg.Pool;
  close: () => Promise<void>;
}

export function createDb(url: string, max = 10): DbHandle {
  const pool = new pg.Pool({ connectionString: url, max });
  pool.on("error", (err) => console.error(JSON.stringify({ level: "error", message: "pg pool error", error: err.message })));
  const db = drizzle(pool, { schema });
  return { db, pool, close: () => pool.end() };
}
