import type { ProposalRequest } from "../../../domain/caisses";

export interface ProposalSubject {
  request: ProposalRequest;
  label: string;
  date: string;
  amount: number;
  fixedAccountId: string | null;
  entryId: string | null;
}

export interface EditableLine {
  envelopeId: string;
  label: string;
  amount: number;
}
