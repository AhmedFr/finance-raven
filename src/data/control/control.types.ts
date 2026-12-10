import type { FileProof } from "../../domain/control/control.types";

export type ProofMode = "local" | "instance";

export interface StoreProofInput {
  mode: ProofMode;
  declarationId: string;
  file: File;
}

export type StoreProof = (input: StoreProofInput) => Promise<FileProof>;
