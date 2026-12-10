import { eq } from "drizzle-orm";
import type { TransactionPatch } from "../../../src/domain/statements/statements.types";
import { transactions } from "../db/schema";
import type { Executor } from "./executor.types";

export async function patchTransactions(db: Executor, patches: TransactionPatch[]): Promise<void> {
  for (const { id, patch } of patches) {
    if (Object.keys(patch).length === 0) continue;
    await db.update(transactions).set(patch).where(eq(transactions.id, id));
  }
}
