import { toCents } from "../caisses/cents";
import type { Allocation, Envelope } from "../caisses/caisses.types";
import type { SplitRun } from "../caisses/splitRun.types";
import { monthIndexOfIso } from "../dates/dates";
import type { PlanGoal } from "./plan.types";

export interface PlanGoalsInput {
  envelopes: Envelope[];
  allocations: Allocation[];
  run: SplitRun;
  year: number;
  today: string;
}

const balanceBefore = (allocations: Allocation[], date: string) =>
  allocations.reduce((sum, a) => (a.date < date ? sum + toCents(a.amount) : sum), 0);

function reachedSince(allocations: Allocation[], goal: number): string | null {
  let balance = 0;
  let since: string | null = null;
  for (const a of allocations) {
    balance += toCents(a.amount);
    if (balance < goal) since = null;
    else since ??= a.date;
  }
  return since;
}

export function planGoals({ envelopes, allocations, run, year, today }: PlanGoalsInput): PlanGoal[] {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  const byDate = [...allocations].sort((a, b) => a.date.localeCompare(b.date));
  const goals: PlanGoal[] = [];

  for (const envelope of envelopes) {
    if (envelope.goal === null || envelope.goal <= 0) continue;
    const goal = toCents(envelope.goal);
    const own = byDate.filter((a) => a.envelopeId === envelope.id);
    const known = end < today ? own.filter((a) => a.date <= end) : own;

    let startBalance = balanceBefore(own, start);
    if (start > today) {
      startBalance = balanceBefore(own, "9999-12-31");
      for (const step of run.steps) {
        if (step.date < start) startBalance += toCents(step.amounts[envelope.id] ?? 0);
      }
    }

    const realDate = reachedSince(known, goal);
    const date = realDate ?? (end >= today ? (run.goalDates[envelope.id] ?? null) : null);
    goals.push({
      envelopeId: envelope.id,
      label: envelope.label,
      goal: envelope.goal,
      reachedMonthIndex: date !== null && date <= end ? monthIndexOfIso(date) : null,
      alreadyReached: startBalance >= goal,
    });
  }
  return goals;
}
