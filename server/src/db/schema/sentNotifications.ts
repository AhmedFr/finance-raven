import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { ChannelResult } from "../../../../src/instance/api/notificationsContract";

export const sentNotifications = pgTable("sent_notifications", {
  key: text("key").primaryKey(),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull(),
  channels: jsonb("channels").$type<ChannelResult[]>().notNull(),
});
