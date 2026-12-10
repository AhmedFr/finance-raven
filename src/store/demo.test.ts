import { describe, expect, it } from "vitest";
import { undeclaredActivities } from "../domain/activities/activities";
import { defaultCaisses } from "../domain/caisses";
import { monthIndexOfIso } from "../domain/dates/dates";
import { periodReceivedCa } from "../domain/control";
import { createLedger } from "../domain/ledger/ledger";
import { listPeriods } from "../domain/urssaf/urssaf";
import { buildDemoData } from "./demo";
import { buildDemoPatrimoine } from "./demoPatrimoine";
import { buildDemoExpenses } from "./demoExpenses";

describe("buildDemoData", () => {
  const data = buildDemoData("2026-10-09");

  it("adds the generic bascule demo", () => {
    expect(data.bascule.activities.map((a) => a.label)).toEqual(["Développement web", "Formation", "Location de matériel"]);
    expect(data.bascule.charges).toEqual([{ id: "demo-charge-software", year: 2026, label: "Logiciels", amount: 600 }]);
    expect(data.bascule.accountantMeetingDate).toBe("2027-03-20");
    const acme = data.bascule.projections.find((p) => p.sourceId === "demo-acme");
    expect(acme?.lagMonths).toBe(1);
    expect(acme?.segments.map((s) => [s.to, s.monthlyAmount])).toEqual([["2027-02-10", 5200], [null, 7800]]);
    expect(acme?.segments[1].from).toBe("2027-02-11");
  });

  it("references only demo sources", () => {
    const ids = new Set(data.sources.map((s) => s.id));
    const refs = [...data.bascule.projections.map((p) => p.sourceId), ...data.bascule.activities.flatMap((a) => a.sourceIds)];
    expect(refs.every((id) => ids.has(id))).toBe(true);
  });

  it("has no undeclared activity with linked sources", () => {
    expect(undeclaredActivities(data.bascule.activities)).toEqual([]);
  });

  it("starts with default caisses", () => {
    expect(data.caisses).toEqual(defaultCaisses());
  });

  it("includes two demo assets with their history", () => {
    expect(data.patrimoine).toEqual(buildDemoPatrimoine("2026-10-09"));
    expect(data.patrimoine.assets.map((a) => [a.label, a.kind])).toEqual([["Appartement", "immobilier"], ["Assurance vie", "placement"]]);
    expect(data.patrimoine.assets[0].valueHistory.map((v) => [v.date, v.amount])).toEqual([["2025-01-01", 180000], ["2026-01-01", 185000]]);
    expect(data.patrimoine.assets[1].valueHistory.map((v) => [v.date, v.amount])).toEqual([["2026-04-01", 12000], ["2026-10-01", 13500]]);
  });

  it("includes demo expenses", () => {
    expect(data.expenses).toEqual(buildDemoExpenses("2026-10-09"));
  });
});

describe("buildDemoExpenses", () => {
  const scheduled = (today: string) => {
    const cloud = buildDemoExpenses(today).subscriptions.find((s) => s.label === "Stockage cloud");
    return cloud?.prices.map((p) => [p.from, p.amount, p.planLabel]);
  };

  it("schedules the cloud price change on the first day of next month", () => {
    expect(scheduled("2026-10-09")).toEqual([["2025-10-01", 10, "200 Go"], ["2026-11-01", 20, "2 To"]]);
  });

  it("rolls over to January next year in December", () => {
    expect(scheduled("2026-12-10")).toEqual([["2025-12-01", 10, "200 Go"], ["2027-01-01", 20, "2 To"]]);
  });

  it("has pro and perso purchases and subscriptions, none dated after today", () => {
    for (const today of ["2026-10-01", "2026-10-09", "2026-12-31", "2027-01-02"]) {
      const { purchases, subscriptions } = buildDemoExpenses(today);
      expect(purchases.filter((p) => p.scope === "pro").length).toBeGreaterThanOrEqual(3);
      expect(purchases.filter((p) => p.scope === "perso").length).toBeGreaterThanOrEqual(2);
      expect(purchases.every((p) => p.date <= today)).toBe(true);
      expect(new Set(subscriptions.map((s) => s.scope))).toEqual(new Set(["pro", "perso"]));
      expect(subscriptions.every((s) => s.id.startsWith("demo-") && s.prices.length > 0)).toBe(true);
    }
  });

  it("ends the streaming plan at the end of next month", () => {
    const stream = buildDemoExpenses("2026-12-10").subscriptions.find((s) => s.scope === "perso" && s.endDate);
    expect(stream?.endDate).toBe("2027-01-31");
  });
});

describe("demo budget", () => {
  it("has targets, a debt and repayments before today", () => {
    const { budget } = buildDemoData("2026-12-10");
    expect(budget.categories.find((c) => c.id === "courses")?.monthlyTarget).toBe(400);
    expect(budget.debts).toHaveLength(1);
    const debt = budget.debts[0];
    expect(debt.startDate).toBe("2024-01-01");
    expect(debt.repayments[0].date).toBe("2024-02-05");
    expect(debt.repayments.at(-1)?.date).toBe("2026-11-05");
    expect(debt.repayments).toHaveLength(34);
  });
});

describe("demo control", () => {
  it("has two declarations on the two oldest closed periods and an empty journal", () => {
    const { control, entries, profile } = buildDemoData("2026-12-10");
    const ledger = createLedger(profile, entries);
    const closed = listPeriods(ledger).filter((p) => p.endI < monthIndexOfIso("2026-12-10"));
    expect(control.declarations.map((d) => d.periodKey)).toEqual(closed.slice(0, 2).map((p) => p.key));
    const [exact, gap] = control.declarations;
    expect(exact.declaredCa).toBe(periodReceivedCa(ledger, closed[0]));
    expect(exact.proof).toEqual({ kind: "reference", text: "Accusé de réception URSSAF" });
    expect(gap.declaredCa).toBe(periodReceivedCa(ledger, closed[1]) + 50);
    expect(gap.proof).toBeNull();
    expect(control.journal).toEqual({ events: [], dropped: 0 });
  });
});
