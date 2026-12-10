import type { Transaction } from "../../../../domain/statements/statements.types";

export interface TransactionRowProps {
  transaction: Transaction;
  accountLabel: string;
  onOpen: () => void;
}
