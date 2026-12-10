import type { Declaration, DeclarationInput, DeclarationRow } from "../../../../domain/control/control.types";
import { MAX_PROOF_FILE_BYTES } from "../../../../instance/api/declarationsContract";
import { proofMime } from "../../../../data/control";
import { PROOF_BAD_TYPE_MESSAGE, PROOF_TOO_LARGE_MESSAGE } from "../../../../data/control/control.constants";
import { toNullableNumber } from "../../../../lib/numbers";
import type { DeclarationDraft } from "./DeclarationForm.types";

export function initialDraft(row: DeclarationRow, today: string): DeclarationDraft {
  const d = row.declaration;
  if (!d) {
    return { declaredCa: String(Math.round(row.calculatedCa * 100) / 100), declaredContributions: "", filedOn: today, proofChoice: "none", reference: "", file: null };
  }
  return {
    declaredCa: String(d.declaredCa),
    declaredContributions: d.declaredContributions === null ? "" : String(d.declaredContributions),
    filedOn: d.filedOn,
    proofChoice: d.proof?.kind ?? "none",
    reference: d.proof?.kind === "reference" ? d.proof.text : "",
    file: null,
  };
}

export function fileError(file: File): string | null {
  if (file.size > MAX_PROOF_FILE_BYTES) return PROOF_TOO_LARGE_MESSAGE;
  if (!proofMime(file)) return PROOF_BAD_TYPE_MESSAGE;
  return null;
}

export type DraftResult = { input: DeclarationInput; file: File | null } | { error: string };

export function draftToInput(d: DeclarationDraft, existing: Declaration | null): DraftResult {
  const declaredCa = toNullableNumber(d.declaredCa);
  if (declaredCa === null || declaredCa < 0) return { error: "Indique le CA déclaré." };
  const contributionsRaw = d.declaredContributions.trim();
  const declaredContributions = contributionsRaw === "" ? null : toNullableNumber(contributionsRaw);
  if (contributionsRaw !== "" && (declaredContributions === null || declaredContributions < 0)) return { error: "Les cotisations déclarées doivent être un montant." };
  if (!d.filedOn) return { error: "Indique la date de déclaration." };
  const base = { periodKey: "", declaredCa, declaredContributions, filedOn: d.filedOn };
  if (d.proofChoice === "reference") {
    const text = d.reference.trim();
    if (!text) return { error: "Indique la référence de la preuve." };
    return { input: { ...base, proof: { kind: "reference", text } }, file: null };
  }
  if (d.proofChoice === "file") {
    if (d.file) {
      const error = fileError(d.file);
      if (error) return { error };
      return { input: { ...base, proof: null }, file: d.file };
    }
    if (existing?.proof?.kind === "file") return { input: { ...base, proof: existing.proof }, file: null };
    return { error: "Choisis un fichier." };
  }
  return { input: { ...base, proof: null }, file: null };
}
