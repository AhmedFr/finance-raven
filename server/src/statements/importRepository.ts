import type { CommitImportRequest, CommitImportResponse } from "../../../src/instance/api/statementsContract";
import type { Db } from "../db/client";
import { balanceSnapshots, statements, transactions } from "../db/schema";
import { chunk } from "./chunk";
import { storeFile } from "./fileRepository";
import type { StoredFile } from "./fileRepository";
import { patchTransactions } from "./transactionPatchRepository";

export async function commitImport(
  db: Db,
  request: CommitImportRequest,
  file: StoredFile | null,
): Promise<CommitImportResponse> {
  return db.transaction(async (tx) => {
    await tx.insert(statements).values({ ...request.statement, hasFile: file !== null });
    if (file) await storeFile(tx, request.statement.id, file);
    let inserted = 0;
    for (const part of chunk(request.transactions)) {
      const rows = await tx
        .insert(transactions)
        .values(part)
        .onConflictDoNothing({ target: [transactions.accountId, transactions.fingerprint] })
        .returning({ id: transactions.id });
      inserted += rows.length;
    }
    for (const part of chunk(request.balances)) {
      await tx.insert(balanceSnapshots).values(part).onConflictDoNothing();
    }
    await patchTransactions(
      tx,
      request.transferLinks.map((l) => ({ id: l.transactionId, patch: { transferPairId: l.transferPairId } })),
    );
    return { inserted, skipped: request.transactions.length - inserted };
  });
}
