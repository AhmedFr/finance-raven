import type { Envelope } from "../../../domain/caisses";
import { parseDecimal, roundCents, toInputText } from "../numbers";
import type { DraftResult, EnvelopeDraft } from "./EnvelopeForm.types";

export function emptyDraft(): EnvelopeDraft {
  return { label: "", kind: "epargne", goal: "", targetDate: "", accountId: "" };
}

export function draftFromEnvelope(envelope: Envelope): EnvelopeDraft {
  return {
    label: envelope.label,
    kind: envelope.kind,
    goal: toInputText(envelope.goal),
    targetDate: envelope.targetDate ?? "",
    accountId: envelope.accountId ?? "",
  };
}

export function draftToInput(draft: EnvelopeDraft): DraftResult {
  const label = draft.label.trim();
  if (label === "") return { ok: false, error: "Donne un nom à la caisse." };
  let goal: number | null = null;
  if (draft.goal.trim() !== "") {
    const parsed = parseDecimal(draft.goal);
    if (parsed === null || parsed < 0) return { ok: false, error: "L'objectif doit être un montant positif." };
    goal = roundCents(parsed);
  }
  return {
    ok: true,
    input: { label, kind: draft.kind, goal, targetDate: draft.targetDate === "" ? null : draft.targetDate, accountId: draft.accountId === "" ? null : draft.accountId },
  };
}
