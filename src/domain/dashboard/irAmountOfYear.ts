import type { Ledger } from "../../domain/ledger/ledger.types";

export function irAmountOfYear(ledger: Ledger, year: number): number {
  return ledger.yearStats(year).entries
    .filter((e) => e.status === "recu")
    .reduce((sum, e) => sum + ledger.entryCalc(e).ir, 0);
}
