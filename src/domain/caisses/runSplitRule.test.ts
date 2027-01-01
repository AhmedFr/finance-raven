import { describe, expect, it } from "vitest";
import type { SplitRule } from "./caisses.types";
import { runSplitRule } from "./runSplitRule";
import { env } from "./testing";

const envelopes = [
  env("tax", 0, { goal: 250 }),
  env("rent", 1, { goal: 150 }),
  env("first", 2, { goal: 500 }),
  env("second", 3, { goal: 400 }),
];
const rule: SplitRule = {
  steps: [
    { kind: "percent_of_gross", envelopeId: "tax", percent: 10 },
    { kind: "fixed", envelopeId: "rent", amount: 100 },
    {
      kind: "remainder",
      shares: [
        { envelopeId: "second", percent: 25, capAtGoal: true },
        { envelopeId: "first", percent: 75, capAtGoal: true },
      ],
    },
  ],
};
const receipts = ["2027-03-31", "2027-01-31", "2027-02-28"].map((date) => ({ date, eur: 1000 }));

describe("runSplitRule", () => {
  const run = runSplitRule({ receipts, rule, envelopes, balances: {} });

  it("applies the receipts in date order and carries the balances", () => {
    expect(run.steps.map((s) => s.date)).toEqual(["2027-01-31", "2027-02-28", "2027-03-31"]);
    expect(run.steps[0].amounts).toEqual({ tax: 100, rent: 100, first: 500, second: 300 });
  });

  it("dates each goal from the receipt that crosses it", () => {
    expect(run.goalDates).toEqual({ tax: "2027-03-31", rent: "2027-02-28", first: "2027-01-31", second: "2027-02-28" });
  });

  it("cascades what a full envelope refuses to the next one in priority, then leaves the rest unallocated", () => {
    expect(run.steps[1].amounts.first).toBe(0);
    expect(run.steps[1].amounts.second).toBe(100);
    expect(run.steps[1].unallocated).toBe(700);
    const partial = runSplitRule({ receipts: [receipts[0]], rule, envelopes, balances: { first: 400 } });
    expect(partial.steps[0].amounts).toMatchObject({ first: 100, second: 400 });
  });

  it("stays exact to the cent and gives no date to a goal reached before the run", () => {
    const odd = runSplitRule({
      receipts: Array.from({ length: 30 }, (_, i) => ({ date: `2027-04-${String(i + 1).padStart(2, "0")}`, eur: 0.1 })),
      rule: { steps: [{ kind: "percent_of_gross", envelopeId: "tax", percent: 100 }] },
      envelopes: [env("tax", 0, { goal: 2 })],
      balances: { tax: 2 },
    });
    expect(odd.balances.tax).toBe(5);
    expect(odd.given.tax).toBe(3);
    expect(odd.goalDates.tax).toBeNull();
  });
});
