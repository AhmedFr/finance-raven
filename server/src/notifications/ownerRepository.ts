import type { Executor } from "../statements/executor.types";
import { users } from "../db/schema";

export async function ownerEmail(db: Executor): Promise<string | null> {
  const [row] = await db.select({ email: users.email }).from(users).limit(1);
  return row?.email ?? null;
}
