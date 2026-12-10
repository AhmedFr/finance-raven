import { doublePrecision, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

export const ecbRates = pgTable(
  "ecb_rates",
  {
    date: text("date").notNull(),
    currency: text("currency").notNull(),
    perEur: doublePrecision("per_eur").notNull(),
  },
  (t) => [primaryKey({ columns: [t.date, t.currency] })],
);
