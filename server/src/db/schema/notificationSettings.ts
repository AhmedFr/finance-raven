import { sql } from "drizzle-orm";
import { check, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { NotificationPrefs } from "../../../../src/domain/notifications/notifications.types";

export const NOTIFICATION_SETTINGS_ID = "main";

export const notificationSettings = pgTable(
  "notification_settings",
  {
    id: text("id").primaryKey().default(NOTIFICATION_SETTINGS_ID),
    prefs: jsonb("prefs").$type<NotificationPrefs>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (t) => [check("notification_settings_single_row", sql`${t.id} = 'main'`)],
);
