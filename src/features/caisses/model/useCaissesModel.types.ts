import type { EnvelopeView, ProposalRequest, ReserveStatus, UnallocatedMoney } from "../../../domain/caisses";

export interface PendingRow {
  key: string;
  request: ProposalRequest;
  title: string;
  date: string;
  amount: number | null;
}

export interface CaissesModel {
  setUp: boolean;
  today: string;
  views: EnvelopeView[];
  balances: Record<string, number>;
  allocatedTotal: number;
  money: UnallocatedMoney;
  due: number;
  reserve: ReserveStatus | null;
  reserveLabel: string;
  pending: PendingRow[];
}
