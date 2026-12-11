import { describe, expect, it } from "vitest";
import type { ParsedRow, ReadSuccess } from "../../../../domain/statements/statements.types";
import { buildBuckets, buildDefaultChoices } from "./importBuckets";
import type { LoadedFile, ReadyFile } from "./importFlow.types";
import { planReady } from "./planReady";

const row = (date: string, amount: number, rawLabel: string): ParsedRow => ({
  date,
  amount,
  currency: "EUR",
  rawLabel,
  counterparty: null,
  balanceAfter: null,
});

const readyFile = (name: string, hashChar: string, bank: string, readerId: ReadSuccess["readerId"], rows: ParsedRow[], periodStart: string, periodEnd: string, endBalance?: number): ReadyFile => {
  const file: LoadedFile = { name, bytes: new Uint8Array([1]), sha256: hashChar.repeat(64), mime: readerId === "lcl-pdf" ? "application/pdf" : "text/csv" };
  return {
    file,
    result: {
      ok: true,
      readerId,
      bank,
      rows,
      endBalances: endBalance === undefined ? {} : { EUR: { date: periodEnd, amount: endBalance } },
      periodStart,
      periodEnd,
      warnings: [],
    },
  };
};

describe("planReady", () => {
  it("groups multiple statements of the same bank/currency, deduplicates overlaps, and creates a new account only once", () => {
    const oct = readyFile("lcl-oct.pdf", "a", "LCL", "lcl-pdf", [row("2026-10-10", -12, "Boulangerie"), row("2026-10-31", -20, "Librairie")], "2026-10-03", "2026-11-02", 120);
    const nov = readyFile("lcl-nov.pdf", "b", "LCL", "lcl-pdf", [row("2026-10-31", -20, "Librairie"), row("2026-11-15", -30, "Energie")], "2026-11-03", "2026-12-02", 90);
    const files = [oct, nov];
    const buckets = buildBuckets(files);
    const choices = buildDefaultChoices(buckets, []);
    let seq = 0;

    const batch = planReady(
      { step: "ready", files, failedFiles: [], buckets, choices, importedAt: "2026-12-11T10:00:00.000Z", error: null, committing: null },
      [],
      [],
      () => 1,
      () => `id-${++seq}`,
    );

    expect(batch.targets).toHaveLength(1);
    expect(batch.items).toHaveLength(2);
    expect(batch.items.map((item) => item.isNew)).toEqual([true, false]);
    expect(batch.items[0].account.id).toBe(batch.items[1].account.id);
    expect(batch.targets[0].summaryPlan.newTransactions).toHaveLength(3);
    expect(batch.targets[0].summaryPlan.duplicateCount).toBe(1);
    expect(batch.targets[0].summaryPlan.statement.periodStart).toBe("2026-10-10");
    expect(batch.targets[0].summaryPlan.statement.periodEnd).toBe("2026-11-15");
    expect(batch.targets[0].summaryPlan.balances[0].amount).toBe(90);
  });

  it("detects internal transfers across two banks in the same bulk batch", () => {
    const wise = readyFile("wise.csv", "a", "Wise", "wise", [row("2026-11-12", -1500, "Virement LCL")], "2026-11-01", "2026-11-30");
    const lcl = readyFile("lcl.pdf", "b", "LCL", "lcl-pdf", [row("2026-11-12", 1500, "VIR INST Wise")], "2026-11-03", "2026-12-02");
    const files = [wise, lcl];
    const buckets = buildBuckets(files);
    const choices = buildDefaultChoices(buckets, []);
    let seq = 0;

    const batch = planReady(
      { step: "ready", files, failedFiles: [], buckets, choices, importedAt: "2026-12-11T10:00:00.000Z", error: null, committing: null },
      [],
      [],
      () => 1,
      () => `id-${++seq}`,
    );

    expect(batch.targets).toHaveLength(2);
    expect(batch.items[1].plan.transferCount).toBe(1);
    expect(batch.items[1].plan.transferLinks).toHaveLength(1);
    expect(batch.items[1].plan.transferLinks[0].transactionId).toBe(batch.items[0].plan.newTransactions[0].id);
  });
});
