import type { AppDeps, CurrentUser } from "../src/app.types";
import { hashPassword } from "../src/auth/password";
import { createSession } from "../src/auth/sessions";
import { SESSION_COOKIE } from "../src/auth/auth.constants";
import { users } from "../src/db/schema";

export const SEED_EMAIL = "owner@example.test";
export const SEED_PASSWORD = "correct-horse-battery";

export async function seedOwner(deps: AppDeps, email = SEED_EMAIL, password = SEED_PASSWORD): Promise<CurrentUser> {
  const passwordHash = await hashPassword(password);
  const [row] = await deps.db.insert(users).values({ email, passwordHash }).returning({ id: users.id, email: users.email });
  if (!row) throw new Error("owner not seeded");
  return row;
}

export async function loginAs(deps: AppDeps): Promise<{ user: CurrentUser; cookie: string }> {
  const user = await seedOwner(deps);
  const { token } = await createSession(deps, user.id, null);
  return { user, cookie: `${SESSION_COOKIE}=${token}` };
}
