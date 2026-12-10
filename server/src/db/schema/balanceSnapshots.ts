import { doublePrecision, index, pgTable, text } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";

export const balanceSnapshots = pgTable(
  "balance_snapshots",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull().references(() => accounts.id),
    statementId: text("statement_id"),
    date: text("date").notNull(),
    amount: doublePrecision("amount").notNull(),
    source: text("source").notNull(),
  },
  (t) => [index("balance_snapshots_account_idx").on(t.accountId)],
);
