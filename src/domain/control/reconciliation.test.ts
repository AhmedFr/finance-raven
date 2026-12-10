import { describe, expect, it } from "vitest";
import { reconciliationSummary } from "./reconciliationSummary";
import { reconciliationCsv } from "./reconciliationCsv";
import { RECONCILIATION_HEADERS } from "./control.constants";
import { SOURCES, makeAccount, makeEntry, makeTransaction } from "./control.fixtures";

describe("reconciliationSummary", () => {
  it("is complete when there is no received entry", () => {
    const s = reconciliationSummary([makeEntry({ status: "prevu" })], []);
    expect(s).toEqual({ received: 0, reconciled: 0, share: 1, unreconciled: [] });
  });

  it("counts received entries linked to a transaction", () => {
    const a = makeEntry({ id: "a" });
    const b = makeEntry({ id: "b" });
    const c = makeEntry({ id: "c" });
    const s = reconciliationSummary([a, b, c, makeEntry({ status: "prevu" })], [makeTransaction({ entryId: "a" }), makeTransaction({ entryId: null })]);
    expect(s.received).toBe(3);
    expect(s.reconciled).toBe(1);
    expect(s.share).toBeCloseTo(1 / 3);
    expect(s.unreconciled.map((e) => e.id)).toEqual(["b", "c"]);
  });
});

describe("reconciliationCsv", () => {
  it("lists received entries with their bank line", () => {
    const account = makeAccount({ id: "acc1", bank: "Wise", label: "Pro" });
    const entries = [
      makeEntry({ id: "a", date: "2026-10-05", label: "Mission", sourceId: "s1", amount: 500 }),
      makeEntry({ id: "b", date: "2026-10-01", label: "Autre", sourceId: "s2", currency: "USD", amount: 100, eurReceived: 90 }),
      makeEntry({ id: "c", status: "prevu" }),
    ];
    const tx = makeTransaction({ accountId: "acc1", entryId: "a", rawLabel: "VIR ACME", date: "2026-10-06" });
    const lines = reconciliationCsv(entries, [tx], SOURCES, [account]).replace(/^﻿/, "").trim().split("\r\n");
    expect(lines[0]).toBe(RECONCILIATION_HEADERS.join(";"));
    expect(lines[1]).toBe("2026-10-01;Globex;Autre;90;Non;;");
    expect(lines[2]).toBe("2026-10-05;Acme;Mission;500;Oui;VIR ACME 2026-10-06;Wise Pro");
    expect(lines).toHaveLength(3);
  });
});
