import { asc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { passkeys } from "../db/schema";

export async function listPasskeyRows(db: Db) {
  return db.select().from(passkeys).orderBy(asc(passkeys.createdAt));
}

export async function findPasskey(db: Db, id: string) {
  const [row] = await db.select().from(passkeys).where(eq(passkeys.id, id)).limit(1);
  return row ?? null;
}
