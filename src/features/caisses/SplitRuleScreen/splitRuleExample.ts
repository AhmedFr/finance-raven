import { applySplit } from "../../../domain/caisses";
import type { Envelope, SplitRule } from "../../../domain/caisses";
import { parseDecimal } from "../numbers";
import type { ExampleResult } from "./SplitRuleScreen.types";

export function computeExample(grossText: string, rule: SplitRule, envelopes: Envelope[], balances: Record<string, number>): ExampleResult {
  const parsed = parseDecimal(grossText);
  const gross = parsed !== null && parsed > 0 ? parsed : 0;
  const result = applySplit({ gross, rule, envelopes, balances });
  const label = (id: string) => envelopes.find((e) => e.id === id)?.label ?? id;
  return {
    lines: result.lines.map((l) => ({ envelopeId: l.envelopeId, label: label(l.envelopeId), amount: l.amount, capped: l.capped, step: l.step })),
    unallocated: result.unallocated,
  };
}
