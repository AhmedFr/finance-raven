import type { Transaction } from "../../../../domain/statements/statements.types";

export interface TransferCandidateView {
  transaction: Transaction;
  accountLabel: string;
}

export interface TransferSectionProps {
  paired: boolean;
  candidates: TransferCandidateView[];
  busy?: boolean;
  onUnpair: () => void;
  onPair: (transactionId: string) => void;
}
