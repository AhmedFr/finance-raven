import { describe, expect, it } from "vitest";
import { createLedger } from "../ledger/ledger";
import { ledgerRows } from "./ledgerRows";
import { ledgerCsv } from "./ledgerCsv";
import { LEDGER_HEADERS } from "./control.constants";
import { SOURCES, makeAccount, makeEntry, makeProfile, makeTransaction } from "./control.fixtures";

const profile = makeProfile();

describe("ledgerRows", () => {
  it("keeps received entries only, sorted by date then label", () => {
    const entries = [
      makeEntry({ id: "b", date: "2026-11-02", label: "B" }),
      makeEntry({ id: "a", date: "2026-11-02", label: "A" }),
      makeEntry({ id: "c", date: "2026-10-01", label: "C" }),
      makeEntry({ id: "p", date: "2026-10-01", label: "Prévu", status: "prevu" }),
    ];
    const rows = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: null });
    expect(rows.map((r) => r.entryId)).toEqual(["c", "a", "b"]);
  });

  it("filters by year", () => {
    const entries = [makeEntry({ id: "x", date: "2026-12-30" }), makeEntry({ id: "y", date: "2027-01-02" })];
    const rows = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: 2027 });
    expect(rows.map((r) => r.entryId)).toEqual(["y"]);
  });

  it("uses the activity label when the entry label is empty", () => {
    const entries = [makeEntry({ label: "  ", sourceId: "s1" })];
    const [row] = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: null });
    expect(row.nature).toBe("BNC libéral (SSI)");
    expect(row.client).toBe("Acme");
  });

  it("describes an unmatched entry", () => {
    const entries = [makeEntry({ id: "e9", label: "Mission" })];
    const [row] = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: null });
    expect(row.paymentMethod).toBe("Non rapproché");
    expect(row.reference).toBe("e9");
  });

  it("describes a matched entry with the bank account and the bank line", () => {
    const account = makeAccount({ id: "acc-pro", bank: "Wise", label: "Pro" });
    const tx = makeTransaction({ accountId: "acc-pro", entryId: "e9", rawLabel: "VIREMENT ACME", date: "2026-10-07", amount: 1000 });
    const entries = [makeEntry({ id: "e9", label: "Mission" })];
    const [row] = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [tx], accounts: [account], year: null });
    expect(row.paymentMethod).toBe("Virement (Wise Pro)");
    expect(row.reference).toBe("VIREMENT ACME 2026-10-07");
  });

  it("converts a foreign currency receipt to euros and keeps the original amount", () => {
    const entries = [makeEntry({ currency: "USD", amount: 1000, eurReceived: 912.345, sourceId: "s2" })];
    const [row] = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: null });
    expect(row.amountEur).toBe(912.35);
    expect(row.originalAmount).toBe(1000);
    expect(row.currency).toBe("USD");
  });

  it("estimates the euro value with the profile rate when eurReceived is missing", () => {
    const entries = [makeEntry({ currency: "USD", amount: 100, eurReceived: null })];
    const [row] = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: null });
    expect(row.amountEur).toBe(87);
  });
});

describe("ledgerCsv", () => {
  it("writes the headers then one line per row", () => {
    const entries = [makeEntry({ id: "e1", label: "Mission", amount: 1234.5, date: "2026-10-05" })];
    const rows = ledgerRows({ ledger: createLedger(profile, entries), sources: SOURCES, transactions: [], accounts: [], year: null });
    const lines = ledgerCsv(rows).replace(/^﻿/, "").trim().split("\r\n");
    expect(lines[0]).toBe(LEDGER_HEADERS.join(";"));
    expect(lines[1]).toBe("2026-10-05;Acme;Mission;1234,5;Non rapproché;e1;1234,5;EUR");
    expect(lines).toHaveLength(2);
  });

  it("only writes the headers without rows", () => {
    expect(ledgerCsv([]).replace(/^﻿/, "").trim()).toBe(LEDGER_HEADERS.join(";"));
  });
});
