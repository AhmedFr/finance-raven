import { reserveEnvelope } from "../../../domain/caisses";
import type { Envelope, SplitRule } from "../../../domain/caisses";
import { parseDecimal } from "../numbers";
import type { ReserveApplyState } from "../ReserveSuggestionCard/ReserveSuggestionCard.types";
import { ruleToDraft } from "./splitRuleDraft";
import type { RuleDraft } from "./SplitRuleScreen.types";

const holds = (draft: RuleDraft, percent: number) => draft.reserveEnvelopeId !== "" && parseDecimal(draft.reservePercent) === percent;

export function reserveApplyState(percent: number, draft: RuleDraft, rule: SplitRule, envelopes: Envelope[]): ReserveApplyState {
  if (holds(draft, percent)) {
    const saved = ruleToDraft(rule);
    return holds(saved, percent) && saved.reserveEnvelopeId === draft.reserveEnvelopeId ? "saved" : "to_save";
  }
  return draft.reserveEnvelopeId === "" && reserveEnvelope(envelopes) === null ? "no_envelope" : "available";
}

export function reservePatch(percent: number, draft: RuleDraft, envelopes: Envelope[]): Partial<RuleDraft> {
  return {
    reserveEnvelopeId: draft.reserveEnvelopeId || (reserveEnvelope(envelopes)?.id ?? ""),
    reservePercent: String(percent),
  };
}
