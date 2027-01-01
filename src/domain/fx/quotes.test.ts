import { describe, expect, it } from "vitest";
import { latestQuotes, ratesOfQuotes } from "./quotes";

const profile = { USD: 0.87, GBP: 1.17, CHF: 1.07 };

describe("latestQuotes", () => {
  const quotes = latestQuotes(
    [
      { date: "2026-12-30", currency: "USD", perEur: 1.25 },
      { date: "2026-12-29", currency: "USD", perEur: 1.1 },
      { date: "2027-01-05", currency: "USD", perEur: 2 },
      { date: "2027-01-05", currency: "GBP", perEur: 0.8 },
    ],
    profile,
    "2027-01-01",
  );

  it("takes the most recent rate that is not in the future, whatever the order", () => {
    expect(quotes.USD).toEqual({ currency: "USD", rate: 0.8, date: "2026-12-30", source: "bce" });
  });

  it("falls back to the profile rate and says so", () => {
    expect(quotes.GBP).toEqual({ currency: "GBP", rate: 1.17, date: null, source: "profil" });
    expect(ratesOfQuotes(quotes)).toEqual({ USD: 0.8, GBP: 1.17, CHF: 1.07 });
  });
});
