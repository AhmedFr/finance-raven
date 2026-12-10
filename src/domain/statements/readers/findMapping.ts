import { normalizeHeader } from "../text";
import type { ColumnMapping } from "../statements.types";

export function mappingColumnNames(mapping: ColumnMapping): string[] {
  const { columns } = mapping;
  const names = [
    columns.date,
    columns.amount,
    columns.debit,
    columns.credit,
    columns.label,
    columns.counterparty,
    columns.balance,
    columns.currency,
  ];
  return names.filter((name): name is string => name !== null && name.trim() !== "");
}

function hasAmountSource(mapping: ColumnMapping): boolean {
  const { amount, debit, credit } = mapping.columns;
  return Boolean(amount) || Boolean(debit) || Boolean(credit);
}

export function missingColumns(headers: string[], mapping: ColumnMapping): string[] {
  const available = new Set(headers.map(normalizeHeader));
  return mappingColumnNames(mapping).filter((name) => !available.has(normalizeHeader(name)));
}

export function findMapping(headers: string[], mappings: ColumnMapping[]): ColumnMapping | null {
  const candidates = mappings
    .filter((mapping) => hasAmountSource(mapping) && missingColumns(headers, mapping).length === 0)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return candidates[0] ?? null;
}
