import { fromMonthIndex, yearOf } from "../dates/dates";
import { eurOf } from "../ledger/ledger";
import { CA_KIND_ORDER } from "./dossier.constants";
import type { CaBreakdownInput, CaKind, CaRow } from "./dossier.types";
import type { Currency } from "../model.types";

export function caBreakdown({ entries, receipts, sources, profile }: CaBreakdownInput): CaRow[] {
  const names = new Map(sources.map((s) => [s.id, s.name]));
  const rows = new Map<string, CaRow>();
  const add = (year: number, sourceId: string, currency: Currency, kind: CaKind, amount: number, eur: number) => {
    const key = `${year}|${sourceId}|${currency}|${kind}`;
    const row = rows.get(key);
    if (row) {
      row.amount += amount;
      row.eur += eur;
    } else {
      rows.set(key, { year, sourceId, sourceName: names.get(sourceId) ?? sourceId, currency, kind, amount, eur });
    }
  };
  for (const e of entries) add(yearOf(e.date), e.sourceId, e.currency, e.status === "recu" ? "real" : "planned", e.amount, eurOf(e, profile));
  for (const r of receipts) add(fromMonthIndex(r.receiptMonthIndex).y, r.sourceId, r.currency, "projected", r.amount, r.eur);
  return [...rows.values()].sort(
    (a, b) =>
      a.year - b.year ||
      a.sourceName.localeCompare(b.sourceName, "fr") ||
      a.currency.localeCompare(b.currency) ||
      CA_KIND_ORDER.indexOf(a.kind) - CA_KIND_ORDER.indexOf(b.kind),
  );
}

export const caTotalOfYear = (rows: CaRow[], year: number): number =>
  rows.filter((r) => r.year === year).reduce((sum, r) => sum + r.eur, 0);

export const caYears = (rows: CaRow[]): number[] => [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
