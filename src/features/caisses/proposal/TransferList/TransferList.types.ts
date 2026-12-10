import type { ProposedTransfer } from "../../../../domain/caisses";

export interface TransferListProps {
  transfers: ProposedTransfer[];
  accountLabel: (id: string) => string;
}
