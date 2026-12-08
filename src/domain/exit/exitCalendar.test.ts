import { describe, expect, it } from "vitest";
import type { Activity, Entry, Source } from "../model.types";
import type { ProjectedReceipt } from "../projection/projection.types";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { monthIndex } from "../dates/dates";
import { capRuleFor } from "./capRule";
import { buildExitCalendar } from "./exitCalendar";
import type { ExitCalendarInput } from "./exit.types";

const profile = makeProfile({ creationDate: "2025-01-10" });
const source: Source = { id: "s1", name: "Acme Inc.", currency: "EUR", zone: "FR" };
const big = (year: number, status: Entry["status"] = "recu", amount = 90000) =>
  makeEntry({ sourceId: "s1", date: `${year}-06-10`, amount, status, zone: "FR" });
const input = (over: Partial<ExitCalendarInput>): ExitCalendarInput => ({
  profile, sources: [source], entries: [], activities: [], receipts: [], accountantMeetingDate: null, today: "2026-12-08", ...over,
});
const receipt = (year: number, eur: number): ProjectedReceipt => ({
  sourceId: "s1", receiptMonthIndex: monthIndex(year, 5), workMonthIndexes: [monthIndex(year, 4)], amount: eur, currency: "EUR", eur, zone: "FR",
});

describe("capRuleFor", () => {
  it("uses services, vente and mixed caps", () => {
    expect(capRuleFor(2026, profile, ["services"])).toEqual({ kind: "services", globalCap: 83600, servicesCap: null });
    expect(capRuleFor(2026, profile, ["vente"]).globalCap).toBe(203100);
    expect(capRuleFor(2026, profile, ["vente", "services"])).toEqual({ kind: "mixed", globalCap: 203100, servicesCap: 83600 });
  });

  it("prorates the creation year", () => {
    const p = makeProfile({ creationDate: "2026-07-02" });
    const rule = capRuleFor(2026, p, ["services"]);
    expect(rule.globalCap).toBeCloseTo((83600 * 183) / 365);
    expect(capRuleFor(2027, p, ["services"]).globalCap).toBe(83600);
  });
});

describe("buildExitCalendar", () => {
  it("builds five years from the creation year", () => {
    const cal = buildExitCalendar(input({}));
    expect(cal.years.map((y) => y.year)).toEqual([2025, 2026, 2027, 2028, 2029]);
    expect(cal.exitDate).toBeNull();
    expect(cal.years.every((y) => y.status === "no_risk")).toBe(true);
  });

  it("exits on January 1st after two consecutive years over, then out_of_micro", () => {
    const cal = buildExitCalendar(input({ entries: [big(2026), big(2027)] }));
    expect(cal.years.map((y) => y.status)).toEqual(["no_risk", "first_year_over", "exit_required", "out_of_micro", "out_of_micro"]);
    expect(cal.exitDate).toBe("2028-01-01");
    expect(cal.exitBasis).toBe("real");
  });

  it("flags a single over year only", () => {
    const cal = buildExitCalendar(input({ entries: [big(2026), big(2027, "recu", 1000)] }));
    expect(cal.years[1].status).toBe("first_year_over");
    expect(cal.years[2].status).toBe("no_risk");
    expect(cal.exitDate).toBeNull();
  });

  it("uses the projected basis when forecasts make the difference", () => {
    const cal = buildExitCalendar(input({ entries: [big(2026), big(2027, "prevu", 20000)], receipts: [receipt(2027, 80000)] }));
    expect(cal.years[2].caProjected).toBe(80000);
    expect(cal.years[2].status).toBe("exit_required");
    expect(cal.exitBasis).toBe("projected");
  });

  it("triggers a mixed exit when only the services part exceeds", () => {
    const activities: Activity[] = [
      { id: "a1", label: "Boutique", nature: "bic_vente", status: "declaree", sourceIds: ["v1"], invoiceMentions: [], insurance: null, notes: "" },
    ];
    const sources = [source, { ...source, id: "v1", name: "Studio Nord" }];
    const entries = [
      makeEntry({ sourceId: "s1", date: "2026-03-01", amount: 90000, zone: "FR" }),
      makeEntry({ sourceId: "v1", date: "2026-04-01", amount: 20000, zone: "FR" }),
    ];
    const year = buildExitCalendar(input({ sources, activities, entries })).years[1];
    expect(year.cap.kind).toBe("mixed");
    expect(year.caTotal).toBe(110000);
    expect(year.caServices).toBe(90000);
    expect(year.over).toBe(true);
  });

  it("does not trigger a mixed exit when both parts stay under", () => {
    const activities: Activity[] = [
      { id: "a1", label: "Boutique", nature: "bic_vente", status: "declaree", sourceIds: ["v1"], invoiceMentions: [], insurance: null, notes: "" },
    ];
    const sources = [source, { ...source, id: "v1", name: "Studio Nord" }];
    const entries = [
      makeEntry({ sourceId: "s1", date: "2026-03-01", amount: 50000 }),
      makeEntry({ sourceId: "v1", date: "2026-04-01", amount: 100000 }),
    ];
    expect(buildExitCalendar(input({ sources, activities, entries })).years[1].over).toBe(false);
  });

  it("prorates the creation year cap", () => {
    const p = makeProfile({ creationDate: "2026-07-02" });
    const cal = buildExitCalendar(input({ profile: p, entries: [makeEntry({ sourceId: "s1", date: "2026-08-01", amount: 50000 })] }));
    expect(cal.years[0].over).toBe(true);
    expect(cal.years[1].over).toBe(false);
  });
});

