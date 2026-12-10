import type { ControlData, Declaration, DeclarationInput } from "../domain/control/control.types";
import type { JournalEvent } from "../domain/journal/journal.types";
import { appendJournal } from "../domain/journal";

export function withEvents(control: ControlData, events: (JournalEvent | null)[]): ControlData {
  const recorded = events.filter((e): e is JournalEvent => e !== null);
  if (recorded.length === 0) return control;
  return { ...control, journal: appendJournal(control.journal, recorded) };
}

export function withDeclarationSaved(
  control: ControlData,
  input: DeclarationInput,
  newId: () => string,
  id?: string,
): { data: ControlData; declaration: Declaration; before: Declaration | null } {
  const before = control.declarations.find((d) => d.periodKey === input.periodKey) ?? null;
  const declaration: Declaration = { ...input, id: before?.id ?? id ?? newId() };
  const declarations = before
    ? control.declarations.map((d) => (d.id === before.id ? declaration : d))
    : [...control.declarations, declaration];
  return { data: { ...control, declarations }, declaration, before };
}

export function withDeclarationRemoved(
  control: ControlData,
  id: string,
): { data: ControlData; removed: Declaration | null } {
  const removed = control.declarations.find((d) => d.id === id) ?? null;
  if (!removed) return { data: control, removed: null };
  return { data: { ...control, declarations: control.declarations.filter((d) => d.id !== id) }, removed };
}
