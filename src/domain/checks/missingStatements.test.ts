import { describe, expect, it } from "vitest";
import type { Account, Statement } from "../statements/statements.types";
import { missingStatements } from "./missingStatements";

const account = (id: string, over: Partial<Account> = {}): Account => ({
  id, bank: "Banque Test", label: `Compte ${id}`, currency: "EUR", scope: "pro", kind: "courant", openingBalance: null, ...over,
});

const statement = (accountId: string, periodEnd: string): Statement => ({
  id: `${accountId}-${periodEnd}`, accountId, readerId: "ofx", fileName: "f.ofx", sha256: "x", periodStart: "2026-01-01",
  periodEnd, importedAt: "2026-12-01T00:00:00.000Z", transactionCount: 1, hasFile: false,
});

describe("missingStatements", () => {
  it("is empty without accounts", () => {
    expect(missingStatements([], [], "2026-12-10")).toEqual([]);
  });

  it("flags an account with no statement", () => {
    expect(missingStatements([account("a")], [], "2026-12-10")).toEqual([
      { accountId: "a", bank: "Banque Test", label: "Compte a", month: "2026-11" },
    ]);
  });

  it("accepts a statement ending on the first day of last month", () => {
    expect(missingStatements([account("a")], [statement("a", "2026-11-01")], "2026-12-10")).toEqual([]);
  });

  it("flags a statement ending the day before last month", () => {
    expect(missingStatements([account("a")], [statement("a", "2026-10-31")], "2026-12-10")).toHaveLength(1);
  });

  it("accepts a statement covering the current month", () => {
    expect(missingStatements([account("a")], [statement("a", "2026-12-05")], "2026-12-10")).toEqual([]);
  });

  it("checks each account on its own statements", () => {
    const list = missingStatements([account("a"), account("b")], [statement("a", "2026-11-30")], "2026-12-10");
    expect(list.map((m) => m.accountId)).toEqual(["b"]);
  });

  it("uses December of the previous year in January", () => {
    expect(missingStatements([account("a")], [statement("a", "2026-11-30")], "2027-01-05")[0].month).toBe("2026-12");
    expect(missingStatements([account("a")], [statement("a", "2026-12-01")], "2027-01-05")).toEqual([]);
  });
});
