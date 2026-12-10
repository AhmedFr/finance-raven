import { describe, expect, it } from "vitest";
import type { Subscription } from "./expenses.types";
import { priceChangeAfterEnd } from "./priceChangeRule";

const sub = (endDate: string | null): Subscription => ({
  id: "s", label: "S", scope: "pro", categoryId: "autre", endDate,
  prices: [{ id: "p", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
});

describe("priceChangeAfterEnd", () => {
  it("allows any date without an end date", () => {
    expect(priceChangeAfterEnd(sub(null), "2099-01-01")).toBe(false);
  });
  it("allows the end date itself", () => {
    expect(priceChangeAfterEnd(sub("2026-12-31"), "2026-12-31")).toBe(false);
  });
  it("refuses a date after the end date", () => {
    expect(priceChangeAfterEnd(sub("2026-12-31"), "2027-01-01")).toBe(true);
  });
});
