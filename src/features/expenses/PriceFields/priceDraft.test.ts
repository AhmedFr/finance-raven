import { describe, expect, it } from "vitest";
import type { PriceDraft } from "./PriceFields.types";
import { priceDraftToInput } from "./priceDraft";

const base: PriceDraft = { planLabel: " Pro ", amount: "12,5", currency: "USD", period: "annuel", from: "2026-11-01" };

describe("priceDraftToInput", () => {
  it("converts a valid draft", () => {
    expect(priceDraftToInput(base, "e")).toEqual({ from: "2026-11-01", amount: 12.5, currency: "USD", period: "annuel", planLabel: "Pro" });
  });
  it("turns a blank plan label into null", () => {
    expect(priceDraftToInput({ ...base, planLabel: "  " }, "e")).toMatchObject({ planLabel: null });
  });
  it("rejects a missing date with the given message", () => {
    expect(priceDraftToInput({ ...base, from: "" }, "Date ?")).toEqual({ error: "Date ?" });
  });
  it("rejects an empty, invalid or negative amount but accepts zero", () => {
    const err = { error: "Indique un montant valide." };
    expect(priceDraftToInput({ ...base, amount: "" }, "e")).toEqual(err);
    expect(priceDraftToInput({ ...base, amount: "abc" }, "e")).toEqual(err);
    expect(priceDraftToInput({ ...base, amount: "-1" }, "e")).toEqual(err);
    expect(priceDraftToInput({ ...base, amount: "0" }, "e")).toMatchObject({ amount: 0 });
  });
});
