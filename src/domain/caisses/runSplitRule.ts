import { applySplit } from "./applySplit";
import { fromCents, toCents } from "./cents";
import type { SplitRun, SplitRunInput, SplitRunStep } from "./splitRun.types";

const inEuros = (ids: string[], cents: Map<string, number>): Record<string, number> =>
  Object.fromEntries(ids.map((id) => [id, fromCents(cents.get(id) ?? 0)]));

export function runSplitRule({ receipts, rule, envelopes, balances }: SplitRunInput): SplitRun {
  const ids = envelopes.map((e) => e.id);
  const held = new Map(ids.map((id) => [id, toCents(balances[id] ?? 0)]));
  const given = new Map<string, number>();
  const goalDates: Record<string, string | null> = Object.fromEntries(ids.map((id) => [id, null]));
  const pendingGoals = new Map<string, number>();
  for (const e of envelopes) {
    if (e.goal !== null && e.goal > 0 && (held.get(e.id) ?? 0) < toCents(e.goal)) pendingGoals.set(e.id, toCents(e.goal));
  }

  let current = inEuros(ids, held);
  const steps: SplitRunStep[] = [];
  for (const receipt of [...receipts].sort((a, b) => a.date.localeCompare(b.date))) {
    const gross = fromCents(toCents(receipt.eur));
    const result = applySplit({ gross, rule, envelopes, balances: current });
    const amounts = new Map<string, number>();
    for (const line of result.lines) {
      const cents = toCents(line.amount);
      amounts.set(line.envelopeId, cents);
      held.set(line.envelopeId, (held.get(line.envelopeId) ?? 0) + cents);
      given.set(line.envelopeId, (given.get(line.envelopeId) ?? 0) + cents);
    }
    for (const [id, goal] of pendingGoals) {
      if ((held.get(id) ?? 0) < goal) continue;
      goalDates[id] = receipt.date;
      pendingGoals.delete(id);
    }
    current = inEuros(ids, held);
    steps.push({ date: receipt.date, gross, amounts: inEuros(ids, amounts), unallocated: result.unallocated, balances: current });
  }
  return { steps, balances: current, given: inEuros(ids, given), goalDates };
}
