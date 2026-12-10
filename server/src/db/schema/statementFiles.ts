import { customType, integer, pgTable, text } from "drizzle-orm/pg-core";
import { statements } from "./statements";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

export const statementFiles = pgTable("statement_files", {
  statementId: text("statement_id")
    .primaryKey()
    .references(() => statements.id, { onDelete: "cascade" }),
  bytes: bytea("bytes").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  sha256: text("sha256").notNull(),
});
