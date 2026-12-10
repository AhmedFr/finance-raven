import type { Allocation } from "../caisses/caisses.types";
import { formatDay, formatEur } from "../format/format";
import type { JournalContext, JournalEvent } from "./journal.types";
import { listFields } from "./diffFields";
import { makeEvent } from "./makeEvent";
import { JOURNAL_NONE } from "./journal.constants";

const nameOf = (names: Record<string, string>, id: string) => names[id] ?? id;

export function allocationsAddedEvent(
  ctx: JournalContext,
  allocations: Allocation[],
  envelopeNames: Record<string, string>,
): JournalEvent | null {
  if (allocations.length === 0) return null;
  const changes = listFields(
    allocations.map((a) => ({ field: nameOf(envelopeNames, a.envelopeId), before: null, after: a.amount, show: (v) => formatEur(Number(v)) })),
    JOURNAL_NONE,
  );
  const summary =
    allocations.length === 1
      ? `Affectation ajoutée : ${formatEur(allocations[0].amount)} vers ${nameOf(envelopeNames, allocations[0].envelopeId)}, le ${formatDay(allocations[0].date)}`
      : `${allocations.length} affectations ajoutées`;
  return makeEvent(ctx, "allocation_added", summary, allocations.length === 1 ? allocations[0].id : null, changes);
}

export function allocationRemovedEvent(ctx: JournalContext, allocation: Allocation, envelopeName: string): JournalEvent {
  const summary = `Affectation retirée : ${formatEur(allocation.amount)} de ${envelopeName}, le ${formatDay(allocation.date)}`;
  return makeEvent(ctx, "allocation_removed", summary, allocation.id);
}
