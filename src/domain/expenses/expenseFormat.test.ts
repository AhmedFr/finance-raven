import { describe, expect, it } from "vitest";
import { formatDay, formatMoney } from "../format/format";
import { makePrice } from "./expenses.fixtures";
import { describeChange, formatPrice } from "./expenseFormat";
import type { UpcomingChange } from "./expenses.types";

const monthly = makePrice({ id: "a", amount: 13 });
const next = makePrice({ id: "b", from: "2026-07-01", amount: 20 });

describe("formatPrice", () => {
  it("formats monthly and annual prices", () => {
    expect(formatPrice(monthly)).toBe(`${formatMoney(13, "EUR")} / mois`);
    expect(formatPrice(makePrice({ amount: 99, period: "annuel" }))).toBe(`${formatMoney(99, "EUR")} / an`);
  });

  it("contains the euro sign", () => {
    expect(formatPrice(monthly)).toMatch(/^13\s€ \/ mois$/);
  });
});

describe("describeChange", () => {
  const base = { subscriptionId: "s1", label: "Stockage", date: "2026-07-01", effectiveDate: "2026-07-01" };

  it("describes a price change with a previous price", () => {
    const change: UpcomingChange = { ...base, kind: "price", previous: monthly, next };
    expect(describeChange(change)).toBe(
      `Stockage : ${formatPrice(monthly)} vers ${formatPrice(next)} le ${formatDay("2026-07-01")}`,
    );
  });

  it("describes a start without previous price", () => {
    const change: UpcomingChange = { ...base, kind: "price", previous: null, next };
    expect(describeChange(change)).toBe(`Stockage : début à ${formatPrice(next)} le ${formatDay("2026-07-01")}`);
  });

  it("describes a cancellation", () => {
    const change: UpcomingChange = { ...base, kind: "cancel", date: "2026-06-30", effectiveDate: "2026-07-01", previous: monthly };
    expect(describeChange(change)).toBe(`Stockage : fin le ${formatDay("2026-06-30")}`);
  });
});
