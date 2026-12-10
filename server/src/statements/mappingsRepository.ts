import { and, eq, ne } from "drizzle-orm";
import type { ColumnMapping } from "../../../src/domain/statements/statements.types";
import { columnMappings } from "../db/schema";
import type { Db } from "../db/client";
import type { Executor } from "./executor.types";
import { mappingFromRow, mappingToRow } from "./rowMappers";

export async function listMappings(db: Executor): Promise<ColumnMapping[]> {
  const rows = await db.select().from(columnMappings).orderBy(columnMappings.bank, columnMappings.id);
  return rows.map(mappingFromRow);
}

export async function saveMapping(db: Db, mapping: ColumnMapping): Promise<void> {
  const row = mappingToRow(mapping);
  await db.transaction(async (tx) => {
    await tx.delete(columnMappings).where(and(eq(columnMappings.bank, mapping.bank), ne(columnMappings.id, mapping.id)));
    await tx.insert(columnMappings).values(row).onConflictDoUpdate({ target: columnMappings.id, set: row });
  });
}
