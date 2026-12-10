import { patchTransactions } from "./patchTransactions";

export async function unlinkExpense(transactionId: string): Promise<void> {
  await patchTransactions([{ id: transactionId, patch: { expenseRef: null } }]);
}
