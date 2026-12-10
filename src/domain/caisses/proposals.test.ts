import { describe, expect, it } from "vitest";
import type { CaissesData, ProposalRequest } from "./caisses.types";
import type { Transaction } from "../statements/statements.types";
import { hasAllocationFor, pendingProposals, proposalKey } from "./proposals";
import { defaultCaisses } from "./defaults";
import { alloc, env } from "./testing";

const tx = (over: Partial<Transaction>): Transaction => ({
  id: "t", accountId: "A", statementId: null, date: "2026-11-10", amount: 100, currency: "EUR", rawLabel: "x",
  counterparty: null, fingerprint: "f", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null, ...over,
});
const setup = (over: Partial<CaissesData> = {}): CaissesData => ({
  ...defaultCaisses(), setupAt: "2026-11-01", trackFrom: "2026-11-01", envelopes: [env("r", 0, { kind: "reserve_fiscale" })], ...over,
});
const run = (caisses: CaissesData, transactions: Transaction[], entries: Array<{ id: string; date: string; status: "recu" | "prevu" }> = []) =>
  pendingProposals({ caisses, entries, transactions, accounts: [] });

describe("proposalKey", () => {
  it("builds keys per kind", () => {
    expect(proposalKey({ kind: "receipt", entryId: "e", transactionId: "t" })).toBe("receipt:tx:t");
    expect(proposalKey({ kind: "receipt", entryId: "e", transactionId: null })).toBe("receipt:entry:e");
    expect(proposalKey({ kind: "tax_payment", transactionId: "t", ref: "r" })).toBe("tax:tx:t");
  });
});

describe("hasAllocationFor", () => {
  const receiptTx: ProposalRequest = { kind: "receipt", entryId: "e", transactionId: "t" };
  const receiptEntry: ProposalRequest = { kind: "receipt", entryId: "e", transactionId: null };
  const tax: ProposalRequest = { kind: "tax_payment", transactionId: "t", ref: "r" };
  it("matches by transaction, entry and origin", () => {
    expect(hasAllocationFor(receiptTx, [alloc({ transactionId: "t", origin: "split" })])).toBe(true);
    expect(hasAllocationFor(receiptTx, [alloc({ transactionId: "t", origin: "tax_payment" })])).toBe(false);
    expect(hasAllocationFor(receiptEntry, [alloc({ entryId: "e", origin: "split" })])).toBe(true);
    expect(hasAllocationFor(receiptEntry, [alloc({ entryId: "e", origin: "manual" })])).toBe(false);
    expect(hasAllocationFor(tax, [alloc({ transactionId: "t", origin: "tax_payment" })])).toBe(true);
    expect(hasAllocationFor(tax, [alloc({ transactionId: "t", origin: "split" })])).toBe(false);
  });
});

describe("pendingProposals", () => {
  it("is empty when not set up", () => {
    expect(run(defaultCaisses(), [tx({ entryId: "e" })])).toEqual([]);
  });
  it("proposes receipts linked to entries from the tracking date", () => {
    const out = run(setup(), [tx({ id: "t1", entryId: "e1" }), tx({ id: "t2", entryId: "e2", date: "2026-10-31" }), tx({ id: "t3", entryId: "e3", amount: -5 })]);
    expect(out).toEqual([{ kind: "receipt", entryId: "e1", transactionId: "t1" }]);
  });
  it("falls back to setupAt without trackFrom", () => {
    expect(run(setup({ trackFrom: null }), [tx({ entryId: "e1", date: "2026-10-31" })])).toEqual([]);
  });
  it("excludes transfers", () => {
    expect(run(setup(), [tx({ entryId: "e1", transferPairId: "p" })])).toEqual([]);
  });
  it("proposes received entries without a transaction, not doubled when linked", () => {
    const out = run(setup(), [tx({ id: "t1", entryId: "e1" })], [
      { id: "e1", date: "2026-11-10", status: "recu" },
      { id: "e2", date: "2026-11-12", status: "recu" },
      { id: "e3", date: "2026-11-12", status: "prevu" },
      { id: "e4", date: "2026-10-01", status: "recu" },
    ]);
    expect(out).toEqual([
      { kind: "receipt", entryId: "e2", transactionId: null },
      { kind: "receipt", entryId: "e1", transactionId: "t1" },
    ]);
  });
  it("excludes dismissed and already allocated requests", () => {
    const caisses = setup({ dismissed: ["receipt:tx:t1"], allocations: [alloc({ transactionId: "t2", origin: "split" })] });
    expect(run(caisses, [tx({ id: "t1", entryId: "e1" }), tx({ id: "t2", entryId: "e2" }), tx({ id: "t3", entryId: "e3" })]))
      .toEqual([{ kind: "receipt", entryId: "e3", transactionId: "t3" }]);
  });
  it("proposes tax payments only with a reserve", () => {
    const t = tx({ id: "t9", amount: -1234, taxPaymentRef: "urssaf" });
    expect(run(setup(), [t])).toEqual([{ kind: "tax_payment", transactionId: "t9", ref: "urssaf" }]);
    expect(run(setup({ envelopes: [env("v", 0)] }), [t])).toEqual([]);
  });
  it("excludes allocated tax payments", () => {
    const t = tx({ id: "t9", amount: -5, taxPaymentRef: "urssaf" });
    expect(run(setup({ allocations: [alloc({ transactionId: "t9", origin: "tax_payment" })] }), [t])).toEqual([]);
  });
  it("orders by date descending", () => {
    const out = run(setup(), [
      tx({ id: "t1", entryId: "e1", date: "2026-11-05" }),
      tx({ id: "t2", amount: -3, taxPaymentRef: "x", date: "2026-11-20" }),
      tx({ id: "t3", entryId: "e3", date: "2026-11-12" }),
    ]);
    expect(out.map((r) => proposalKey(r))).toEqual(["tax:tx:t2", "receipt:tx:t3", "receipt:tx:t1"]);
  });
  it("does not propose a transaction reconciled after an entry split", () => {
    const caisses = setup({ allocations: [alloc({ entryId: "e1", transactionId: null, origin: "split" })] });
    expect(run(caisses, [tx({ id: "t1", entryId: "e1" })])).toEqual([]);
    expect(hasAllocationFor({ kind: "receipt", entryId: "e1", transactionId: "t1" }, caisses.allocations)).toBe(true);
  });
  it("does not propose an entry edited after a transaction split", () => {
    const caisses = setup({ allocations: [alloc({ entryId: "e1", transactionId: "t1", origin: "split" })] });
    expect(hasAllocationFor({ kind: "receipt", entryId: "e1", transactionId: null }, caisses.allocations)).toBe(true);
    expect(run(caisses, [], [{ id: "e1", date: "2026-11-10", status: "recu" }])).toEqual([]);
  });
  it("matches a transaction allocation without entry id", () => {
    expect(hasAllocationFor({ kind: "receipt", entryId: "e9", transactionId: "t1" }, [alloc({ transactionId: "t1", origin: "split" })])).toBe(true);
  });
});
