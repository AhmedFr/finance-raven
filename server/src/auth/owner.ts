import { eq } from "drizzle-orm";
import type { CurrentUser } from "../app.types";
import type { Db } from "../db/client";
import { passkeys, users } from "../db/schema";

export async function getOwner(db: Db): Promise<CurrentUser | null> {
  const [row] = await db.select({ id: users.id, email: users.email }).from(users).limit(1);
  return row ?? null;
}

export async function hasPasskey(db: Db): Promise<boolean> {
  const rows = await db.select({ id: passkeys.id }).from(passkeys).limit(1);
  return rows.length > 0;
}

export async function findOwnerByEmail(db: Db, email: string) {
  const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return row ?? null;
}

export async function findOwnerById(db: Db, id: string): Promise<CurrentUser | null> {
  const [row] = await db.select({ id: users.id, email: users.email }).from(users).where(eq(users.id, id)).limit(1);
  return row ?? null;
}
