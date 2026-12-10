import { describe, expect, it } from "vitest";
import { ecbLookup } from "../fx/rateLookup";
import { makeEntry } from "../testing/fixtures";
import { makeTransaction } from "../statements/statements.fixtures";
import { acme, clientNord, makeInput } from "./reconciliation.fixtures";
import { suggestReconciliations } from "./suggestReconciliations";
import type { ReceiptSuggestion } from "./reconciliation.types";

const planned = makeEntry({ id: "e-nov", sourceId: clientNord.id, date: "2026-11-05", amount: 3000, status: "prevu", zone: "FR" });
const inflow = makeTransaction({ id: "t1", accountId: "pro", date: "2026-11-06", amount: 3000, counterparty: "Client Nord", rawLabel: "Virement" });
const receipts = (s: ReturnType<typeof suggestReconciliations>) => s.filter((x): x is ReceiptSuggestion => x.kind === "receipt");

describe("receipt suggestions", () => {
  it("turns a prevu entry into recu with null eurReceived for EUR", () => {
    const [s] = receipts(suggestReconciliations(makeInput({ transactions: [inflow], entries: [planned] })));
    expect(s).toMatchObject({ id: "receipt:t1", transactionId: "t1", entryId: "e-nov", patch: { status: "recu", date: "2026-11-06", amount: 3000, eurReceived: null } });
  });
  it("takes the tx amount within tolerance", () => {
    const tx = { ...inflow, amount: 2990 };
    const [s] = receipts(suggestReconciliations(makeInput({ transactions: [tx], entries: [planned] })));
    expect(s.patch.amount).toBe(2990);
  });
  it("uses the ECB rate of the receipt day for foreign currency", () => {
    const entry = makeEntry({ id: "e-usd", sourceId: acme.id, date: "2026-11-05", amount: 2000, currency: "USD", status: "prevu" });
    const tx = makeTransaction({ id: "t-usd", accountId: "pro", currency: "USD", date: "2026-11-07", amount: 1990, counterparty: "Acme Inc." });
    const rates = ecbLookup([{ date: "2026-11-06", currency: "USD", perEur: 1.25 }]);
    const [s] = receipts(suggestReconciliations(makeInput({ transactions: [tx], entries: [entry], rates })));
    expect(s.patch.amount).toBe(1990);
    expect(s.patch.eurReceived).toBeCloseTo(1990 * 0.8, 6);
  });
  it("leaves eurReceived null in local mode for foreign currency", () => {
    const entry = makeEntry({ id: "e-usd", sourceId: acme.id, date: "2026-11-05", amount: 2000, currency: "USD", status: "prevu" });
    const tx = makeTransaction({ id: "t-usd", accountId: "pro", currency: "USD", date: "2026-11-07", amount: 2000 });
    const [s] = receipts(suggestReconciliations(makeInput({ transactions: [tx], entries: [entry] })));
    expect(s.patch.eurReceived).toBeNull();
  });
  it("keeps the entry amount when the bank converted to EUR", () => {
    const entry = makeEntry({ id: "e-usd", sourceId: acme.id, date: "2026-11-05", amount: 2000, currency: "USD", status: "prevu" });
    const tx = makeTransaction({ id: "t-eur", accountId: "pro", date: "2026-11-07", amount: 1730 });
    const rates = ecbLookup([{ date: "2026-11-06", currency: "USD", perEur: 1.15 }]);
    const [s] = receipts(suggestReconciliations(makeInput({ transactions: [tx], entries: [entry], rates })));
    expect(s.patch.amount).toBe(2000);
    expect(s.patch.eurReceived).toBeCloseTo(2000 / 1.15, 6);
  });
  it("falls back to the profile rate to match across currencies in local mode", () => {
    const entry = makeEntry({ id: "e-usd", sourceId: acme.id, date: "2026-11-05", amount: 2000, currency: "USD", status: "prevu" });
    const tx = makeTransaction({ id: "t-eur", accountId: "pro", date: "2026-11-07", amount: 1740 });
    const [s] = receipts(suggestReconciliations(makeInput({ transactions: [tx], entries: [entry] })));
    expect(s.patch).toMatchObject({ amount: 2000, eurReceived: null });
  });
  it("ignores transfers, perso accounts, linked rows and out of window or amount", () => {
    const input = (t: typeof inflow) => receipts(suggestReconciliations(makeInput({ transactions: [t], entries: [planned] })));
    expect(input({ ...inflow, transferPairId: "p" })).toEqual([]);
    expect(input({ ...inflow, accountId: "perso" })).toEqual([]);
    expect(input({ ...inflow, entryId: "x" })).toEqual([]);
    expect(input({ ...inflow, date: "2027-01-01" })).toEqual([]);
    expect(input({ ...inflow, date: "2026-10-01" })).toEqual([]);
    expect(input({ ...inflow, amount: 2800 })).toEqual([]);
  });
  it("ignores entries already received or linked by another transaction", () => {
    const received = { ...planned, status: "recu" as const };
    expect(receipts(suggestReconciliations(makeInput({ transactions: [inflow], entries: [received] })))).toEqual([]);
    const linked = makeTransaction({ id: "t0", accountId: "pro", amount: -1, entryId: "e-nov" });
    expect(receipts(suggestReconciliations(makeInput({ transactions: [inflow, linked], entries: [planned] })))).toEqual([]);
  });
  it("gives one suggestion per transaction and per entry, best score first", () => {
    const e2 = makeEntry({ id: "e2", sourceId: clientNord.id, date: "2026-11-05", amount: 3000, status: "prevu" });
    const far = { ...inflow, id: "t-far", date: "2026-12-10", counterparty: null };
    const out = receipts(suggestReconciliations(makeInput({ transactions: [far, inflow], entries: [planned, e2] })));
    expect(out).toHaveLength(2);
    expect(out[0].transactionId).toBe("t1");
    expect(new Set(out.map((s) => s.entryId)).size).toBe(2);
  });
});
