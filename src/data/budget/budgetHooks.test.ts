import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/appStore";
import { account, transaction } from "../statements/testing/statementsFixtures";
import { useBudgetView } from "./useBudgetView";
import { useCategoryUsage } from "./useCategoryUsage";
import { useExpenseLinkSuggestions } from "./useExpenseLinkSuggestions";
import { useLinkedPurchaseIds } from "./useLinkedPurchaseIds";
import { usePaidSubscriptionIds } from "./usePaidSubscriptionIds";
import { useRepaymentSuggestions } from "./useRepaymentSuggestions";
import { useRulesPreview } from "./useRulesPreview";
import { seedBudgetWorld } from "./testing/budgetTestSetup";

beforeEach(() => {
  seedBudgetWorld([
    transaction({ id: "t1", date: "2026-11-05", rawLabel: "Spotify", amount: -11.99 }),
    transaction({ id: "t2", date: "2026-11-08", rawLabel: "Supermarché Casino", amount: -52.1, categoryId: "courses" }),
    transaction({ id: "t3", date: "2026-11-09", rawLabel: "Prêt Banque Exemple", amount: -150, expenseRef: "purchase:p9" }),
  ], [account({ scope: "perso" })]);
});

describe("budget hooks", () => {
  it("useBudgetView returns the month, the auto share, and unlinked expenses", () => {
    useAppStore.getState().addPurchase({ date: "2026-11-02", label: "Lampe", amount: 20, currency: "EUR", scope: "perso", categoryId: "maison", notes: "" });
    const { result } = renderHook(() => useBudgetView("2026-11"));
    expect(result.current.status).toBe("ready");
    expect(result.current.hasAccounts).toBe(true);
    expect(result.current.budget.month).toBe("2026-11");
    expect(result.current.budget.lines.find((l) => l.categoryId === "courses")?.actual).toBeCloseTo(52.1);
    expect(result.current.budget.uncategorized).toHaveLength(2);
    expect(result.current.autoShare).toMatchObject({ total: 3, manual: 1, uncategorized: 2 });
    expect(result.current.unlinked.map((u) => u.label)).toEqual(["Lampe"]);
  });

  it("useBudgetView reports no accounts", () => {
    seedBudgetWorld([], []);
    expect(renderHook(() => useBudgetView("2026-11")).result.current.hasAccounts).toBe(false);
  });

  it("useExpenseLinkSuggestions suggests a purchase for a matching transaction", () => {
    const purchase = useAppStore.getState().addPurchase({ date: "2026-11-05", label: "Spotify", amount: 11.99, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" });
    const { result } = renderHook(() => useExpenseLinkSuggestions());
    expect(result.current).toMatchObject([{ kind: "purchase", transactionId: "t1", targetId: purchase.id, month: "2026-11" }]);
  });

  it("useRepaymentSuggestions suggests a debt repayment by creditor", () => {
    seedBudgetWorld([transaction({ id: "t5", date: "2026-11-09", rawLabel: "Prêt Banque Exemple", amount: -150 })]);
    const debt = useAppStore.getState().addDebt({ creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: null })!;
    const { result } = renderHook(() => useRepaymentSuggestions());
    expect(result.current).toMatchObject([{ debtId: debt.id, transactionId: "t5", amount: 150 }]);
  });

  it("useRulesPreview counts the uncategorised transactions a rule would categorise", () => {
    const rule = useAppStore.getState().addRule({ match: "spotify", categoryId: "loisirs", accountId: null, sign: null });
    const all = renderHook(() => useRulesPreview()).result.current;
    expect(all.patches).toEqual([{ id: "t1", patch: { categoryId: "loisirs", categoryRuleId: rule.id } }]);
    expect(all.byCategory).toEqual({ loisirs: 1 });
    expect(renderHook(() => useRulesPreview("other")).result.current.patches).toEqual([]);
  });

  it("usePaidSubscriptionIds and useLinkedPurchaseIds read the links", () => {
    seedBudgetWorld([transaction({ id: "t1", date: "2026-11-05", expenseRef: "subscription:s1" }), transaction({ id: "t2", date: "2026-11-06", expenseRef: "purchase:p1" })]);
    expect([...renderHook(() => usePaidSubscriptionIds("2026-11")).result.current]).toEqual(["s1"]);
    expect([...renderHook(() => usePaidSubscriptionIds("2026-10")).result.current]).toEqual([]);
    expect([...renderHook(() => useLinkedPurchaseIds()).result.current]).toEqual(["p1"]);
  });

  it("useCategoryUsage counts every use of a category", () => {
    useAppStore.getState().addRule({ match: "x", categoryId: "courses", accountId: null, sign: null });
    expect(renderHook(() => useCategoryUsage("courses")).result.current).toEqual({ purchases: 0, subscriptions: 0, rules: 1, transactions: 1 });
  });
});
