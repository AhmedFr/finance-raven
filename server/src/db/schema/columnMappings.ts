import { index, jsonb, pgTable, text } from "drizzle-orm/pg-core";
import type { ColumnMapping } from "../../../../src/domain/statements/statements.types";

export const columnMappings = pgTable(
  "column_mappings",
  {
    id: text("id").primaryKey(),
    bank: text("bank").notNull(),
    updatedAt: text("updated_at").notNull(),
    config: jsonb("config").$type<Omit<ColumnMapping, "id" | "bank" | "updatedAt">>().notNull(),
  },
  (t) => [index("column_mappings_bank_idx").on(t.bank)],
);
