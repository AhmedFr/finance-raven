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
    const debt = app().addDebt({ creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: null })!;
    await confirmRepayment({ id: "debt:t3", debtId: debt.id, transactionId: "t3", date: "2026-11-09", amount: 150, score: 3 });
    expect(app().budget.debts[0].repayments).toMatchObject([{ date: "2026-11-09", amount: 150, transactionId: "t3" }]);
  });

  it("throws when the debt is missing", async () => {
    await expect(confirmRepayment({ id: "debt:t3", debtId: "none", transactionId: "t3", date: "2026-11-09", amount: 150, score: 3 })).rejects.toThrow();
  });
});

describe("link guards", () => {
  const suggestion = (transactionId: string, targetId: string) =>
    ({ id: "x", kind: "purchase", transactionId, targetId, targetLabel: "x", month: "2026-11", score: 2 }) as const;

  it("falls back to an existing category when the chosen one is unknown", async () => {
    app().removeCategory("autre");
    const purchase = await createPurchaseFromTransaction("t1", "ghost");
    expect(app().budget.categories.some((c) => c.id === purchase.categoryId)).toBe(true);
  });

  it("refuses to create or link twice, and refuses transfers and inflows", async () => {
    await createPurchaseFromTransaction("t1", null);
    await expect(createPurchaseFromTransaction("t1", null)).rejects.toThrow("déjà liée");
    const other = app().addPurchase({ label: "A", scope: "perso", categoryId: "loisirs", date: "2026-11-05", amount: 5, currency: "EUR", note: null } as never);
    await expect(confirmExpenseLink(suggestion("t1", other.id))).rejects.toThrow("déjà liée");
    seedBudgetWorld([
      transaction({ id: "tr", amount: -5, transferPairId: "p" }),
      transaction({ id: "in", amount: 5 }),
    ]);
    await expect(createPurchaseFromTransaction("tr", null)).rejects.toThrow("virement");
    await expect(confirmExpenseLink(suggestion("in", "z"))).rejects.toThrow("sortie");
  });

  it("allows relinking when the previous target no longer exists", async () => {
    seedBudgetWorld([transaction({ id: "t9", amount: -5, expenseRef: "purchase:gone" })]);
    const purchase = await createPurchaseFromTransaction("t9", "loisirs");
    expect(stored("t9")?.expenseRef).toBe(`purchase:${purchase.id}`);
  });
});

describe("debt validation", () => {
  const debt = { creditor: "B", amount: 100, startDate: "2026-01-01", schedule: null };

  it("ignores non positive or non finite amounts", () => {
    expect(app().addDebt({ ...debt, amount: 0 })).toBeNull();
    expect(app().addDebt({ ...debt, amount: Number.NaN })).toBeNull();
    const d = app().addDebt(debt);
    expect(d).not.toBeNull();
    app().updateDebt(d!.id, { amount: -5 });
    expect(app().budget.debts[0].amount).toBe(100);
    for (const amount of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(app().addRepayment(d!.id, { date: "2026-02-01", amount, transactionId: null })).toBeNull();
    }
    expect(app().budget.debts[0].repayments).toEqual([]);
  });

  it("turns invalid targets into null", () => {
    app().setTotalTarget(-3);
    expect(app().budget.totalTarget).toBeNull();
    app().updateCategory("loisirs", { monthlyTarget: Number.NaN });
    expect(app().budget.categories.find((c) => c.id === "loisirs")?.monthlyTarget).toBeNull();
    app().setTotalTarget(200);
    expect(app().budget.totalTarget).toBe(200);
  });
});
