import { describe, expect, it } from "vitest";
import { ecbLookup } from "../fx/rateLookup";
import { makeTransaction } from "../statements/statements.fixtures";
import { acme, clientNord } from "./reconciliation.fixtures";
import { draftEntryFromTransaction } from "./draftEntry";

const sources = [clientNord, acme];

describe("draftEntryFromTransaction", () => {
  it("guesses the source and zone from the counterparty", () => {
    const tx = makeTransaction({ date: "2026-11-06", amount: 3000, counterparty: "Client Nord", rawLabel: "FACT-2026-11" });
    expect(draftEntryFromTransaction({ transaction: tx, sources, rates: null })).toEqual({
      date: "2026-11-06", label: "Client Nord", amount: 3000, currency: "EUR", eurReceived: null, status: "recu", zone: "FR", sourceId: "s-nord",
    });
  });
  it("matches the raw label ignoring case and accents, defaults to FR without source", () => {
    const tx = makeTransaction({ amount: 10, counterparty: null, rawLabel: "VIR ACME INC. facture" });
    expect(draftEntryFromTransaction({ transaction: tx, sources, rates: null })).toMatchObject({ sourceId: "s-acme", zone: "HORS_UE", label: "VIR ACME INC. facture" });
    const none = makeTransaction({ amount: 10, rawLabel: "Inconnu" });
    expect(draftEntryFromTransaction({ transaction: none, sources, rates: null })).toMatchObject({ sourceId: null, zone: "FR" });
  });
  it("declares foreign currency at the ECB rate of the day", () => {
    const tx = makeTransaction({ currency: "USD", date: "2026-11-07", amount: 1000, counterparty: "Acme Inc." });
    const rates = ecbLookup([{ date: "2026-11-06", currency: "USD", perEur: 1.25 }]);
    expect(draftEntryFromTransaction({ transaction: tx, sources, rates }).eurReceived).toBeCloseTo(800, 6);
    expect(draftEntryFromTransaction({ transaction: tx, sources, rates: null }).eurReceived).toBeNull();
  });
});
