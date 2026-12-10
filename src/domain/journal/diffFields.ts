import type { JournalChange } from "./journal.types";

export interface FieldDiff {
  field: string;
  before: unknown;
  after: unknown;
  show: (value: unknown) => string;
}

export function diffFields(fields: FieldDiff[]): JournalChange[] {
  const changes: JournalChange[] = [];
  for (const { field, before, after, show } of fields) {
    if (before === after) continue;
    changes.push({ field, before: show(before), after: show(after) });
  }
  return changes;
}

export function listFields(fields: FieldDiff[], none: string): JournalChange[] {
  return fields.map(({ field, after, show }) => ({ field, before: none, after: show(after) }));
}
