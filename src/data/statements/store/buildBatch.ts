import type { ImportBatch, ImportFile, ImportPlan } from "../../../domain/statements/statements.types";

export function buildBatch(plan: ImportPlan, file: ImportFile | null): ImportBatch {
  return {
    statement: { ...plan.statement, hasFile: file !== null },
    transactions: plan.newTransactions,
    balances: plan.balances,
    transferLinks: plan.transferLinks,
    file,
  };
}
