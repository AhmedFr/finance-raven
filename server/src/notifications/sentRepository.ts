import { desc, eq, inArray } from "drizzle-orm";
import type { Executor } from "../statements/executor.types";
import { sentNotifications } from "../db/schema";
import type { AlertItem, ChannelResult, SentNotification } from "../shared";
import { HISTORY_LIMIT } from "./notifications.constants";

export async function sentKeys(db: Executor, keys: string[]): Promise<Set<string>> {
  if (keys.length === 0) return new Set();
  const rows = await db.select({ key: sentNotifications.key }).from(sentNotifications).where(inArray(sentNotifications.key, keys));
  return new Set(rows.map((row) => row.key));
}

export async function claimAlert(db: Executor, alert: AlertItem, at: Date): Promise<boolean> {
  const rows = await db
    .insert(sentNotifications)
    .values({ key: alert.key, kind: alert.kind, title: alert.title, sentAt: at, channels: [] })
    .onConflictDoNothing()
    .returning({ key: sentNotifications.key });
  return rows.length > 0;
}

export async function storeChannelResults(db: Executor, key: string, channels: ChannelResult[]): Promise<void> {
  await db.update(sentNotifications).set({ channels }).where(eq(sentNotifications.key, key));
}

export async function listHistory(db: Executor): Promise<SentNotification[]> {
  const rows = await db.select().from(sentNotifications).orderBy(desc(sentNotifications.sentAt), desc(sentNotifications.key)).limit(HISTORY_LIMIT);
  return rows.map((row) => ({ key: row.key, kind: row.kind, title: row.title, sentAt: row.sentAt.toISOString(), channels: row.channels }));
}
