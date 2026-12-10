import type { Source } from "../model.types";
import type { Ledger } from "../ledger/ledger.types";
import { eurOf } from "../ledger/ledger";
import { ACTIVITY_PRESETS } from "../rules/rules.constants";
import { yearOf } from "../dates/dates";
import type { Account, Transaction } from "../statements/statements.types";
import type { LedgerRow } from "./control.types";

export interface LedgerRowsInput {
  ledger: Ledger;
  sources: Source[];
  transactions: Transaction[];
  accounts: Account[];
  year: number | null;
}

const cents = (x: number) => Math.round(x * 100) / 100;

export function ledgerRows({ ledger, sources, transactions, accounts, year }: LedgerRowsInput): LedgerRow[] {
  const profile = ledger.profile;
  const natureFallback = ACTIVITY_PRESETS[profile.activity].label;
  const clientOf = new Map(sources.map((s) => [s.id, s.name]));
  const accountOf = new Map(accounts.map((a) => [a.id, a]));
  const txByEntry = new Map<string, Transaction>();
  for (const tx of transactions) if (tx.entryId !== null && !txByEntry.has(tx.entryId)) txByEntry.set(tx.entryId, tx);
  return ledger.entries
    .filter((e) => e.status === "recu" && (year === null || yearOf(e.date) === year))
    .sort((a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label))
    .map((e): LedgerRow => {
      const tx = txByEntry.get(e.id);
      const account = tx ? accountOf.get(tx.accountId) : undefined;
      const bank = account ? ` (${account.bank} ${account.label})` : "";
      return {
        entryId: e.id,
        date: e.date,
        client: clientOf.get(e.sourceId) ?? "",
        nature: e.label.trim() === "" ? natureFallback : e.label,
        amountEur: cents(eurOf(e, profile)),
        paymentMethod: tx ? `Virement${bank}` : "Non rapproché",
        reference: tx ? `${tx.rawLabel} ${tx.date}` : e.id,
        originalAmount: e.amount,
        currency: e.currency,
      };
    });
}
