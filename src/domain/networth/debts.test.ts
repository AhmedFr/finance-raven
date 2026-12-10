import { describe, expect, it } from "vitest";
import type { KeepAside } from "../summary/summary.types";
import { debtRemainingAt, debtsTotalAt, taxesDueFrom } from "./debts";
import { makeDebt } from "./networth.fixtures";

describe("debtRemainingAt", () => {
  const debt = makeDebt({
    amount: 1000, startDate: "2026-03-01",
    repayments: [{ date: "2026-04-01", amount: 100.1 }, { date: "2026-05-01", amount: 200.2 }],
  });

  it("is 0 before the start date", () => {
    expect(debtRemainingAt(debt, "2026-02-28")).toBe(0);
  });

  it("is the full amount at the start date", () => {
    expect(debtRemainingAt(debt, "2026-03-01")).toBe(1000);
  });

  it("subtracts repayments dated on or before the date, in cents", () => {
    expect(debtRemainingAt(debt, "2026-04-01")).toBe(899.9);
    expect(debtRemainingAt(debt, "2026-12-01")).toBe(699.7);
  });

  it("never goes below 0", () => {
    expect(debtRemainingAt({ ...debt, repayments: [{ date: "2026-03-02", amount: 5000 }] }, "2026-06-01")).toBe(0);
  });
});

describe("debtsTotalAt", () => {
  it("sums the remaining of every debt", () => {
    const a = makeDebt({ id: "a", amount: 100 });
    const b = makeDebt({ id: "b", amount: 50.5, repayments: [{ date: "2026-02-01", amount: 0.25 }] });
    expect(debtsTotalAt([a, b], "2026-06-01")).toBe(150.25);
    expect(debtsTotalAt([], "2026-06-01")).toBe(0);
  });
});

describe("taxesDueFrom", () => {
  it("rounds each part to cents and totals them", () => {
    const keep = { total: 0, urssaf: 100.004, ir: 50.006, irYears: [2026], cfe: 20.5, nextDue: null } satisfies KeepAside;
    expect(taxesDueFrom(keep)).toEqual({ urssaf: 100, ir: 50.01, cfe: 20.5, total: 170.51 });
  });
});
