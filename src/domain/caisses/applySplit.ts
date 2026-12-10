import type { SplitInput, SplitLine, SplitResult, SplitStep } from "./caisses.types";
import { fromCents, toCents } from "./cents";
import { distributeRemainder } from "./remainderShares";

const clampPercent = (p: number) => (Number.isFinite(p) ? Math.min(100, Math.max(0, p)) : 0);

interface Gift {
  envelopeId: string;
  amount: number;
  capped: boolean;
}

function stepGifts(step: SplitStep, G: number, R: number, input: SplitInput, given: Record<string, number>): Gift[] {
  const known = new Set(input.envelopes.map((e) => e.id));
  if (step.kind === "percent_of_gross") {
    if (!known.has(step.envelopeId)) return [];
    const amount = Math.min(R, Math.round((G * clampPercent(step.percent)) / 100));
    given[step.envelopeId] = (given[step.envelopeId] ?? 0) + amount;
    return [{ envelopeId: step.envelopeId, amount, capped: false }];
  }
  if (step.kind === "fixed") {
    if (!known.has(step.envelopeId)) return [];
    const amount = Math.min(R, Math.max(0, toCents(step.amount)));
    given[step.envelopeId] = (given[step.envelopeId] ?? 0) + amount;
    return [{ envelopeId: step.envelopeId, amount, capped: false }];
  }
  return distributeRemainder(R, step.shares, input.envelopes, input.balances, given);
}

export function applySplit(input: SplitInput): SplitResult {
  const G = toCents(input.gross);
  if (G <= 0) return { gross: input.gross, lines: [], unallocated: input.gross };
  const given: Record<string, number> = {};
  const lines = new Map<string, { line: SplitLine; cents: number }>();
  let R = G;
  for (const step of input.rule.steps) {
    const gifts = stepGifts(step, G, R, input, given);
    for (const gift of gifts) {
      R -= gift.amount;
      const existing = lines.get(gift.envelopeId);
      if (existing) {
        existing.cents += gift.amount;
        existing.line.capped = existing.line.capped || gift.capped;
      } else {
        lines.set(gift.envelopeId, {
          line: { envelopeId: gift.envelopeId, amount: 0, step: step.kind, capped: gift.capped },
          cents: gift.amount,
        });
      }
    }
  }
  const result = [...lines.values()].map(({ line, cents }) => ({ ...line, amount: fromCents(cents) }));
  return { gross: input.gross, lines: result, unallocated: fromCents(R) };
}
