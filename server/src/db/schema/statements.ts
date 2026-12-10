import { index, integer, pgTable, text, boolean } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";

export const statements = pgTable(
  "statements",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull().references(() => accounts.id),
    readerId: text("reader_id").notNull(),
    fileName: text("file_name").notNull(),
    sha256: text("sha256").notNull(),
    periodStart: text("period_start").notNull(),
    periodEnd: text("period_end").notNull(),
    importedAt: text("imported_at").notNull(),
    transactionCount: integer("transaction_count").notNull(),
    hasFile: boolean("has_file").notNull(),
  },
  (t) => [index("statements_account_idx").on(t.accountId)],
);
