import { isValidAssetValue } from "../../../domain/assets";
import { parseDecimal, roundCents } from "../../caisses/numbers";
import type { ValueDraft, ValueResult } from "./types";

export function draftToValue(draft: ValueDraft): ValueResult {
  const amount = parseDecimal(draft.amount);
  if (amount === null || amount < 0) return { ok: false, error: "Indique un montant positif ou nul." };
  const input = { date: draft.date, amount: roundCents(amount) };
  if (!isValidAssetValue(input)) return { ok: false, error: "Indique une date valide." };
  return { ok: true, input };
}
