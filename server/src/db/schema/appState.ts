import { sql } from "drizzle-orm";
import { check, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { AppState } from "../../../../src/store/appStore.types";

export const APP_STATE_ID = "main";

export const appState = pgTable(
  "app_state",
  {
    id: text("id").primaryKey().default(APP_STATE_ID),
    revision: integer("revision").notNull(),
    schemaVersion: integer("schema_version").notNull(),
    data: jsonb("data").$type<AppState>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("app_state_single_row", sql`${t.id} = 'main'`)],
);
