import { eq, sql } from "drizzle-orm";
import type { Executor } from "../statements/executor.types";
import { pushSubscriptions } from "../db/schema";

export type SubscriptionRow = typeof pushSubscriptions.$inferSelect;

export interface SubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
  label: string;
}

export async function upsertSubscription(db: Executor, input: SubscriptionInput, id: string): Promise<string> {
  const [row] = await db
    .insert(pushSubscriptions)
    .values({ id, ...input })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { p256dh: input.p256dh, auth: input.auth, label: input.label, failureCount: 0 },
    })
    .returning({ id: pushSubscriptions.id });
  return row?.id ?? id;
}

export async function listSubscriptions(db: Executor): Promise<SubscriptionRow[]> {
  return db.select().from(pushSubscriptions).orderBy(pushSubscriptions.createdAt, pushSubscriptions.id);
}

export async function removeSubscriptionByEndpoint(db: Executor, endpoint: string): Promise<void> {
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
}

export async function removeSubscriptionById(db: Executor, id: string): Promise<void> {
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, id));
}

export async function markSubscriptionSuccess(db: Executor, id: string, at: Date): Promise<void> {
  await db.update(pushSubscriptions).set({ lastSuccessAt: at, failureCount: 0 }).where(eq(pushSubscriptions.id, id));
}

export async function markSubscriptionFailure(db: Executor, id: string): Promise<void> {
  await db
    .update(pushSubscriptions)
    .set({ failureCount: sql`${pushSubscriptions.failureCount} + 1` })
    .where(eq(pushSubscriptions.id, id));
}
