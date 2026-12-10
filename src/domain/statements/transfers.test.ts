import { describe, expect, it } from "vitest";
import { ecbLookup, profileLookup } from "../fx/rateLookup";
import { detectTransfers, transferCandidates } from "./transfers";
import { idSequence, makeTransaction } from "./statements.fixtures";

const profile = profileLookup({ USD: 0.87, GBP: 1.17, CHF: 1.07 });

describe("detectTransfers", () => {
  it("pairs a same currency outflow with an existing inflow", () => {
    const inn = makeTransaction({ id: "in", accountId: "lcl", date: "2026-11-13", amount: 1500 });
    const out = makeTransaction({ id: "out", accountId: "wise", date: "2026-11-12", amount: -1500 });
    const result = detectTransfers([out], [inn], profile, idSequence("pair"));
    expect(result.pairCount).toBe(1);
    expect(result.transactions[0].transferPairId).toBe("pair1");
    expect(result.transferLinks).toEqual([{ transactionId: "in", transferPairId: "pair1" }]);
  });
  it("pairs two new transactions inline without links", () => {
    const a = makeTransaction({ id: "a", accountId: "x", amount: -20 });
    const b = makeTransaction({ id: "b", accountId: "y", amount: 20, date: "2026-11-05" });
    const result = detectTransfers([a, b], [], profile, idSequence("p"));
    expect(result.transferLinks).toEqual([]);
    expect(result.transactions.map((t) => t.transferPairId)).toEqual(["p1", "p1"]);
  });
  it("pairs USD to EUR with the ECB rate of each day", () => {
    const rates = ecbLookup([{ date: "2026-11-12", currency: "USD", perEur: 1.25 }]);
    const out = makeTransaction({ id: "o", accountId: "usd", currency: "USD", amount: -1000, date: "2026-11-12" });
    const inn = makeTransaction({ id: "i", accountId: "eur", amount: 795, date: "2026-11-13" });
    expect(detectTransfers([inn], [out], rates, idSequence()).pairCount).toBe(1);
    const far = makeTransaction({ id: "i2", accountId: "eur", amount: 700, date: "2026-11-13" });
    expect(detectTransfers([far], [out], rates, idSequence()).pairCount).toBe(0);
  });
  it("does not pair beyond 4 days or outside tolerance", () => {
    const out = makeTransaction({ id: "o", accountId: "x", amount: -100, date: "2026-11-01" });
    const late = makeTransaction({ id: "l", accountId: "y", amount: 100, date: "2026-11-06" });
    const off = makeTransaction({ id: "f", accountId: "y", amount: 100.5, date: "2026-11-02" });
    expect(detectTransfers([late, off], [out], profile, idSequence()).pairCount).toBe(0);
  });
  it("does not pair on the same account or already paired rows", () => {
    const out = makeTransaction({ id: "o", accountId: "x", amount: -100 });
    const same = makeTransaction({ id: "s", accountId: "x", amount: 100 });
    const paired = makeTransaction({ id: "p", accountId: "y", amount: 100, transferPairId: "old" });
    expect(detectTransfers([same, paired], [out], profile, idSequence()).pairCount).toBe(0);
  });
  it("chooses the closest date first", () => {
    const out = makeTransaction({ id: "o", accountId: "x", amount: -100, date: "2026-11-10" });
    const near = makeTransaction({ id: "near", accountId: "y", amount: 100, date: "2026-11-10" });
    const far = makeTransaction({ id: "far", accountId: "z", amount: 100, date: "2026-11-13" });
    const result = detectTransfers([out, far, near], [], profile, idSequence());
    expect(result.transactions.find((t) => t.id === "near")?.transferPairId).not.toBeNull();
    expect(result.transactions.find((t) => t.id === "far")?.transferPairId).toBeNull();
  });
  it("does not re-pair two existing transactions", () => {
    const a = makeTransaction({ id: "a", accountId: "x", amount: -5 });
    const b = makeTransaction({ id: "b", accountId: "y", amount: 5 });
    expect(detectTransfers([], [a, b], profile, idSequence()).pairCount).toBe(0);
  });
});

describe("transferCandidates", () => {
  const tx = makeTransaction({ id: "t", accountId: "x", amount: -100, date: "2026-11-01" });
  it("accepts 10 days and 5 percent", () => {
    const ok = makeTransaction({ id: "ok", accountId: "y", amount: 103, date: "2026-11-10" });
    const tooFar = makeTransaction({ id: "far", accountId: "y", amount: 100, date: "2026-11-12" });
    const tooBig = makeTransaction({ id: "big", accountId: "y", amount: 110, date: "2026-11-02" });
    expect(transferCandidates(tx, [ok, tooFar, tooBig], profile).map((t) => t.id)).toEqual(["ok"]);
  });
  it("works from the inflow side too", () => {
    const inflow = makeTransaction({ id: "i", accountId: "y", amount: 100, date: "2026-11-03" });
    expect(transferCandidates(inflow, [tx], profile).map((t) => t.id)).toEqual(["t"]);
  });
});
