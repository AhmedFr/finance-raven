import type { StoreApi } from "zustand";
import { newId } from "../lib/newId";
import type { AppActions, AppStore } from "./appStore.types";
import type { BudgetData } from "../domain/budget/budget.types";
import type { Debt } from "../domain/debts/debts.types";
import { journalRuleCreated, journalRuleDeleted, journalRuleEdited } from "./journalRecorders";
import { isCategoryUsed, isTransactionRepaid, nextPriority, withCategoryMerged, withRuleMoved } from "./budgetOps";

const isPositive = (value: number) => Number.isFinite(value) && value > 0;
const validTarget = (value: number | null): number | null => (value !== null && Number.isFinite(value) && value >= 0 ? value : null);
const cleanTarget = (change: { monthlyTarget?: number | null }) =>
  "monthlyTarget" in change ? { monthlyTarget: validTarget(change.monthlyTarget ?? null) } : {};

type Set = StoreApi<AppStore>["setState"];
type Get = StoreApi<AppStore>["getState"];
type BudgetKeys =
  | "addCategory" | "updateCategory" | "setCategoryArchived" | "removeCategory" | "mergeCategory"
  | "addRule" | "updateRule" | "removeRule" | "moveRule" | "setTotalTarget"
  | "addDebt" | "updateDebt" | "removeDebt" | "addRepayment" | "removeRepayment";

export function createBudgetActions(set: Set, get: Get): Pick<AppActions, BudgetKeys> {
  const patch = (fn: (b: BudgetData) => BudgetData) => set((s) => ({ budget: fn(s.budget) }));
  const mapDebt = (id: string, fn: (d: Debt) => Debt) =>
    patch((b) => ({ ...b, debts: b.debts.map((d) => (d.id === id ? fn(d) : d)) }));
  return {
    addCategory: (input) => {
      const category = { ...input, id: newId(), archived: false };
      patch((b) => ({ ...b, categories: [...b.categories, category] }));
      return category;
    },
    updateCategory: (id, change) =>
      patch((b) => ({
        ...b,
        categories: b.categories.map((c) => (c.id === id ? { ...c, ...change, ...cleanTarget(change), id } : c)),
      })),
    setCategoryArchived: (id, archived) =>
      patch((b) => ({ ...b, categories: b.categories.map((c) => (c.id === id ? { ...c, archived } : c)) })),
    removeCategory: (id) => {
      const s = get();
      if (isCategoryUsed(s.expenses, s.budget, id)) return false;
      patch((b) => ({ ...b, categories: b.categories.filter((c) => c.id !== id) }));
      return true;
    },
    mergeCategory: (fromId, toId) => {
      const { budget } = get();
      const known = (id: string) => budget.categories.some((c) => c.id === id);
      if (fromId === toId || !known(fromId) || !known(toId)) return false;
      set((s) => withCategoryMerged(s.expenses, s.budget, fromId, toId));
      return true;
    },
    addRule: (input) => {
      const rule = { ...input, id: newId(), priority: nextPriority(get().budget.rules), createdAt: new Date().toISOString() };
      set((s) => ({ budget: { ...s.budget, rules: [...s.budget.rules, rule] }, control: journalRuleCreated(s, rule) }));
      return rule;
    },
    updateRule: (id, change) =>
      set((s) => {
        const before = s.budget.rules.find((r) => r.id === id);
        if (!before) return s;
        const after = { ...before, ...change, id };
        const rules = s.budget.rules.map((r) => (r.id === id ? after : r));
        return { budget: { ...s.budget, rules }, control: journalRuleEdited(s, before, after) };
      }),
    removeRule: (id) =>
      set((s) => {
        const removed = s.budget.rules.find((r) => r.id === id);
        if (!removed) return s;
        return {
          budget: { ...s.budget, rules: s.budget.rules.filter((r) => r.id !== id) },
          control: journalRuleDeleted(s, removed),
        };
      }),
    moveRule: (id, direction) => patch((b) => ({ ...b, rules: withRuleMoved(b.rules, id, direction) })),
    setTotalTarget: (value) => patch((b) => ({ ...b, totalTarget: validTarget(value) })),
    addDebt: (input) => {
      if (!isPositive(input.amount)) return null;
      const debt = { ...input, id: newId(), repayments: [] };
      patch((b) => ({ ...b, debts: [...b.debts, debt] }));
      return debt;
    },
    updateDebt: (id, change) => {
      if (change.amount !== undefined && !isPositive(change.amount)) return;
      mapDebt(id, (d) => ({ ...d, ...change }));
    },
    removeDebt: (id) => patch((b) => ({ ...b, debts: b.debts.filter((d) => d.id !== id) })),
    addRepayment: (debtId, input) => {
      const { budget } = get();
      if (!isPositive(input.amount)) return null;
      if (!budget.debts.some((d) => d.id === debtId)) return null;
      if (input.transactionId !== null && isTransactionRepaid(budget, input.transactionId)) return null;
      const repayment = { ...input, id: newId() };
      mapDebt(debtId, (d) => ({ ...d, repayments: [...d.repayments, repayment] }));
      return repayment;
    },
    removeRepayment: (debtId, repaymentId) =>
      mapDebt(debtId, (d) => ({ ...d, repayments: d.repayments.filter((r) => r.id !== repaymentId) })),
  };
}
