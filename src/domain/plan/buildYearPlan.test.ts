import { describe, expect, it } from "vitest";
import { defaultCaisses } from "../caisses/defaults";
import type { CaissesData } from "../caisses/caisses.types";
import { alloc, env } from "../caisses/testing";
import { monthIndex } from "../dates/dates";
import { buildForecast } from "../forecast/buildForecast";
import { forecastInput, monthlyProjection } from "../forecast/testing";
import { makeProfile } from "../testing/fixtures";
import { buildYearPlan } from "./buildYearPlan";
import { planCases } from "./planCases";
import { planYears } from "./planYears";

const caisses: CaissesData = {
  ...defaultCaisses(),
  setupAt: "2027-01-01",
  envelopes: [env("tax", 0, { kind: "reserve_fiscale" }), env("save", 1, { goal: 5000 })],
  allocations: [
    alloc({ envelopeId: "save", amount: 200, date: "2027-01-15" }),
    alloc({ envelopeId: "save", amount: -50, date: "2027-02-15" }),
    alloc({ envelopeId: "save", amount: 25, date: "2027-03-02" }),
  ],
  rule: {
    steps: [
      { kind: "percent_of_gross", envelopeId: "tax", percent: 30 },
      { kind: "fixed", envelopeId: "save", amount: 400 },
    ],
  },
};

const plan = (year: number, profile = makeProfile(), factor = 1) =>
  buildYearPlan({
    year,
    caisses,
    monthlyBudget: 1000,
    realLivingByMonth: { [monthIndex(2027, 1)]: 1234 },
    forecast: buildForecast(
      forecastInput({
        profile,
        projections: [monthlyProjection(3000)],
        fx: { USD: 0.8 * factor, GBP: 1, CHF: 1 },
        untilMonthIndex: monthIndex(year, 12),
      }),
    ),
  });

describe("buildYearPlan", () => {
  it.each([
    ["barème", {}],
    ["versement libératoire", { versementLiberatoire: true }],
    ["ACRE", { acre: true }],
  ])("splits the year's reserve over the months without losing any (%s)", (_, over) => {
    const result = plan(2027, makeProfile(over));
    expect(result.totals.reserve).toBeCloseTo(result.suggestion!.total, 6);
  });

  it("shows real money for the past and the rule for what is still to come", () => {
    const { months } = plan(2027);
    expect(months[0].living).toEqual({ amount: 1234, basis: "real" });
    expect(months[1].living).toEqual({ amount: 1000, basis: "budget" });
    expect(months[0].caisses.save).toEqual({ added: 200, balance: 200 });
    expect(months[1].caisses.save).toEqual({ added: -50, balance: 150 });
    expect(months[2].caisses.save).toEqual({ added: 825, balance: 975 });
    expect(months[3].caisses.save).toEqual({ added: 400, balance: 1375 });
    expect(months[3].unallocated).toBe(2400 - 720 - 400);
  });

  it("runs the years in between before a future year", () => {
    const result = plan(2028);
    expect(result.months[0].caisses.save.balance).toBe(975 + 9 * 400 + 400);
    expect(result.goals[0]).toMatchObject({ alreadyReached: false, reachedMonthIndex: monthIndex(2028, 2) });
    expect(plan(2029).goals[0]).toMatchObject({ alreadyReached: true, reachedMonthIndex: monthIndex(2028, 2) });
  });

  it("reports no goal month when the year ends before it, and an empty past year", () => {
    expect(plan(2027).goals[0].reachedMonthIndex).toBeNull();
    const past = plan(2026);
    expect(past.empty).toBe(true);
    expect(past.months.map((m) => m.living.amount).slice(7, 9)).toEqual([0, 1000]);
    expect(past.goals[0]).toMatchObject({ reachedMonthIndex: null, alreadyReached: false });
  });

  it("orders the low, mid and high cases and leaves received money alone", () => {
    const [low, mid, high] = planCases((factor) => plan(2027, makeProfile(), factor));
    expect(low.totals.receipts.total).toBeLessThan(mid.totals.receipts.total);
    expect(mid.totals.receipts.total).toBeLessThan(high.totals.receipts.total);
    expect(low.totals.receipts.received).toBe(high.totals.receipts.received);
  });
});

describe("planYears", () => {
  it("covers creation to three years ahead, plus the years of older entries", () => {
    const years = planYears("2026-09-15", forecastInput().entries.map((e) => ({ ...e, date: "2024-01-01" })), "2027-03-15");
    expect(years).toEqual([2024, 2026, 2027, 2028, 2029, 2030]);
  });
});
