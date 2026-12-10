import { describe, expect, it } from "vitest";
import type { StatusResult } from "../../../domain/statuses/statuses.types";
import { bestOption, calendarHint, chargesHint, defaultYear, distinctAssumptions, formatRange } from "./simulatorFormat";

const result = (option: StatusResult["option"], mid: number, over: Partial<StatusResult> = {}): StatusResult => ({
  option, label: option, available: true, warnings: [], netInPocket: { low: mid - 1, mid, high: mid + 1 },
  leftInCompany: { low: 0, mid: 0, high: 0 }, remuneration: 0, dividends: 0, cotisations: 0, incomeTax: 0,
  corporateTax: 0, dividendTax: 0, fixedCosts: 0, retirementQuarters: 4, assumptions: [], ...over,
});

describe("simulatorFormat", () => {
  it("formats a range from low to high", () => {
    expect(formatRange({ low: 1000, mid: 1500, high: 2000 })).toMatch(/1\s?000.*à.*2\s?000/);
  });
  it("picks the best available mid net", () => {
    expect(bestOption([result("micro", 10), result("sasu_is", 30, { available: false }), result("eurl_is", 20)])).toBe("eurl_is");
    expect(bestOption([])).toBeNull();
  });
  it("dedupes assumptions by id across options", () => {
    const a = { id: "x", label: "X", verified: true, sourceUrl: null };
    const b = { id: "y", label: "Y", verified: false, sourceUrl: "https://example.org" };
    expect(distinctAssumptions([result("micro", 1, { assumptions: [a, b] }), result("eurl_is", 2, { assumptions: [a] })])).toEqual([a, b]);
  });
  it("describes the calendar figure with its split", () => {
    expect(calendarHint(undefined)).toMatch(/aucun/);
    const hint = calendarHint({ year: 2027, caReal: 1000, caPlanned: 2000, caProjected: 3000, caTotal: 6000 } as never);
    expect(hint).toMatch(/réel.*prévu.*projeté/);
  });
  it("explains the default charges as dossier charges plus pro expenses", () => {
    const hint = chargesHint({ manual: 600, pro: { year: 2026, purchases: 300, subscriptions: 100, total: 400 } });
    expect(hint).toMatch(/^Par défaut : charges du dossier 600\s€ \+ dépenses pro 400\s€$/);
  });
  it("defaults to the current year when listed, else the first", () => {
    expect(defaultYear([2026, 2027], "2027-03-01")).toBe(2027);
    expect(defaultYear([2026, 2027], "2031-03-01")).toBe(2026);
  });
});
