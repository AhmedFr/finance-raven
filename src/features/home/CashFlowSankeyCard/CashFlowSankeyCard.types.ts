import type { Ledger } from "../../../domain/ledger/ledger.types";

export interface CashFlowSankeyCardProps {
  year: number;
  ledger: Ledger;
}
