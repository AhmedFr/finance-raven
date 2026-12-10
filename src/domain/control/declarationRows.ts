import type { Ledger } from "../ledger/ledger.types";
import { monthIndexOfIso } from "../dates/dates";
import { listPeriods } from "../urssaf/urssaf";
import type { Declaration, DeclarationRow } from "./control.types";
import { DECLARATION_TOLERANCE_EUR } from "./control.constants";
import { periodReceivedCa } from "./periodReceivedCa";

const cents = (x: number) => Math.round(x * 100) / 100;

export function declarationRows(ledger: Ledger, declarations: Declaration[], today: string): DeclarationRow[] {
  const todayI = monthIndexOfIso(today);
  const byPeriod = new Map(declarations.map((d) => [d.periodKey, d]));
  return listPeriods(ledger).map((period): DeclarationRow => {
    const calculatedCa = cents(periodReceivedCa(ledger, period));
    const declaration = byPeriod.get(period.key) ?? null;
    const difference = declaration ? cents(declaration.declaredCa - calculatedCa) : null;
    let status: DeclarationRow["status"];
    if (period.endI >= todayI) status = "not_due";
    else if (declaration === null || difference === null) status = "missing";
    else status = Math.abs(declaration.declaredCa - calculatedCa) <= DECLARATION_TOLERANCE_EUR ? "ok" : "difference";
    return { period, calculatedCa, declaration, difference, status };
  });
}
