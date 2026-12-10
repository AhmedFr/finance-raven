import { describe, expect, it } from "vitest";
import { ecbLookup, profileLookup, withFallback } from "./rateLookup";
import { toEur } from "./convert";

const lookup = ecbLookup([
  { date: "2026-11-06", currency: "USD", perEur: 1.25 },
  { date: "2026-11-05", currency: "USD", perEur: 1.2 },
]);

describe("ecbLookup", () => {
  it("inverts the quote on the exact date", () => expect(lookup("USD", "2026-11-06")).toBeCloseTo(0.8, 10));
  it("uses the previous day on a weekend", () => expect(lookup("USD", "2026-11-08")).toBeCloseTo(0.8, 10));
  it("returns null beyond 7 days back", () => expect(lookup("USD", "2026-11-14")).toBeNull());
  it("returns null before the first rate", () => expect(lookup("USD", "2026-11-04")).toBeNull());
  it("returns null for an unknown currency", () => expect(lookup("GBP", "2026-11-06")).toBeNull());
  it("is always 1 for EUR", () => expect(lookup("EUR", "2020-01-01")).toBe(1));
});

describe("profileLookup and withFallback", () => {
  const profile = profileLookup({ USD: 0.87, GBP: 1.17, CHF: 1.07 });
  it("returns the profile default", () => {
    expect(profile("GBP", "2026-01-01")).toBe(1.17);
    expect(profile("EUR", "2026-01-01")).toBe(1);
  });
  it("falls back when the primary has no rate", () => {
    const merged = withFallback(lookup, profile);
    expect(merged("USD", "2026-11-06")).toBeCloseTo(0.8, 10);
    expect(merged("GBP", "2026-11-06")).toBe(1.17);
    expect(withFallback(null, profile)("CHF", "2026-11-06")).toBe(1.07);
  });
});

describe("toEur", () => {
  it("converts at the date rate", () => expect(toEur(100, "USD", "2026-11-06", lookup)).toBeCloseTo(80, 10));
  it("returns null without a rate", () => expect(toEur(100, "GBP", "2026-11-06", lookup)).toBeNull());
});
