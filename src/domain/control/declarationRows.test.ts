import { describe, expect, it } from "vitest";
import { createLedger } from "../ledger/ledger";
import { declarationRows } from "./declarationRows";
import { declarationsCsv } from "./declarationsCsv";
import { periodReceivedCa } from "./periodReceivedCa";
import { DECLARATIONS_HEADERS } from "./control.constants";
import { makeDeclaration, makeEntry, makeProfile } from "./control.fixtures";

const profile = makeProfile();
const entries = [
  makeEntry({ date: "2026-10-05", amount: 1000 }),
  makeEntry({ date: "2026-11-05", amount: 500.4 }),
  makeEntry({ date: "2026-12-05", amount: 300, status: "prevu" }),
  makeEntry({ date: "2027-01-12", amount: 700 }),
  makeEntry({ date: "2027-02-03", amount: 200 }),
];
const ledger = createLedger(profile, entries);
const [first, second, third] = declarationRows(ledger, [], "2027-02-10");

describe("periodReceivedCa", () => {
  it("sums received entries of the period only", () => {
    expect(periodReceivedCa(ledger, first.period)).toBeCloseTo(1500.4);
    expect(periodReceivedCa(ledger, second.period)).toBe(700);
  });
});

describe("declarationRows", () => {
  it("lists every period, current one not due", () => {
    const rows = declarationRows(ledger, [], "2027-02-10");
    expect(rows.map((r) => r.status)).toEqual(["missing", "missing", "not_due"]);
    expect(third.calculatedCa).toBe(200);
    expect(first.difference).toBeNull();
    expect(first.declaration).toBeNull();
  });

  it("is ok within one euro", () => {
    const d = makeDeclaration({ periodKey: first.period.key, declaredCa: 1501.2 });
    const row = declarationRows(ledger, [d], "2027-02-10")[0];
    expect(row.status).toBe("ok");
    expect(row.difference).toBe(0.8);
  });

  it("reports a difference above one euro", () => {
    const d = makeDeclaration({ periodKey: first.period.key, declaredCa: 1550.4 });
    const row = declarationRows(ledger, [d], "2027-02-10")[0];
    expect(row.status).toBe("difference");
    expect(row.difference).toBe(50);
  });

  it("compares the cent-rounded difference to the tolerance", () => {
    const small = createLedger(profile, [makeEntry({ date: "2026-10-05", amount: 7.13 })]);
    const key = declarationRows(small, [], "2027-02-10")[0].period.key;
    const row = declarationRows(small, [makeDeclaration({ periodKey: key, declaredCa: 8.13 })], "2027-02-10")[0];
    expect(row.difference).toBe(1);
    expect(row.status).toBe("ok");
  });

  it("keeps not_due even with a declaration", () => {
    const d = makeDeclaration({ periodKey: third.period.key, declaredCa: 200 });
    expect(declarationRows(ledger, [d], "2027-02-10")[2].status).toBe("not_due");
  });

  it("treats the month of today as not due", () => {
    expect(declarationRows(ledger, [], "2027-01-31")[1].status).toBe("not_due");
    expect(declarationRows(ledger, [], "2027-02-01")[1].status).toBe("missing");
  });
});

describe("declarationsCsv", () => {
  it("writes proofs without file content", () => {
    const withFile = makeDeclaration({
      periodKey: first.period.key, declaredCa: 1500.4, declaredContributions: 384.1, filedOn: "2027-01-05",
      proof: { kind: "file", fileName: "ar.pdf", sha256: "b".repeat(64), size: 10, mime: "application/pdf", stored: false },
    });
    const withRef = makeDeclaration({
      id: "d2", periodKey: second.period.key, declaredCa: 650, proof: { kind: "reference", text: "AR n 12" },
    });
    const rows = declarationRows(ledger, [withFile, withRef], "2027-02-10");
    const lines = declarationsCsv(rows, profile.creationDate).replace(/^﻿/, "").trim().split("\r\n");
    expect(lines[0]).toBe(DECLARATIONS_HEADERS.join(";"));
    expect(lines[1]).toContain(";1500,4;1500,4;0;384,1;2027-01-05;ar.pdf;" + "b".repeat(64));
    expect(lines[2]).toContain(";700;650;-50;;2027-01-05;AR n 12;");
    expect(lines[3]).toMatch(/;200;;;;;;$/);
  });
});
