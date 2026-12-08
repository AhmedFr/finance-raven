import { describe, expect, it } from "vitest";
import type { ExitYear } from "../../../domain/exit/exit.types";
import type { BasculeData } from "../../../domain/model.types";
import { makeProfile } from "../../../domain/testing/fixtures";
import { defaultBascule } from "../../../store/defaults";
import type { BasculeModel } from "../useBasculeModel.types";
import { buildSimulationInput } from "./simulationInput";

const year = (y: number, caTotal: number): ExitYear => ({
  year: y, caReal: caTotal, caPlanned: 0, caProjected: 0, caTotal, caServices: caTotal,
  cap: { kind: "services", globalCap: 77700, servicesCap: null }, ratio: 0, over: false, basis: "real", status: "no_risk", exitDate: null,
});

const model = (bascule: Partial<BasculeData> = {}, profile = makeProfile({ fiscalParts: 2, otherIncomeByYear: { "2027": 12000 } })): BasculeModel => ({
  today: "2026-10-09", profile, sources: [], entries: [], years: [2026, 2027], receipts: [],
  bascule: { ...defaultBascule(), ...bascule },
  calendar: { years: [year(2026, 30000), year(2027, 60000)], exitDate: null, exitBasis: null, keyDates: [] },
});

describe("buildSimulationInput", () => {
  it("falls back to calendar and profile values without a scenario", () => {
    const m = model({ charges: [{ id: "c1", year: 2027, label: "Logiciels", amount: 600 }, { id: "c2", year: 2026, label: "Autre", amount: 50 }, { id: "c3", year: 2027, label: "Matériel", amount: 400 }] });
    expect(buildSimulationInput(m, 2027)).toEqual({
      year: 2027, revenue: 60000, annualCharges: 1000, salaryShare: 0.5, dividendShare: 0.5,
      fiscalParts: 2, otherHouseholdIncome: 12000, microActivity: "bnc_ssi",
    });
  });
  it("uses zero when the year has no figures", () => {
    expect(buildSimulationInput(model(), 2031)).toMatchObject({ revenue: 0, annualCharges: 0, otherHouseholdIncome: 0 });
  });
  it("prefers scenario values when set, keeping null as fallback", () => {
    const m = model({
      scenarios: [{ year: 2026, revenueOverride: 90000, annualCharges: null, salaryShare: 0.3, dividendShare: 0.8, fiscalParts: 2.5, otherHouseholdIncome: 0 }],
    });
    expect(buildSimulationInput(m, 2026)).toMatchObject({
      revenue: 90000, annualCharges: 0, salaryShare: 0.3, dividendShare: 0.8, fiscalParts: 2.5, otherHouseholdIncome: 0,
    });
  });
});
