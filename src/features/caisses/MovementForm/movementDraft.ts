import { parseDecimal, roundCents } from "../numbers";
import type { MovementDraft, MovementResult } from "./MovementForm.types";

export function draftToMovement(draft: MovementDraft): MovementResult {
  const amount = parseDecimal(draft.amount);
  if (amount === null || amount === 0) return { ok: false, error: "Indique un montant (il peut être négatif)." };
  if (draft.date === "") return { ok: false, error: "Indique la date du mouvement." };
  return { ok: true, input: { amount: roundCents(amount), date: draft.date, origin: draft.type } };
}
