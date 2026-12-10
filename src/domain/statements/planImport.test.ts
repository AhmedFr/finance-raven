import { describe, expect, it } from "vitest";
import { profileLookup } from "../fx/rateLookup";
import { planImport } from "./planImport";
import { idSequence, makeAccount, makeRow, makeTransaction } from "./statements.fixtures";
import type { PlanImportInput, Transaction } from "./statements.types";

const account = makeAccount({ id: "wise", currency: "EUR" });
const rows = [
  makeRow({ date: "2026-11-03", amount: -8 }),
  makeRow({ date: "2026-11-12", amount: -1500, rawLabel: "Compte courant perso" }),
  makeRow({ date: "2026-11-25", amount: -4.5, rawLabel: "Café" }),
];

const input = (overrides: Partial<PlanImportInput> = {}): PlanImportInput => ({
  account,
  rows,
  endBalance: { date: "2026-11-30", amount: 1987.5 },
  fileName: "wise.csv",
  sha256: "a".repeat(64),
  readerId: "wise",
  existing: [],
  rates: profileLookup({ USD: 0.87, GBP: 1.17, CHF: 1.07 }),
  importedAt: "2026-12-10T10:00:00.000Z",
  newId: idSequence(),
  ...overrides,
});

describe("planImport", () => {
  it("builds the statement, transactions and balance snapshot", () => {
    const plan = planImport(input());
    expect(plan.statement).toMatchObject({ accountId: "wise", periodStart: "2026-11-03", periodEnd: "2026-11-25", transactionCount: 3, hasFile: false, readerId: "wise" });
    expect(plan.newTransactions).toHaveLength(3);
    expect(plan.newTransactions.every((t) => t.statementId === plan.statement.id && t.accountId === "wise")).toBe(true);
    expect(new Set(plan.newTransactions.map((t) => t.id)).size).toBe(3);
    expect(plan.balances).toEqual([expect.objectContaining({ accountId: "wise", date: "2026-11-30", amount: 1987.5, source: "releve", statementId: plan.statement.id })]);
    expect(plan.duplicateCount).toBe(0);
  });
  it("has no balance without end balance", () => {
    expect(planImport(input({ endBalance: null })).balances).toEqual([]);
  });
  it("creates zero new transactions on a full reimport", () => {
    const first = planImport(input());
    const second = planImport(input({ existing: first.newTransactions, newId: idSequence("n") }));
    expect(second.newTransactions).toEqual([]);
    expect(second.duplicateCount).toBe(3);
    expect(second.statement.transactionCount).toBe(3);
  });
  it("keeps only the partial overlap as new", () => {
    const first = planImport(input({ rows: rows.slice(0, 2) }));
    const second = planImport(input({ existing: first.newTransactions, newId: idSequence("n") }));
    expect(second.newTransactions.map((t) => t.date)).toEqual(["2026-11-25"]);
    expect(second.duplicateCount).toBe(2);
  });
  it("pairs a new outflow with an existing inflow of another account", () => {
    const lcl: Transaction = makeTransaction({ id: "lcl1", accountId: "lcl", date: "2026-11-13", amount: 1500 });
    const plan = planImport(input({ existing: [lcl] }));
    expect(plan.transferCount).toBe(1);
    expect(plan.transferLinks).toHaveLength(1);
    expect(plan.transferLinks[0].transactionId).toBe("lcl1");
    expect(plan.newTransactions.filter((t) => t.transferPairId)).toHaveLength(1);
  });
});
