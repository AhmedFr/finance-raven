import type { Entry, Profile } from "../domain/model.types";
import type { ControlData, Declaration } from "../domain/control/control.types";
import { addDaysIso, monthIndexOfIso } from "../domain/dates/dates";
import { defaultControl, periodReceivedCa } from "../domain/control";
import { createLedger } from "../domain/ledger/ledger";
import { listPeriods } from "../domain/urssaf/urssaf";

const DEMO_GAP_EUR = 50;
const DEMO_REFERENCE = "Accusé de réception URSSAF";

export function buildDemoControl(today: string, profile: Profile, entries: Entry[]): ControlData {
  const ledger = createLedger(profile, entries);
  const closed = listPeriods(ledger).filter((p) => p.endI < monthIndexOfIso(today)).slice(0, 2);
  const declarations: Declaration[] = closed.map((period, i) => ({
    id: `demo-declaration-${period.key}`,
    periodKey: period.key,
    declaredCa: periodReceivedCa(ledger, period) + (i === 1 ? DEMO_GAP_EUR : 0),
    declaredContributions: null,
    filedOn: addDaysIso(period.due, -5),
    proof: i === 0 ? { kind: "reference", text: DEMO_REFERENCE } : null,
  }));
  return { ...defaultControl(), declarations };
}
