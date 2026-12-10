import { customType, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

export const declarationFiles = pgTable("declaration_files", {
  declarationId: text("declaration_id").primaryKey(),
  fileName: text("file_name").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  sha256: text("sha256").notNull(),
  bytes: bytea("bytes").notNull(),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull(),
});
