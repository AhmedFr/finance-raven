import { fromCents, toCents } from "../caisses/cents";
import type { CaissesData } from "../caisses/caisses.types";
import type { SplitRunStep } from "../caisses/splitRun.types";
import { endOfMonthIso, monthIndexOfIso } from "../dates/dates";
import type { PlanCaisseMonth, PlanMonthState } from "./plan.types";

export interface CaisseMonths {
  caisses: Record<string, PlanCaisseMonth>;
  unallocated: number;
}

interface Movements {
  before: number;
  total: number;
  months: number[];
}

export function planCaisses(
  data: CaissesData,
  steps: SplitRunStep[],
  monthIndexes: number[],
  stateOf: (monthIndex: number) => PlanMonthState,
): CaisseMonths[] {
  const first = monthIndexes[0];
  const real = new Map<string, Movements>(
    data.envelopes.map((e) => [e.id, { before: 0, total: 0, months: monthIndexes.map(() => 0) }]),
  );
  for (const a of data.allocations) {
    const movements = real.get(a.envelopeId);
    if (!movements) continue;
    const cents = toCents(a.amount);
    const offset = monthIndexOfIso(a.date) - first;
    movements.total += cents;
    if (offset < 0) movements.before += cents;
    else if (offset < monthIndexes.length) movements.months[offset] += cents;
  }

  const running = new Map([...real].map(([id, m]) => [id, m.before]));
  let next = 0;
  const runCents = new Map<string, number>();

  return monthIndexes.map((index, offset) => {
    const state = stateOf(index);
    const end = endOfMonthIso(index);
    const added = new Map<string, number>();
    let unallocated = 0;
    while (next < steps.length && steps[next].date <= end) {
      const step = steps[next];
      next += 1;
      const inMonth = monthIndexOfIso(step.date) === index;
      for (const [id, amount] of Object.entries(step.amounts)) {
        const cents = toCents(amount);
        runCents.set(id, (runCents.get(id) ?? 0) + cents);
        if (inMonth) added.set(id, (added.get(id) ?? 0) + cents);
      }
      if (inMonth) unallocated += toCents(step.unallocated);
    }

    const caisses: Record<string, PlanCaisseMonth> = {};
    for (const [id, movements] of real) {
      running.set(id, (running.get(id) ?? 0) + movements.months[offset]);
      const planned = added.get(id) ?? 0;
      const ran = runCents.get(id) ?? 0;
      const entry =
        state === "past"
          ? { added: movements.months[offset], balance: running.get(id) ?? 0 }
          : state === "current"
            ? { added: movements.months[offset] + planned, balance: movements.total + ran }
            : { added: planned, balance: movements.total + ran };
      caisses[id] = { added: fromCents(entry.added), balance: fromCents(entry.balance) };
    }
    return { caisses, unallocated: fromCents(unallocated) };
  });
}
