import { randomBytes } from "node:crypto";
import pg from "pg";
import { inject } from "vitest";
import { createDb } from "../src/db/client";
import type { DbHandle } from "../src/db/client";
import { runMigrations } from "../src/db/migrate";
import { SOURCE_MIGRATIONS_DIR } from "../src/db/migrationsDir";

export interface TestDb extends DbHandle {
  url: string;
}

function withDatabase(url: string, name: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${name}`;
  return parsed.toString();
}

export async function createTestDb(): Promise<TestDb> {
  const adminUrl = inject("adminDatabaseUrl");
  const name = `t_${randomBytes(6).toString("hex")}`;
  const admin = new pg.Client({ connectionString: adminUrl });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${name}`);
  await admin.end();
  const url = withDatabase(adminUrl, name);
  const handle = createDb(url, 4);
  await runMigrations(handle.db, SOURCE_MIGRATIONS_DIR);
  return { ...handle, url };
}