describe("buildKeyDates", () => {
  it("lists upcoming dates sorted with nulls last", () => {
    const cal = buildExitCalendar(input({ accountantMeetingDate: "2027-03-20", entries: [big(2026), big(2027)] }));
    const kinds = cal.keyDates.map((k) => k.kind);
    expect(kinds).toContain("vfl_option");
    expect(kinds).toContain("cfe");
    expect(cal.keyDates.find((k) => k.id === "accountant")?.date).toBe("2027-03-20");
    expect(cal.keyDates.find((k) => k.id === "micro_exit")?.date).toBe("2028-01-01");
    const dates = cal.keyDates.map((k) => k.date);
    const firstNull = dates.indexOf(null);
    if (firstNull >= 0) expect(dates.slice(firstNull).every((d) => d === null)).toBe(true);
    const dated = dates.filter((d): d is string => d !== null);
    expect([...dated].sort()).toEqual(dated);
    expect(dated.every((d) => d >= "2026-12-08")).toBe(true);
  });

  it("gives the VFL deadline of September 30 and CFE of December 15", () => {
    const cal = buildExitCalendar(input({ today: "2026-10-01" }));
    expect(cal.keyDates.find((k) => k.id === "vfl_option-2027")).toBeUndefined();
    expect(cal.keyDates.find((k) => k.id === "vfl_option-2028")?.date).toBe("2027-09-30");
    expect(cal.keyDates.find((k) => k.id === "cfe-2026")?.date).toBe("2026-12-15");
  });

  it("finds the date the FR cumulative crosses the TVA base threshold", () => {
    const entries = [
      makeEntry({ sourceId: "s1", date: "2027-02-01", amount: 20000, zone: "FR", status: "prevu" }),
      makeEntry({ sourceId: "s1", date: "2027-05-01", amount: 20000, zone: "FR", status: "prevu" }),
    ];
    const cal = buildExitCalendar(input({ entries }));
    const base = cal.keyDates.find((k) => k.id === "tva_base-2027");
    expect(base?.date).toBe("2027-05-01");
    expect(base?.tone).toBe("warn");
    expect(cal.keyDates.find((k) => k.id === "tva_majore-2027")?.date).toBeNull();
  });

  it("keeps upcoming VFL and CFE dates for an old company, limited to three years", () => {
    const old = makeProfile({ creationDate: "2020-03-01" });
    const cal = buildExitCalendar(input({ profile: old }));
    const ids = cal.keyDates.map((k) => k.id);
    expect(ids.filter((id) => id.startsWith("cfe-") || id.startsWith("vfl_option-"))).toEqual([
      "cfe-2026", "vfl_option-2028", "cfe-2027", "cfe-2028",
    ].sort((x, y) => ids.indexOf(x) - ids.indexOf(y)));
    expect(ids).toEqual(expect.arrayContaining(["cfe-2026", "cfe-2027", "cfe-2028", "vfl_option-2028"]));
    expect(ids).not.toContain("cfe-2029");
    expect(ids).not.toContain("vfl_option-2029");
  });

  it("lists next year TVA thresholds only when a crossing is projected", () => {
    expect(buildExitCalendar(input({})).keyDates.some((k) => k.id.endsWith("-2027") && k.kind.startsWith("tva"))).toBe(false);
    expect(buildExitCalendar(input({})).keyDates.filter((k) => k.kind.startsWith("tva")).map((k) => k.id)).toEqual([
      "tva_base-2026", "tva_majore-2026",
    ]);
    const entries = [makeEntry({ sourceId: "s1", date: "2027-02-01", amount: 50000, zone: "FR", status: "prevu" })];
    const ids = buildExitCalendar(input({ entries })).keyDates.map((k) => k.id);
    expect(ids).toContain("tva_base-2027");
    expect(ids).toContain("tva_majore-2027");
  });

  it("extends the calendar to the year after today when the company is old", () => {
    const old = makeProfile({ creationDate: "2020-03-01" });
    const years = buildExitCalendar(input({ profile: old })).years.map((y) => y.year);
    expect(years[0]).toBe(2020);
    expect(years.at(-1)).toBe(2027);
  });

  it("tests TVA thresholds per part for mixed activities", () => {
    const activities: Activity[] = [
      { id: "a1", label: "Boutique", nature: "bic_vente", status: "declaree", sourceIds: ["v1"], invoiceMentions: [], insurance: null, notes: "" },
    ];
    const sources = [source, { ...source, id: "v1", name: "Studio Nord" }];
    const entries = [
      makeEntry({ sourceId: "s1", date: "2026-12-20", amount: 40000, zone: "FR", status: "prevu" }),
      makeEntry({ sourceId: "v1", date: "2026-12-21", amount: 20000, zone: "FR", status: "prevu" }),
    ];
    const base = buildExitCalendar(input({ sources, activities, entries })).keyDates.find((k) => k.id === "tva_base-2026");
    expect(base?.date).toBe("2026-12-20");
    expect(base?.tone).toBe("warn");
    const total = [
      makeEntry({ sourceId: "s1", date: "2026-12-20", amount: 30000, zone: "FR", status: "prevu" }),
      makeEntry({ sourceId: "v1", date: "2026-12-21", amount: 60000, zone: "FR", status: "prevu" }),
    ];
    const byTotal = buildExitCalendar(input({ sources, activities, entries: total })).keyDates.find((k) => k.id === "tva_base-2026");
    expect(byTotal?.date).toBe("2026-12-21");
  });

  it("uses the max of total and services ratios in mixed mode", () => {
    const activities: Activity[] = [
      { id: "a1", label: "Boutique", nature: "bic_vente", status: "declaree", sourceIds: ["v1"], invoiceMentions: [], insurance: null, notes: "" },
    ];
    const sources = [source, { ...source, id: "v1", name: "Studio Nord" }];
    const entries = [
      makeEntry({ sourceId: "s1", date: "2026-03-01", amount: 90000, zone: "FR" }),
      makeEntry({ sourceId: "v1", date: "2026-04-01", amount: 20000, zone: "FR" }),
    ];
    const year = buildExitCalendar(input({ sources, activities, entries })).years[1];
    expect(year.ratio).toBeCloseTo(90000 / 83600);
  });
});
