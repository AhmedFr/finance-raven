import type { DecimalSeparator } from "../statements.types";
import type { CsvTable } from "./readers.types";

export function columnIndex(norm: string[], synonyms: string[]): number {
  for (const synonym of synonyms) {
    const index = norm.indexOf(synonym);
    if (index >= 0) return index;
  }
  return -1;
}

export function cell(record: string[], index: number): string {
  return index < 0 ? "" : (record[index] ?? "").trim();
}

export function hasColumn(norm: string[], synonyms: string[]): boolean {
  return columnIndex(norm, synonyms) >= 0;
}

export function decimalFor(table: CsvTable): DecimalSeparator {
  return table.delimiter === ";" ? "," : ".";
}
