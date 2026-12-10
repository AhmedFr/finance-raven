import type { Allocation, Envelope } from "../domain/caisses/caisses.types";
import type { CategoryRule } from "../domain/budget/budget.types";
import type { Entry, Source } from "../domain/model.types";
import type { ControlData, Declaration } from "../domain/control/control.types";
import type { JournalContext } from "../domain/journal/journal.types";
import type { AppData } from "./appStore.types";
import { urssafPeriodLabel } from "../domain/dashboard/periodLabel";
import { createLedger } from "../domain/ledger/ledger";
import { listPeriods } from "../domain/urssaf/urssaf";
import {
  allocationRemovedEvent, allocationsAddedEvent, declarationDeletedEvent, declarationSavedEvent, entryCreatedEvent,
  entryDeletedEvent, entryEditedEvent, ruleCreatedEvent, ruleDeletedEvent, ruleEditedEvent,
} from "../domain/journal";
import { newId } from "../lib/newId";
import { withEvents } from "./controlOps";

type Snapshot = Pick<AppData, "profile" | "sources" | "entries" | "budget" | "caisses" | "control">;

export const journalContext = (): JournalContext => ({ id: newId(), at: new Date().toISOString() });

const names = (items: { id: string; label: string }[]): Record<string, string> =>
  Object.fromEntries(items.map((i) => [i.id, i.label]));
const sourceNames = (sources: Source[]): Record<string, string> => Object.fromEntries(sources.map((s) => [s.id, s.name]));
const clientOf = (sources: Source[], entry: Entry): string => sourceNames(sources)[entry.sourceId] ?? "";

export const journalEntryCreated = (s: Snapshot, entry: Entry): ControlData =>
  withEvents(s.control, [entryCreatedEvent(journalContext(), entry, clientOf(s.sources, entry))]);

export const journalEntryEdited = (s: Snapshot, before: Entry, after: Entry): ControlData =>
  withEvents(s.control, [entryEditedEvent(journalContext(), before, after, sourceNames(s.sources))]);

export const journalEntryDeleted = (s: Snapshot, entry: Entry): ControlData =>
  withEvents(s.control, [entryDeletedEvent(journalContext(), entry, clientOf(s.sources, entry))]);

export const journalAllocationsAdded = (s: Snapshot, added: Allocation[]): ControlData =>
  withEvents(s.control, [allocationsAddedEvent(journalContext(), added, names(s.caisses.envelopes))]);

export const journalAllocationRemoved = (s: Snapshot, allocation: Allocation): ControlData => {
  const envelope: Envelope | undefined = s.caisses.envelopes.find((e) => e.id === allocation.envelopeId);
  return withEvents(s.control, [allocationRemovedEvent(journalContext(), allocation, envelope?.label ?? "")]);
};

const categoryNames = (s: Snapshot) => names(s.budget.categories);

export const journalRuleCreated = (s: Snapshot, rule: CategoryRule): ControlData =>
  withEvents(s.control, [ruleCreatedEvent(journalContext(), rule, categoryNames(s)[rule.categoryId] ?? "")]);

export const journalRuleEdited = (s: Snapshot, before: CategoryRule, after: CategoryRule): ControlData =>
  withEvents(s.control, [ruleEditedEvent(journalContext(), before, after, categoryNames(s))]);

export const journalRuleDeleted = (s: Snapshot, rule: CategoryRule): ControlData =>
  withEvents(s.control, [ruleDeletedEvent(journalContext(), rule, categoryNames(s)[rule.categoryId] ?? "")]);

export function periodLabelOf(s: Snapshot, periodKey: string): string {
  const period = listPeriods(createLedger(s.profile, s.entries)).find((p) => p.key === periodKey);
  return period ? urssafPeriodLabel(period, s.profile.creationDate) : periodKey;
}

export const journalDeclarationSaved = (s: Snapshot, control: ControlData, before: Declaration | null, after: Declaration): ControlData =>
  withEvents(control, [declarationSavedEvent(journalContext(), before, after, periodLabelOf(s, after.periodKey))]);

export const journalDeclarationDeleted = (s: Snapshot, control: ControlData, declaration: Declaration): ControlData =>
  withEvents(control, [declarationDeletedEvent(journalContext(), declaration, periodLabelOf(s, declaration.periodKey))]);
