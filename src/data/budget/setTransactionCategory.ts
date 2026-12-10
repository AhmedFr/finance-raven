import { manualCategoryPatch } from "../../domain/budget";
import { patchTransactions } from "./patchTransactions";

export async function setTransactionCategory(transactionId: string, categoryId: string | null): Promise<void> {
  await patchTransactions([manualCategoryPatch(transactionId, categoryId)]);
}
