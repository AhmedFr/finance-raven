import { describe, expect, it } from "vitest";
import type { Subscription } from "../../domain/expenses/expenses.types";
import { isEnded, sortSubscriptions } from "./subscriptionSort";

const sub = (label: string, endDate: string | null): Subscription => ({
  id: label, label, scope: "pro", categoryId: "autre", endDate,
  prices: [{ id: `${label}-p`, from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
});

describe("isEnded", () => {
  it("treats the end date as the last active day", () => {
    expect(isEnded(sub("A", "2026-10-09"), "2026-10-09")).toBe(false);
    expect(isEnded(sub("A", "2026-10-08"), "2026-10-09")).toBe(true);
    expect(isEnded(sub("A", null), "2026-10-09")).toBe(false);
  });
});

describe("sortSubscriptions", () => {
  it("puts running subscriptions first by label and ended ones last", () => {
    const sorted = sortSubscriptions([sub("Zeta", null), sub("Alpha", "2026-01-31"), sub("Beta", "2026-12-31"), sub("Écho", null), sub("Aaa", "2026-02-28")], "2026-10-09");
    expect(sorted.map((s) => s.label)).toEqual(["Beta", "Écho", "Zeta", "Aaa", "Alpha"]);
  });
  it("does not mutate its input", () => {
    const input = [sub("B", null), sub("A", null)];
    sortSubscriptions(input, "2026-10-09");
    expect(input[0].label).toBe("B");
  });
});
