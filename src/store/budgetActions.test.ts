import { beforeEach, describe, expect, it } from "vitest";
import { sortRules } from "../domain/budget";
import { useAppStore } from "./appStore";
import { initialState } from "./defaults";

const store = () => useAppStore.getState();
const catInput = { label: "Animaux", scope: "perso" as const, monthlyTarget: 50 };
const ruleInput = (match: string, categoryId = "courses") => ({ match, categoryId, accountId: null, sign: null });
const debtInput = { creditor: "Ami", amount: 500, startDate: "2026-01-01", schedule: null };

beforeEach(() => useAppStore.setState(initialState("2026-12-10")));

describe("categories", () => {
  it("adds, edits and archives a category", () => {
    const c = store().addCategory(catInput);
    expect(c).toMatchObject({ label: "Animaux", archived: false });
    store().updateCategory(c.id, { label: "Chats", monthlyTarget: null });
    expect(store().budget.categories.find((x) => x.id === c.id)).toMatchObject({ label: "Chats", monthlyTarget: null, id: c.id });
    store().setCategoryArchived(c.id, true);
    expect(store().budget.categories.find((x) => x.id === c.id)?.archived).toBe(true);
  });

  it("refuses to remove a category used by a purchase, a subscription or a rule", () => {
    const c = store().addCategory(catInput);
    store().addPurchase({ date: "2026-12-01", label: "x", amount: 1, currency: "EUR", scope: "perso", categoryId: c.id, notes: "" });
    expect(store().removeCategory(c.id)).toBe(false);
    const d = store().addCategory(catInput);
    store().addRule(ruleInput("X", d.id));
    expect(store().removeCategory(d.id)).toBe(false);
    const e = store().addCategory(catInput);
    store().addSubscription({
      label: "S", scope: "perso", categoryId: e.id, endDate: null,
      prices: [{ from: "2026-01-01", amount: 1, currency: "EUR", period: "mensuel", planLabel: null }],
    });
    expect(store().removeCategory(e.id)).toBe(false);
    expect(store().budget.categories.some((x) => x.id === c.id)).toBe(true);
  });

  it("removes an unused category", () => {
    const c = store().addCategory(catInput);
    expect(store().removeCategory(c.id)).toBe(true);
    expect(store().budget.categories.some((x) => x.id === c.id)).toBe(false);
  });

  it("merges a category into another", () => {
    const p = store().addPurchase({ date: "2026-12-01", label: "x", amount: 1, currency: "EUR", scope: "perso", categoryId: "sante", notes: "" });
    const r = store().addRule(ruleInput("PHARMA", "sante"));
    expect(store().mergeCategory("sante", "sante")).toBe(false);
    expect(store().mergeCategory("sante", "ghost")).toBe(false);
    expect(store().mergeCategory("sante", "autre")).toBe(true);
    expect(store().expenses.purchases.find((x) => x.id === p.id)?.categoryId).toBe("autre");
    expect(store().budget.rules.find((x) => x.id === r.id)?.categoryId).toBe("autre");
    expect(store().budget.categories.some((x) => x.id === "sante")).toBe(false);
  });
});

describe("rules", () => {
  it("gives the newest rule the highest priority", () => {
    const a = store().addRule(ruleInput("AAA"));
    const b = store().addRule(ruleInput("BBB"));
    expect([a.priority, b.priority]).toEqual([1, 2]);
    expect(sortRules(store().budget.rules).map((r) => r.id)).toEqual([b.id, a.id]);
  });

  it("moves a rule up and down", () => {
    const a = store().addRule(ruleInput("AAA"));
    const b = store().addRule(ruleInput("BBB"));
    store().moveRule(a.id, "up");
    expect(sortRules(store().budget.rules).map((r) => r.id)).toEqual([a.id, b.id]);
    store().moveRule(a.id, "down");
    expect(sortRules(store().budget.rules).map((r) => r.id)).toEqual([b.id, a.id]);
    store().moveRule(b.id, "up");
    expect(sortRules(store().budget.rules).map((r) => r.id)).toEqual([b.id, a.id]);
  });

  it("updates and removes a rule", () => {
    const a = store().addRule(ruleInput("AAA"));
    store().updateRule(a.id, { match: "ZZZ", sign: "debit" });
    expect(store().budget.rules[0]).toMatchObject({ match: "ZZZ", sign: "debit", id: a.id });
    store().removeRule(a.id);
    expect(store().budget.rules).toEqual([]);
  });
});

describe("target and debts", () => {
  it("sets the total target", () => {
    store().setTotalTarget(1800);
    expect(store().budget.totalTarget).toBe(1800);
    store().setTotalTarget(null);
    expect(store().budget.totalTarget).toBeNull();
  });

  it("adds, edits and removes a debt", () => {
    const d = store().addDebt(debtInput)!;
    expect(d.repayments).toEqual([]);
    store().updateDebt(d.id, { creditor: "Banque" });
    expect(store().budget.debts[0].creditor).toBe("Banque");
    store().removeDebt(d.id);
    expect(store().budget.debts).toEqual([]);
  });

  it("adds and removes repayments, refusing a reused transaction id", () => {
    const d1 = store().addDebt(debtInput)!;
    const d2 = store().addDebt({ ...debtInput, creditor: "Autre" })!;
    const r = store().addRepayment(d1.id, { date: "2026-02-01", amount: 50, transactionId: "tx1" });
    expect(r).not.toBeNull();
    expect(store().addRepayment(d2.id, { date: "2026-02-01", amount: 50, transactionId: "tx1" })).toBeNull();
    expect(store().addRepayment(d1.id, { date: "2026-02-01", amount: 50, transactionId: "tx1" })).toBeNull();
    expect(store().addRepayment("ghost", { date: "2026-02-01", amount: 50, transactionId: null })).toBeNull();
    expect(store().addRepayment(d1.id, { date: "2026-03-01", amount: 50, transactionId: null })).not.toBeNull();
    expect(store().addRepayment(d1.id, { date: "2026-04-01", amount: 50, transactionId: null })).not.toBeNull();
    expect(store().budget.debts[0].repayments).toHaveLength(3);
    store().removeRepayment(d1.id, r?.id ?? "");
    expect(store().budget.debts[0].repayments).toHaveLength(2);
    expect(store().addRepayment(d2.id, { date: "2026-02-01", amount: 50, transactionId: "tx1" })).not.toBeNull();
  });
});
