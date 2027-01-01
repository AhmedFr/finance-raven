import { describe, expect, it } from "vitest";
import type { ExitYear } from "../../../domain/exit/exit.types";
import type { BasculeData } from "../../../domain/model.types";
import { makeProfile } from "../../../domain/testing/fixtures";
import { defaultBascule } from "../../../store/defaults";
import type { ExpensesData } from "../../../domain/expenses/expenses.types";
import { buildSimulationInput, defaultCharges } from "./simulationInput";
import type { SimulationModel } from "./simulationInput";

const year = (y: number, caTotal: number): ExitYear => ({
  year: y, caReal: caTotal, caPlanned: 0, caProjected: 0, caTotal, caServices: caTotal,
  cap: { kind: "services", globalCap: 77700, servicesCap: null }, ratio: 0, over: false, basis: "real", status: "no_risk", exitDate: null,
});

const model = (bascule: Partial<BasculeData> = {}, profile = makeProfile({ fiscalParts: 2, otherIncomeByYear: { "2027": 12000 } })): SimulationModel => ({
  profile, expenses: { purchases: [], subscriptions: [] },
  bascule: { ...defaultBascule(), ...bascule },
  calendar: { years: [year(2026, 30000), year(2027, 60000)], exitDate: null, exitBasis: null, keyDates: [] },
});

describe("buildSimulationInput", () => {
  it("falls back to calendar and profile values without a scenario", () => {
    const m = model({ charges: [{ id: "c1", year: 2027, label: "Logiciels", amount: 600 }, { id: "c2", year: 2026, label: "Autre", amount: 50 }, { id: "c3", year: 2027, label: "Matériel", amount: 400 }] });
    expect(buildSimulationInput(m, 2027)).toEqual({
      year: 2027, revenue: 60000, annualCharges: 1000, salaryShare: 0.5, dividendShare: 0.5,
      fiscalParts: 2, otherHouseholdIncome: 12000, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2,
    });
  });
  it("follows the versement libératoire option and rate of the profile", () => {
    const profile = makeProfile({ versementLiberatoire: true, rateOverrides: { vflRate: 1.7 } });
    expect(buildSimulationInput(model({}, profile), 2027)).toMatchObject({ microTax: "vfl", vflRate: 1.7 });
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

  describe("with expenses", () => {
    const expenses: ExpensesData = {
      purchases: [
        { id: "p1", date: "2027-03-10", label: "Ordinateur", amount: 1000, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
        { id: "p2", date: "2027-04-10", label: "Cinéma", amount: 50, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" },
        { id: "p3", date: "2026-04-10", label: "Autre année", amount: 70, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
      ],
      subscriptions: [
        { id: "s1", label: "Stockage", scope: "pro", categoryId: "logiciels-services", endDate: null, prices: [{ id: "x1", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }] },
        { id: "s2", label: "Streaming", scope: "perso", categoryId: "loisirs", endDate: null, prices: [{ id: "x2", from: "2026-01-01", amount: 15, currency: "EUR", period: "mensuel", planLabel: null }] },
      ],
    };
    const withExpenses = (bascule: Partial<BasculeData> = {}): SimulationModel => ({ ...model({ charges: [{ id: "c1", year: 2027, label: "Logiciels", amount: 600 }], ...bascule }), expenses });

    it("adds pro purchases and pro subscriptions to the default charges and ignores perso ones", () => {
      const charges = defaultCharges(withExpenses(), 2027);
      expect(charges.manual).toBe(600);
      expect(charges.pro).toEqual({ year: 2027, purchases: 1000, subscriptions: 120, total: 1120 });
      expect(charges.total).toBe(1720);
      expect(buildSimulationInput(withExpenses(), 2027).annualCharges).toBe(1720);
    });
    it("keeps the pro subscriptions in cents and the default total in whole euros, as the hint shows it", () => {
      const m: SimulationModel = {
        ...model(),
        expenses: {
          purchases: [],
          subscriptions: [{ id: "s", label: "Outil", scope: "pro", categoryId: "logiciels-services", endDate: null, prices: [{ id: "x", from: "2026-01-01", amount: 9.99, currency: "EUR", period: "mensuel", planLabel: null }] }],
        },
      };
      const charges = defaultCharges(m, 2027);
      expect(charges.total).toBe(120);
      expect(charges.pro.subscriptions).toBe(119.88);
      expect(buildSimulationInput(m, 2027).annualCharges).toBe(120);
    });
    it("gives a default total equal to the sum of the rounded parts of the hint", () => {
      const m: SimulationModel = {
        ...model(),
        bascule: { ...model().bascule, charges: [{ id: "c", year: 2027, label: "Assurance", amount: 600 }] },
        expenses: {
          purchases: [],
          subscriptions: [{ id: "s", label: "Outil", scope: "pro", categoryId: "logiciels-services", endDate: null, prices: [{ id: "x", from: "2026-01-01", amount: 188.99, currency: "EUR", period: "mensuel", planLabel: null }] }],
        },
      };
      const charges = defaultCharges(m, 2027);
      expect(charges.pro.total).toBe(2267.88);
      expect(charges.total).toBe(2868);
    });
    it("keeps the scenario override over the computed default", () => {
      const m = withExpenses({ scenarios: [{ year: 2027, revenueOverride: null, annualCharges: 250, salaryShare: 0.5, dividendShare: 0.5, fiscalParts: null, otherHouseholdIncome: null }] });
      expect(buildSimulationInput(m, 2027).annualCharges).toBe(250);
    });
  });
});
