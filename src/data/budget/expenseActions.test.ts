import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/appStore";
import { account, transaction } from "../statements/testing/statementsFixtures";
import { confirmExpenseLink } from "./confirmExpenseLink";
import { confirmRepayment } from "./confirmRepayment";
import { createPurchaseFromTransaction } from "./createPurchaseFromTransaction";
import { unlinkExpense } from "./unlinkExpense";
import { seedBudgetWorld, stored } from "./testing/budgetTestSetup";

const app = () => useAppStore.getState();

beforeEach(() => {
  seedBudgetWorld([
    transaction({ id: "t1", date: "2026-11-05", rawLabel: "Spotify", amount: -11.99 }),
    transaction({ id: "t2", date: "2026-11-08", rawLabel: "Fnac Paris", amount: -80, categoryId: "loisirs" }),
    transaction({ id: "t3", date: "2026-11-09", rawLabel: "Pret Banque", counterparty: "Banque Exemple", amount: -150 }),
  ], [account({ scope: "perso" })]);
});

describe("confirmExpenseLink", () => {
  it("links a subscription and sets the category when the transaction has none", async () => {
    const sub = app().addSubscription({
      label: "Spotify", scope: "perso", categoryId: "loisirs", endDate: null,
      prices: [{ from: "2026-01-01", amount: 11.99, currency: "EUR", period: "mensuel", planLabel: null }],
    });
    await confirmExpenseLink({ id: "subscription:t1:" + sub.id, kind: "subscription", transactionId: "t1", targetId: sub.id, targetLabel: "Spotify", month: "2026-11", score: 2 });
    expect(stored("t1")).toMatchObject({ expenseRef: `subscription:${sub.id}`, categoryId: "loisirs", categoryRuleId: null });
  });

  it("links a purchase, aligns its date and keeps an existing category", async () => {
    const purchase = app().addPurchase({ date: "2026-11-06", label: "Casque", amount: 80, currency: "EUR", scope: "perso", categoryId: "maison", notes: "" });
    await confirmExpenseLink({ id: "x", kind: "purchase", transactionId: "t2", targetId: purchase.id, targetLabel: "Casque", month: "2026-11", score: 2 });
    expect(stored("t2")).toMatchObject({ expenseRef: `purchase:${purchase.id}`, categoryId: "loisirs" });
    expect(app().expenses.purchases.find((p) => p.id === purchase.id)?.date).toBe("2026-11-08");
  });
});

describe("unlinkExpense", () => {
  it("clears the reference", async () => {
    await unlinkExpense("t2");
    expect(stored("t2")?.expenseRef).toBeNull();
  });
});

describe("createPurchaseFromTransaction", () => {
  it("creates the purchase from the transaction and links it", async () => {
    const purchase = await createPurchaseFromTransaction("t1", "loisirs");
    expect(purchase).toMatchObject({ date: "2026-11-05", label: "Spotify", amount: 11.99, currency: "EUR", scope: "perso", categoryId: "loisirs" });
    expect(stored("t1")).toMatchObject({ expenseRef: `purchase:${purchase.id}`, categoryId: "loisirs" });
  });

  it("keeps the transaction category and falls back to the default one", async () => {
    const kept = await createPurchaseFromTransaction("t2", null);
    expect(kept.categoryId).toBe("loisirs");
    const fallback = await createPurchaseFromTransaction("t3", null);
    expect(fallback.categoryId).toBe("autre");
    expect(fallback.label).toBe("Banque Exemple");
    expect(stored("t3")?.categoryId).toBeNull();
  });
});

describe("confirmRepayment", () => {
  it("records the repayment on the debt", async () => {
    const debt = app().addDebt({ creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: null });
    await confirmRepayment({ id: "debt:t3", debtId: debt.id, transactionId: "t3", date: "2026-11-09", amount: 150, score: 3 });
    expect(app().budget.debts[0].repayments).toMatchObject([{ date: "2026-11-09", amount: 150, transactionId: "t3" }]);
  });

  it("throws when the debt is missing", async () => {
    await expect(confirmRepayment({ id: "debt:t3", debtId: "none", transactionId: "t3", date: "2026-11-09", amount: 150, score: 3 })).rejects.toThrow();
  });
});
