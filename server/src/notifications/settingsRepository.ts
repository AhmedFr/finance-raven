import { eq } from "drizzle-orm";
import type { Executor } from "../statements/executor.types";
import { NOTIFICATION_SETTINGS_ID, notificationSettings } from "../db/schema";
import { DEFAULT_NOTIFICATION_PREFS } from "../shared";
import type { NotificationPrefs } from "../shared";

export async function readPrefs(db: Executor): Promise<NotificationPrefs> {
  const [row] = await db.select().from(notificationSettings).where(eq(notificationSettings.id, NOTIFICATION_SETTINGS_ID));
  return row ? { ...DEFAULT_NOTIFICATION_PREFS, ...row.prefs } : DEFAULT_NOTIFICATION_PREFS;
}

export async function writePrefs(db: Executor, prefs: NotificationPrefs, now: Date): Promise<void> {
  const values = { prefs, updatedAt: now };
  await db
    .insert(notificationSettings)
    .values({ id: NOTIFICATION_SETTINGS_ID, ...values })
    .onConflictDoUpdate({ target: notificationSettings.id, set: values });
}
