import type { PaidFlags } from "../../model.types";
import type { Ledger } from "../../ledger/ledger.types";

const IR_MIN_SHARE = 0.5;

export function irYearsDue(ledger: Ledger, paid: PaidFlags, years: number[]): Array<{ year: number; amount: number }> {
  const out: Array<{ year: number; amount: number }> = [];
  for (const year of years) {
    if (paid.ir[String(year)]) continue;
    const amount = ledger.yearStats(year).entries
      .filter((e) => e.status === "recu")
      .reduce((sum, e) => sum + ledger.entryCalc(e).ir, 0);
    if (amount > IR_MIN_SHARE) out.push({ year, amount });
  }
  return out;
}
