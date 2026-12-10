import type { Ledger } from "../ledger/ledger.types";
import { periodOf } from "../urssaf/urssaf";
import type { PeriodRef } from "../urssaf/urssaf.types";

export function periodReceivedCa(ledger: Ledger, period: Pick<PeriodRef, "key">): number {
  let total = 0;
  for (const e of ledger.entries) {
    if (e.status === "recu" && periodOf(e.date, ledger.profile).key === period.key) total += ledger.entryCalc(e).eur;
  }
  return total;
}
