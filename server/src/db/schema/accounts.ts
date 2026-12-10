import { doublePrecision, pgTable, text } from "drizzle-orm/pg-core";

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  bank: text("bank").notNull(),
  label: text("label").notNull(),
  currency: text("currency").notNull(),
  scope: text("scope").notNull(),
  kind: text("kind").notNull(),
  openingDate: text("opening_date"),
  openingAmount: doublePrecision("opening_amount"),
});
