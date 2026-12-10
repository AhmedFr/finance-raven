import type { ProposalRequest } from "../../../../domain/caisses";

export interface ProposalSessionProps {
  request: ProposalRequest;
  onClose: () => void;
  onDone: (message: string) => void;
}
