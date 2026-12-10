import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Db } from "./client";

export function runMigrations(db: Db, migrationsFolder: string): Promise<void> {
  return migrate(db, { migrationsFolder });
}
