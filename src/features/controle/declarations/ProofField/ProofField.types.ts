import type { DeclarationProof } from "../../../../domain/control/control.types";
import type { DeclarationDraft, ProofChoice } from "../DeclarationForm/DeclarationForm.types";

export interface ProofFieldProps {
  draft: DeclarationDraft;
  existing: DeclarationProof | null;
  onChoice: (choice: ProofChoice) => void;
  onReference: (text: string) => void;
  onFile: (file: File | null) => void;
}
