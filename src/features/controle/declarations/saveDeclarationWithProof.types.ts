import type { Declaration, DeclarationInput } from "../../../domain/control/control.types";
import type { ProofMode } from "../../../data/control";

export interface SaveDeps {
  mode: ProofMode;
  save: (input: DeclarationInput) => Declaration;
}

export interface SaveRequest {
  input: DeclarationInput;
  file: File | null;
  existing: Declaration | null;
}
