import { describe, expect, it } from "vitest";
import { makeAccount, makeTransaction } from "../statements/statements.fixtures";
import { lookup, makeCategory } from "./budget.fixtures";
import { budgetMonth } from "./budgetMonth";

const perso = makeAccount({ id: "perso", scope: "perso" });
const categories = [makeCategory({ id: "courses", label: "Courses" })];
const tx = (o: Parameters<typeof makeTransaction>[0]) => makeTransaction({ accountId: "perso", date: "2026-12-10", categoryId: "courses", ...o });
const run = (month: string, transactions: ReturnType<typeof tx>[]) => budgetMonth({ month, transactions, accounts: [perso], categories, totalTarget: null, lookup });

describe("budgetMonth edge cases", () => {
  it("counts an unconverted transaction in the line count and in unconverted, with zero actual", () => {
    const m = run("2026-12", [tx({ currency: "CHF", amount: -40 })]);
    expect(m.unconverted).toBe(1);
    expect(m.lines.find((l) => l.categoryId === "courses")).toMatchObject({ actual: 0, count: 1 });
    expect(m.total).toBe(0);
  });

  it("builds a Sans catégorie line for an unknown category id", () => {
    const m = run("2026-12", [tx({ categoryId: "inconnue", amount: -12 })]);
    expect(m.lines.find((l) => l.categoryId === "inconnue")).toMatchObject({ label: "Sans catégorie", actual: 12, count: 1 });
  });

  it("includes the leap day and month edge days", () => {
    const m = run("2028-02", [tx({ date: "2028-02-29", amount: -10 }), tx({ date: "2028-02-01", amount: -5 }), tx({ date: "2028-03-01", amount: -99 }), tx({ date: "2028-01-31", amount: -99 })]);
    expect(m.total).toBe(15);
  });

  it("includes the 31st of a long month", () => {
    expect(run("2026-12", [tx({ date: "2026-12-31", amount: -7 }), tx({ date: "2027-01-01", amount: -99 })]).total).toBe(7);
  });
});
