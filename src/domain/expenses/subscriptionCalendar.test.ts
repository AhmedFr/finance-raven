import { describe, expect, it } from "vitest";
import { DEFAULT_FX_TO_EUR } from "../rules/rules.constants";
import type { Subscription } from "./expenses.types";
import { buildMonthCalendar, nextRenewals, shiftMonth } from "./subscriptionCalendar";

const monthlySub: Subscription = {
  id: "s1",
  label: "YouTube Premium",
  scope: "perso",
  categoryId: "abonnements",
  prices: [{ id: "p1", from: "2026-06-03", amount: 12.99, currency: "EUR", period: "mensuel", planLabel: null }],
  endDate: null,
};

const clampedDaySub: Subscription = {
  id: "s2",
  label: "Railway",
  scope: "pro",
  categoryId: "logiciels",
  prices: [{ id: "p2", from: "2026-01-31", amount: 10, currency: "USD", period: "mensuel", planLabel: null }],
  endDate: null,
};

const annualSub: Subscription = {
  id: "s3",
  label: "Assurup RC Pro",
  scope: "pro",
  categoryId: "assurance",
  prices: [{ id: "p3", from: "2026-10-02", amount: 180, currency: "EUR", period: "annuel", planLabel: null }],
  endDate: null,
};

describe("subscriptionCalendar", () => {
  it("places monthly renewals on their billing day, clamps day 31 in shorter months, and places annual renewals only in their month", () => {
    const feb = buildMonthCalendar([monthlySub, clampedDaySub, annualSub], 2026, 2, "2026-02-10", DEFAULT_FX_TO_EUR);
    expect(feb.cells.length % 7).toBe(0);
    expect(feb.events.map((e) => [e.subscription.id, e.date])).toEqual([["s2", "2026-02-28"]]);

    const oct = buildMonthCalendar([monthlySub, clampedDaySub, annualSub], 2026, 10, "2026-10-01", DEFAULT_FX_TO_EUR, new Set(["s1"]));
    expect(oct.events.map((e) => [e.subscription.id, e.date, e.paid])).toEqual([
      ["s3", "2026-10-02", false],
      ["s1", "2026-10-03", true],
      ["s2", "2026-10-31", false],
    ]);
    expect(oct.monthTotalEur).toBeCloseTo(180 + 12.99 + 8.7, 2);
  });

  it("computes upcoming renewals sorted chronologically with day countdown", () => {
    const upcoming = nextRenewals([monthlySub, clampedDaySub, annualSub], "2026-12-11", DEFAULT_FX_TO_EUR);
    expect(upcoming.map((u) => [u.event.subscription.id, u.event.date, u.daysUntil])).toEqual([
      ["s2", "2026-12-31", 20],
      ["s1", "2027-01-03", 23],
      ["s3", "2027-10-02", 295],
    ]);
  });

  it("shifts months across year boundaries", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
  });
});
