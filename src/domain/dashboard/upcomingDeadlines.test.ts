import { describe, expect, it } from "vitest";
import type { UpcomingChange } from "../expenses/expenses.types";
import type { KeyDate } from "../exit/exit.types";
import type { UrssafPeriod } from "../urssaf/urssaf.types";
import { upcomingDeadlines } from "./upcomingDeadlines";
import { urssafPeriodLabel } from "./periodLabel";
import type { DeadlinesInput } from "./dashboard.types";

const period = (over: Partial<UrssafPeriod> = {}): UrssafPeriod => ({
  key: "m24322-24324", startI: 2026 * 12 + 9, endI: 2026 * 12 + 9, first: false, due: "2026-11-30",
  amount: 300, amountRecu: 300, ca: 1500, count: 2, plannedCount: 0, ...over,
});

const keyDate = (over: Partial<KeyDate> = {}): KeyDate => ({
  id: "k1", kind: "accountant", date: "2026-12-20", title: "Rendez-vous comptable", detail: "Prépare tes chiffres.", tone: "neutral", ...over,
});

const base: DeadlinesInput = {
  today: "2026-12-10", horizonDays: 60, urssafPeriods: [], paid: { urssaf: {}, ir: {}, cfe: {} },
  irYears: [], versementLiberatoire: false, keyDates: [], subscriptionChanges: [],
};

const priceChange: UpcomingChange = {
  kind: "price", subscriptionId: "s1", label: "Outil Test", date: "2026-12-31", effectiveDate: "2026-12-31",
  previous: null, next: { id: "p2", from: "2026-12-31", amount: 24, currency: "EUR", period: "mensuel", planLabel: null },
};

const cancel: UpcomingChange = {
  kind: "cancel", subscriptionId: "s2", label: "Service Test", date: "2027-01-10", effectiveDate: "2027-01-11", previous: null,
};

describe("urssaf deadlines", () => {
  it("lists a period due in the window with its label and amount", () => {
    const p = period({ due: "2026-12-31", startI: 2026 * 12 + 10, endI: 2026 * 12 + 10 });
    const [d] = upcomingDeadlines({ ...base, urssafPeriods: [p] });
    expect(d).toMatchObject({ id: "urssaf-m24322-24324", kind: "urssaf", date: "2026-12-31", amount: 300, overdue: false, title: "URSSAF nov. 2026" });
  });

  it("keeps an overdue period with overdue true", () => {
    const [d] = upcomingDeadlines({ ...base, urssafPeriods: [period()] });
    expect(d).toMatchObject({ date: "2026-11-30", overdue: true, title: "URSSAF oct. 2026" });
  });

  it("skips paid periods, zero amounts and periods beyond the horizon", () => {
    const paid = { urssaf: { a: true }, ir: {}, cfe: {} };
    const periods = [period({ key: "a" }), period({ key: "b", amount: 0 }), period({ key: "c", due: "2027-06-30" })];
    expect(upcomingDeadlines({ ...base, paid, urssafPeriods: periods })).toEqual([]);
  });

  it("includes a period due today and one due on the last horizon day", () => {
    const periods = [period({ key: "t", due: "2026-12-10" }), period({ key: "e", due: "2027-02-08" }), period({ key: "x", due: "2027-02-09" })];
    const keys = upcomingDeadlines({ ...base, urssafPeriods: periods }).map((d) => d.id);
    expect(keys).toEqual(["urssaf-t", "urssaf-e"]);
  });

  it("labels the first period from the creation date and quarters as a range", () => {
    const first = period({ first: true, startI: 2026 * 12 + 8, endI: 2026 * 12 + 11 });
    expect(urssafPeriodLabel(first, "2026-09-15")).toBe("15 sept. 2026 → déc. 2026");
    expect(urssafPeriodLabel(first)).toBe("sept. 2026 → déc. 2026");
    expect(urssafPeriodLabel(period({ startI: 2027 * 12, endI: 2027 * 12 + 2 }))).toBe("janv. 2027 → mars 2027");
  });
});

describe("ir deadlines", () => {
  it("creates one deadline per year on September 1st of the next year", () => {
    const list = upcomingDeadlines({ ...base, today: "2027-08-15", irYears: [{ year: 2026, amount: 1200 }] });
    expect(list).toEqual([{
      id: "ir-2026", kind: "ir", date: "2027-09-01", amount: 1200, overdue: false, title: "Impôt sur le revenu 2026",
      detail: "Déclaré en mai 2027, prélevé à partir de septembre 2027.",
    }]);
  });

  it("is skipped under the versement liberatoire", () => {
    expect(upcomingDeadlines({ ...base, today: "2027-08-15", versementLiberatoire: true, irYears: [{ year: 2026, amount: 1200 }] })).toEqual([]);
  });

  it("flags an unpaid past year as overdue and hides a far future one", () => {
    const list = upcomingDeadlines({ ...base, irYears: [{ year: 2025, amount: 500 }, { year: 2026, amount: 900 }] });
    expect(list.map((d) => [d.id, d.overdue])).toEqual([["ir-2025", true]]);
  });
});

describe("key dates", () => {
  it("maps CFE to cfe and the others to bascule inside the window", () => {
    const keys = [
      keyDate({ id: "cfe-2026", kind: "cfe", date: "2026-12-15", title: "CFE" }),
      keyDate({ id: "k2", kind: "vfl_option", date: "2026-12-31", title: "Option VFL" }),
      keyDate({ id: "k3", date: null, title: "Sans date" }),
      keyDate({ id: "k4", date: "2026-12-01", title: "Passée" }),
      keyDate({ id: "k5", date: "2027-06-01", title: "Trop loin" }),
    ];
    const list = upcomingDeadlines({ ...base, keyDates: keys });
    expect(list.map((d) => [d.kind, d.title, d.amount])).toEqual([["cfe", "CFE", null], ["bascule", "Option VFL", null]]);
  });

  it("skips a CFE already paid", () => {
    const keys = [keyDate({ id: "cfe-2026", kind: "cfe", date: "2026-12-15", title: "CFE" })];
    expect(upcomingDeadlines({ ...base, keyDates: keys, paid: { urssaf: {}, ir: {}, cfe: { "2026": true } } })).toEqual([]);
  });
});

describe("subscription changes", () => {
  it("lists a price change with the new amount and a cancellation without amount", () => {
    const list = upcomingDeadlines({ ...base, subscriptionChanges: [priceChange, cancel] });
    expect(list.map((d) => [d.title, d.amount, d.kind])).toEqual([
      ["Outil Test : nouveau tarif", 24, "subscription"],
      ["Fin de Service Test", null, "subscription"],
    ]);
  });

  it("drops changes outside the window", () => {
    expect(upcomingDeadlines({ ...base, horizonDays: 5, subscriptionChanges: [priceChange, cancel] })).toEqual([]);
  });
});

describe("ordering", () => {
  it("sorts by date then title and keeps ids unique", () => {
    const list = upcomingDeadlines({
      ...base,
      urssafPeriods: [period({ key: "z", due: "2026-12-20" }), period()],
      keyDates: [keyDate({ id: "a", title: "A rendez-vous" }), keyDate({ id: "b", title: "B rendez-vous" })],
      subscriptionChanges: [priceChange],
    });
    expect(list.map((d) => d.date)).toEqual(["2026-11-30", "2026-12-20", "2026-12-20", "2026-12-20", "2026-12-31"]);
    expect(list.slice(1, 4).map((d) => d.title)).toEqual(["A rendez-vous", "B rendez-vous", "URSSAF oct. 2026"]);
    expect(new Set(list.map((d) => d.id)).size).toBe(list.length);
  });
});
