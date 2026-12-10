import type { DeclarationProof } from "../../../domain/control/control.types";
import { SHA_PREFIX_LENGTH } from "./declarations.constants";

export function proofSummary(proof: DeclarationProof | null): string {
  if (!proof) return "Aucune preuve";
  if (proof.kind === "reference") return `Référence : ${proof.text}`;
  return `${proof.fileName} (SHA-256 ${proof.sha256.slice(0, SHA_PREFIX_LENGTH)})`;
}
