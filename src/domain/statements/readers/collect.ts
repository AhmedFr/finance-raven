import type { CsvTable, RecordOutcome, RowsDraft } from "./readers.types";

export function unsupportedWarning(code: string, count: number): string {
  const lines = count > 1 ? `${count} lignes ignorées` : "1 ligne ignorée";
  return `${lines} : devise ${code} non prise en charge.`;
}

export function unreadableWarning(count: number): string {
  const lines = count > 1 ? `${count} lignes ignorées` : "1 ligne ignorée";
  return `${lines} : date ou montant illisible.`;
}

export function emptyDraft(): RowsDraft {
  return { rows: [], warnings: [], unsupported: 0, periodStart: null, periodEnd: null, endBalances: null };
}

export function collectRecords(table: CsvTable, mapRecord: (record: string[]) => RecordOutcome): RowsDraft {
  const draft = emptyDraft();
  const unsupported = new Map<string, number>();
  let unreadable = 0;
  for (const record of table.records.slice(1)) {
    const outcome = mapRecord(record);
    if (outcome.kind === "row") draft.rows.push(outcome.row);
    else if (outcome.kind === "unreadable") unreadable += 1;
    else if (outcome.kind === "unsupported") {
      unsupported.set(outcome.code, (unsupported.get(outcome.code) ?? 0) + 1);
      draft.unsupported += 1;
    }
  }
  for (const [code, count] of unsupported) draft.warnings.push(unsupportedWarning(code, count));
  if (unreadable > 0) draft.warnings.push(unreadableWarning(unreadable));
  return draft;
}
