import { doublePrecision, index, pgTable, text, unique } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";

export const transactions = pgTable(
  "transactions",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull().references(() => accounts.id),
    statementId: text("statement_id"),
    date: text("date").notNull(),
    amount: doublePrecision("amount").notNull(),
    currency: text("currency").notNull(),
    rawLabel: text("raw_label").notNull(),
    counterparty: text("counterparty"),
    fingerprint: text("fingerprint").notNull(),
    categoryId: text("category_id"),
    categoryRuleId: text("category_rule_id"),
    transferPairId: text("transfer_pair_id"),
    entryId: text("entry_id"),
    taxPaymentRef: text("tax_payment_ref"),
    expenseRef: text("expense_ref"),
  },
  (t) => [
    unique("transactions_account_fingerprint_unique").on(t.accountId, t.fingerprint),
    index("transactions_date_idx").on(t.date),
  ],
);
