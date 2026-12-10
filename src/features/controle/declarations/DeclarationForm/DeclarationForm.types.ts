import type { Declaration, DeclarationInput, DeclarationRow } from "../../../../domain/control/control.types";

export type ProofChoice = "none" | "file" | "reference";

export interface DeclarationDraft {
  declaredCa: string;
  declaredContributions: string;
  filedOn: string;
  proofChoice: ProofChoice;
  reference: string;
  file: File | null;
}

export interface DeclarationFormProps {
  row: DeclarationRow;
  today: string;
  onSubmit: (input: DeclarationInput, file: File | null) => Promise<string | null>;
  onDelete: (declaration: Declaration) => Promise<string | null>;
  onCancel: () => void;
}
