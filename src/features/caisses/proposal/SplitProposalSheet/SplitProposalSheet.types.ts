import type { CaissesData } from "../../../../domain/caisses";
import type { Account } from "../../../../domain/statements/statements.types";
import type { ProposalSubject } from "../proposal.types";

export interface SplitProposalSheetProps {
  subject: ProposalSubject;
  caisses: CaissesData;
  accounts: Account[];
  onClose: () => void;
  onDone: (message: string) => void;
}
