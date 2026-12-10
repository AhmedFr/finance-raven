import { formatDay, formatEur } from "../format/format";
import type { Declaration, DeclarationProof } from "../control/control.types";
import type { JournalContext, JournalEvent } from "./journal.types";
import { diffFields, listFields } from "./diffFields";
import type { FieldDiff } from "./diffFields";
import { makeEvent } from "./makeEvent";
import { JOURNAL_NONE, PROOF_HASH_LENGTH } from "./journal.constants";

export function describeProof(proof: DeclarationProof | null): string {
  if (proof === null) return "Aucune";
  if (proof.kind === "reference") return proof.text;
  return `${proof.fileName} (${proof.sha256.slice(0, PROOF_HASH_LENGTH)})`;
}

function fieldsOf(before: Declaration | null, after: Declaration): FieldDiff[] {
  const contributions = (v: unknown) => (v === null ? "Non renseignées" : formatEur(Number(v)));
  return [
    { field: "CA déclaré", before: before?.declaredCa, after: after.declaredCa, show: (v) => formatEur(Number(v)) },
    { field: "Cotisations déclarées", before: before?.declaredContributions, after: after.declaredContributions, show: contributions },
    { field: "Déclarée le", before: before?.filedOn, after: after.filedOn, show: (v) => formatDay(String(v)) },
    { field: "Preuve", before: describeProof(before?.proof ?? null), after: describeProof(after.proof), show: (v) => String(v) },
  ];
}

export function declarationSavedEvent(
  ctx: JournalContext,
  before: Declaration | null,
  after: Declaration,
  periodLabel: string,
): JournalEvent | null {
  const fields = fieldsOf(before, after);
  const changes = before === null ? listFields(fields, JOURNAL_NONE) : diffFields(fields);
  if (changes.length === 0) return null;
  const verb = before === null ? "enregistrée" : "modifiée";
  const summary = `Déclaration ${verb} : ${periodLabel}, CA déclaré ${formatEur(after.declaredCa)}`;
  return makeEvent(ctx, "declaration_saved", summary, after.id, changes);
}

export function declarationDeletedEvent(ctx: JournalContext, declaration: Declaration, periodLabel: string): JournalEvent {
  const summary = `Déclaration supprimée : ${periodLabel}, CA déclaré ${formatEur(declaration.declaredCa)}`;
  return makeEvent(ctx, "declaration_deleted", summary, declaration.id);
}
