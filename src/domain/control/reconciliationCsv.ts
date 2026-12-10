import { toCsv } from "../../lib/csv";
import type { CsvCell } from "../../lib/csv";
import type { Entry, Source } from "../model.types";
import type { Account, Transaction } from "../statements/statements.types";
import { RECONCILIATION_HEADERS } from "./control.constants";

export function reconciliationCsv(entries: Entry[], transactions: Transaction[], sources: Source[], accounts: Account[]): string {
  const clientOf = new Map(sources.map((s) => [s.id, s.name]));
  const accountOf = new Map(accounts.map((a) => [a.id, a]));
  const txByEntry = new Map<string, Transaction>();
  for (const tx of transactions) if (tx.entryId !== null && !txByEntry.has(tx.entryId)) txByEntry.set(tx.entryId, tx);
  const rows: CsvCell[][] = [[...RECONCILIATION_HEADERS]];
  const received = entries.filter((e) => e.status === "recu").sort((a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label));
  for (const e of received) {
    const tx = txByEntry.get(e.id);
    const account = tx ? accountOf.get(tx.accountId) : undefined;
    const eur = e.eurReceived ?? (e.currency === "EUR" ? e.amount : null);
    rows.push([
      e.date, clientOf.get(e.sourceId) ?? "", e.label, eur, tx ? "Oui" : "Non",
      tx ? `${tx.rawLabel} ${tx.date}` : "", account ? `${account.bank} ${account.label}` : "",
    ]);
  }
  return toCsv(rows);
}
