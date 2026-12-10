import type { Entry } from "../../../domain/model.types";
import type { Transaction } from "../../../domain/statements/statements.types";

export interface ReconciliationBlockProps {
  entries: Entry[];
  transactions: Transaction[];
  ready: boolean;
}
