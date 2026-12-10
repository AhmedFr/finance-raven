import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lte } from "drizzle-orm";
import type { AppDeps, CurrentUser } from "../app.types";
import { sessions, users } from "../db/schema";
import { DAY_MS, SESSION_REFRESH_INTERVAL_MS } from "./auth.constants";

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  deps: AppDeps,
  userId: string,
  userAgent: string | null,
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const now = deps.now();
  const expiresAt = new Date(now.getTime() + deps.config.sessionTtlDays * DAY_MS);
  await deps.db.insert(sessions).values({
    id: hashToken(token),
    userId,
    userAgent,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
  });
  return { token, expiresAt };
}

export interface FoundSession {
  user: CurrentUser;
  refreshed: boolean;
}

export async function findSession(deps: AppDeps, token: string): Promise<FoundSession | null> {
  const now = deps.now();
  const id = hashToken(token);
  const [row] = await deps.db
    .select({ userId: users.id, email: users.email, lastSeenAt: sessions.lastSeenAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, id), gt(sessions.expiresAt, now)))
    .limit(1);
  if (!row) return null;
  const stale = now.getTime() - row.lastSeenAt.getTime() >= SESSION_REFRESH_INTERVAL_MS;
  if (stale) {
    const expiresAt = new Date(now.getTime() + deps.config.sessionTtlDays * DAY_MS);
    await deps.db.update(sessions).set({ lastSeenAt: now, expiresAt }).where(eq(sessions.id, id));
  }
  return { user: { id: row.userId, email: row.email }, refreshed: stale };
}

export async function deleteSession(deps: AppDeps, token: string): Promise<void> {
  await deps.db.delete(sessions).where(eq(sessions.id, hashToken(token)));
}

export async function purgeExpiredSessions(deps: AppDeps): Promise<void> {
  await deps.db.delete(sessions).where(lte(sessions.expiresAt, deps.now()));
}
