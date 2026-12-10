import { describe, expect, it } from "vitest";
import { lookup } from "../budget/budget.fixtures";
import { budgetMonth } from "../budget/budgetMonth";
import { makeCategory } from "../budget/budget.fixtures";
import { expensesKpis } from "../expenses/kpis";
import { FX, makePrice, makePurchase, makeSub } from "../expenses/expenses.fixtures";
import type { ExpensesData } from "../expenses/expenses.types";
import { makeAccount, makeTransaction } from "../statements/statements.fixtures";
import type { ExpenseLinkInput } from "./expenseLinks.types";
import { expenseRef, parseExpenseRef } from "./expenseRef";
import { labelSimilarity } from "./labelSimilarity";
import { linkedPurchaseIds, paidSubscriptionIds } from "./links";
import { purchaseDraftFromTransaction } from "./purchaseDraft";
import { suggestExpenseLinks } from "./suggestExpenseLinks";
import { unlinkedExpenses } from "./unlinkedExpenses";

const fx = FX;
const account = makeAccount({ id: "acc1", scope: "perso" });
const empty: ExpensesData = { purchases: [], subscriptions: [] };
const input = (o: Partial<ExpenseLinkInput>): ExpenseLinkInput => ({
  transactions: [],
  accounts: [account],
  expenses: empty,
  fx,
  lookup,
  excludedTransactionIds: new Set(),
  ...o,
});
const spotify = makeSub({ id: "sp", label: "Spotify", scope: "perso", prices: [makePrice({ amount: 11.99, from: "2026-01-05" })] });

describe("expenseRef", () => {
  it("builds and parses", () => {
    expect(expenseRef("purchase", "a1")).toBe("purchase:a1");
    expect(parseExpenseRef("subscription:s:with:colon")).toEqual({ kind: "subscription", targetId: "s:with:colon" });
    expect(parseExpenseRef("purchase:a1")).toEqual({ kind: "purchase", targetId: "a1" });
  });

  it("rejects malformed refs", () => {
    for (const bad of ["", "purchase", "purchase:", ":a", "other:a"]) expect(parseExpenseRef(bad)).toBeNull();
  });
});

describe("labelSimilarity", () => {
  it("is 1 on containment ignoring case and accents", () => {
    expect(labelSimilarity("Spotify", "PRLV SPOTIFY AB")).toBe(1);
    expect(labelSimilarity("Café", "cafe du coin")).toBe(1);
  });

  it("is a Jaccard on tokens of 3 or more letters otherwise", () => {
    expect(labelSimilarity("Abonnement salle sport", "Salle sport Paris")).toBeCloseTo(2 / 4);
    expect(labelSimilarity("alpha beta", "gamma delta")).toBe(0);
  });

  it("is 0 when a side is empty", () => {
    expect(labelSimilarity("", "x")).toBe(0);
    expect(labelSimilarity("abc", "  ")).toBe(0);
  });
});

describe("suggestExpenseLinks purchases", () => {
  const purchase = makePurchase({ id: "p1", label: "Clavier", amount: 100, date: "2026-03-10", scope: "perso" });
  const tx = (o = {}) => makeTransaction({ id: "t1", accountId: "acc1", date: "2026-03-12", amount: -100, rawLabel: "CB Clavier", ...o });
  const run = (txs: ReturnType<typeof tx>[], purchases = [purchase], extra: Partial<ExpenseLinkInput> = {}) =>
    suggestExpenseLinks(input({ transactions: txs, expenses: { purchases, subscriptions: [] }, ...extra }));

  it("suggests within the window and fills the id, month and label", () => {
    const [s] = run([tx()]);
    expect(s).toMatchObject({ id: "purchase:t1:p1", kind: "purchase", transactionId: "t1", targetId: "p1", targetLabel: "Clavier", month: "2026-03" });
    expect(s.score).toBeGreaterThan(2);
  });

  it("enforces the date window from -3 to +10 days", () => {
    expect(run([tx({ date: "2026-03-07" })])).toHaveLength(1);
    expect(run([tx({ date: "2026-03-06" })])).toHaveLength(0);
    expect(run([tx({ date: "2026-03-20" })])).toHaveLength(1);
    expect(run([tx({ date: "2026-03-21" })])).toHaveLength(0);
  });

  it("enforces the amount tolerance max(1, 3 percent)", () => {
    expect(run([tx({ amount: -103 })])).toHaveLength(1);
    expect(run([tx({ amount: -103.5 })])).toHaveLength(0);
    const small = makePurchase({ id: "p2", amount: 10, date: "2026-03-10" });
    expect(run([tx({ amount: -10.9 })], [small])).toHaveLength(1);
    expect(run([tx({ amount: -11.1 })], [small])).toHaveLength(0);
  });

  it("compares in EUR within 5 percent across currencies", () => {
    const target = makePurchase({ id: "p4", amount: 100, currency: "USD", date: "2026-03-10" });
    expect(run([tx({ amount: -52 })], [target])).toHaveLength(1);
    expect(run([tx({ amount: -53 })], [target])).toHaveLength(0);
  });

  it("skips linked purchases, transfers, credits, linked or excluded transactions", () => {
    expect(run([tx(), tx({ id: "t0", expenseRef: "purchase:p1", date: "2026-03-30" })])).toHaveLength(0);
    expect(run([tx({ transferPairId: "x" })])).toHaveLength(0);
    expect(run([tx({ amount: 100 })])).toHaveLength(0);
    expect(run([tx({ entryId: "e" })])).toHaveLength(0);
    expect(run([tx({ taxPaymentRef: "r" })])).toHaveLength(0);
    expect(run([tx()], [purchase], { excludedTransactionIds: new Set(["t1"]) })).toHaveLength(0);
  });

  it("is greedy and unique per transaction and per purchase", () => {
    const a = makePurchase({ id: "a", label: "Clavier", amount: 100, date: "2026-03-10" });
    const b = makePurchase({ id: "b", label: "Souris", amount: 100, date: "2026-03-10" });
    const out = run([tx({ id: "t1", rawLabel: "Clavier" }), tx({ id: "t2", rawLabel: "Souris" })], [a, b]);
    expect(out.map((s) => s.id).sort()).toEqual(["purchase:t1:a", "purchase:t2:b"]);
    const one = run([tx({ id: "t1" }), tx({ id: "t2" })], [a]);
    expect(one).toHaveLength(1);
  });
});

describe("suggestExpenseLinks subscriptions", () => {
  const tx = (o = {}) => makeTransaction({ id: "t1", accountId: "acc1", date: "2026-12-05", amount: -11.99, rawLabel: "PRLV Spotify", ...o });
  const run = (txs: ReturnType<typeof tx>[], subs = [spotify], extra: Partial<ExpenseLinkInput> = {}) =>
    suggestExpenseLinks(input({ transactions: txs, expenses: { purchases: [], subscriptions: subs }, ...extra }));

  it("suggests with id, month and label", () => {
    expect(run([tx()])[0]).toMatchObject({ id: "subscription:t1:sp", kind: "subscription", month: "2026-12", targetLabel: "Spotify" });
  });

  it("requires an active price at the transaction date", () => {
    expect(run([tx({ date: "2025-12-05" })])).toHaveLength(0);
    const ended = makeSub({ ...spotify, endDate: "2026-06-30" });
    expect(run([tx()], [ended])).toHaveLength(0);
  });

  it("accepts a matching amount without label, and a label with a slightly off amount, but not neither", () => {
    expect(run([tx({ rawLabel: "Inconnu" })])).toHaveLength(1);
    expect(run([tx({ rawLabel: "PRLV Spotify", amount: -12.1 })])).toHaveLength(1);
    expect(run([tx({ rawLabel: "Inconnu", amount: -12.1 })])).toHaveLength(0);
  });

  it("allows one suggestion per subscription and month", () => {
    const out = run([tx({ id: "t1" }), tx({ id: "t2", date: "2026-12-20" })]);
    expect(out).toHaveLength(1);
    const twoMonths = run([tx({ id: "t1" }), tx({ id: "t2", date: "2026-11-05" })]);
    expect(twoMonths.map((s) => s.month).sort()).toEqual(["2026-11", "2026-12"]);
  });

  it("skips months already linked", () => {
    const linked = tx({ id: "old", expenseRef: "subscription:sp", date: "2026-12-06" });
    expect(run([tx(), linked])).toHaveLength(0);
  });

  it("compares annual prices as is", () => {
    const annual = makeSub({ id: "an", label: "Domaine", prices: [makePrice({ amount: 120, period: "annuel", from: "2026-01-01" })] });
    expect(run([tx({ rawLabel: "Domaine", amount: -120 })], [annual])).toHaveLength(1);
    expect(run([tx({ rawLabel: "Domaine", amount: -10 })], [annual])).toHaveLength(0);
  });

  it("prefers the subscription over an unrelated purchase of the same amount through score", () => {
    const p = makePurchase({ id: "p9", label: "Cadeau", amount: 11.99, date: "2026-12-04" });
    const out = suggestExpenseLinks(input({ transactions: [tx()], expenses: { purchases: [p], subscriptions: [spotify] } }));
    expect(out).toHaveLength(1);
    expect(out[0].kind).toBe("subscription");
  });
});

describe("paid and linked ids", () => {
  const txs = [
    makeTransaction({ expenseRef: "subscription:s1", date: "2026-12-04" }),
    makeTransaction({ expenseRef: "subscription:s2", date: "2026-11-04" }),
    makeTransaction({ expenseRef: "purchase:p1", date: "2026-12-04" }),
    makeTransaction({ expenseRef: null }),
  ];

  it("lists subscriptions paid in a month", () => {
    expect([...paidSubscriptionIds(txs, "2026-12")]).toEqual(["s1"]);
    expect([...paidSubscriptionIds(txs, "2026-11")]).toEqual(["s2"]);
    expect(paidSubscriptionIds(txs, "2026-10").size).toBe(0);
  });

  it("lists linked purchases", () => {
    expect([...linkedPurchaseIds(txs)]).toEqual(["p1"]);
  });
});

describe("purchaseDraftFromTransaction", () => {
  it("builds a draft from the transaction and account", () => {
    const tx = makeTransaction({ date: "2026-12-03", amount: -4.8, rawLabel: "CB BOULANGERIE", counterparty: "Boulangerie Paul" });
    expect(purchaseDraftFromTransaction(tx, account, "courses")).toEqual({
      date: "2026-12-03", label: "Boulangerie Paul", amount: 4.8, currency: "EUR", scope: "perso", categoryId: "courses", notes: "",
    });
    expect(purchaseDraftFromTransaction({ ...tx, counterparty: null }, makeAccount({ scope: "pro" }), "x")).toMatchObject({ label: "CB BOULANGERIE", scope: "pro" });
    expect(purchaseDraftFromTransaction({ ...tx, counterparty: "" }, account, "x").label).toBe("CB BOULANGERIE");
  });
});

describe("unlinkedExpenses", () => {
  const data: ExpensesData = {
    purchases: [
      makePurchase({ id: "pa", scope: "perso", date: "2026-12-04", amount: 20 }),
      makePurchase({ id: "pb", scope: "perso", date: "2026-12-05", amount: 30 }),
      makePurchase({ id: "pc", scope: "pro", date: "2026-12-05" }),
      makePurchase({ id: "pd", scope: "perso", date: "2026-11-05" }),
    ],
    subscriptions: [spotify, makeSub({ id: "pro", scope: "pro" }), makeSub({ id: "later", scope: "perso", prices: [makePrice({ from: "2027-01-01" })] })],
  };

  it("lists perso purchases of the month and perso subscriptions with a charge, not yet linked", () => {
    const list = unlinkedExpenses("2026-12", data, [], fx);
    expect(list.map((u) => [u.kind, u.targetId, u.eur])).toEqual([
      ["purchase", "pa", 20],
      ["purchase", "pb", 30],
      ["subscription", "sp", 11.99],
    ]);
  });

  it("drops what is linked", () => {
    const txs = [makeTransaction({ expenseRef: "purchase:pa", date: "2026-12-04" }), makeTransaction({ expenseRef: "subscription:sp", date: "2026-12-06" })];
    expect(unlinkedExpenses("2026-12", data, txs, fx).map((u) => u.targetId)).toEqual(["pb"]);
  });

  it("a subscription paid in another month is still unlinked", () => {
    const txs = [makeTransaction({ expenseRef: "subscription:sp", date: "2026-11-06" })];
    expect(unlinkedExpenses("2026-12", data, txs, fx).map((u) => u.targetId)).toContain("sp");
  });
});

describe("agreement between Dépenses and the budget", () => {
  it("counts a linked perso purchase once: the budget reads transactions only, dates aligned", () => {
    const purchase = makePurchase({ id: "pa", scope: "perso", date: "2026-11-29", amount: 50, categoryId: "courses" });
    const tx = makeTransaction({ id: "t1", accountId: "acc1", date: "2026-12-01", amount: -50, categoryId: "courses", expenseRef: "purchase:pa" });
    const aligned = { ...purchase, date: tx.date };
    const budget = budgetMonth({ month: "2026-12", transactions: [tx], accounts: [account], categories: [makeCategory()], totalTarget: null, lookup });
    expect(budget.total).toBe(50);
    expect(expensesKpis({ purchases: [aligned], subscriptions: [] }, "2026-12-15", fx, "perso").spentThisMonth).toBe(50);
    expect(budgetMonth({ month: "2026-11", transactions: [tx], accounts: [account], categories: [makeCategory()], totalTarget: null, lookup }).total).toBe(0);
    expect(unlinkedExpenses("2026-12", { purchases: [aligned], subscriptions: [] }, [tx], fx)).toEqual([]);
  });

  it("budget totals do not change when a Dépenses item is added", () => {
    const tx = makeTransaction({ accountId: "acc1", date: "2026-12-01", amount: -50, categoryId: "courses" });
    const base = { month: "2026-12", transactions: [tx], accounts: [account], categories: [makeCategory()], totalTarget: null, lookup };
    expect(budgetMonth(base).total).toBe(50);
    expect(unlinkedExpenses("2026-12", { purchases: [makePurchase({ scope: "perso", date: "2026-12-02" })], subscriptions: [] }, [tx], fx)).toHaveLength(1);
    expect(budgetMonth(base).total).toBe(50);
  });
});

describe("subscription date closeness", () => {
  const sub = (prices: ReturnType<typeof makePrice>[]) => makeSub({ id: "x", label: "Salle", scope: "perso", prices });
  const tx = (o = {}) => makeTransaction({ accountId: "acc1", amount: -20, rawLabel: "Salle", ...o });
  const score = (t: ReturnType<typeof tx>, s: ReturnType<typeof sub>) =>
    suggestExpenseLinks(input({ transactions: [t], expenses: { purchases: [], subscriptions: [s] } }))[0].score;

  it("wraps the day of month distance, 31 versus 1 is close", () => {
    const wrapped = score(tx({ id: "t1", date: "2026-12-01" }), sub([makePrice({ amount: 20, from: "2026-01-31" })]));
    const far = score(tx({ id: "t1", date: "2026-12-16" }), sub([makePrice({ amount: 20, from: "2026-01-31" })]));
    expect(wrapped - far).toBeCloseTo(1);
  });

  it("uses the price active at the transaction date, not the first one", () => {
    const prices = [makePrice({ id: "a", amount: 20, from: "2026-01-02" }), makePrice({ id: "b", amount: 20, from: "2026-06-20" })];
    const onSecond = score(tx({ id: "t1", date: "2026-12-20" }), sub(prices));
    const onFirstOnly = score(tx({ id: "t1", date: "2026-12-20" }), sub([prices[0]]));
    expect(onSecond).toBeGreaterThan(onFirstOnly);
  });
});

describe("dangling expense refs", () => {
  const tx = (o = {}) => makeTransaction({ id: "t1", accountId: "acc1", date: "2026-12-05", amount: -11.99, rawLabel: "PRLV Spotify", ...o });
  const run = (txs: ReturnType<typeof tx>[], expenses: ExpensesData) => suggestExpenseLinks(input({ transactions: txs, expenses }));

  it("treats a transaction pointing to a deleted subscription as free", () => {
    expect(run([tx({ expenseRef: "subscription:gone" })], { purchases: [], subscriptions: [spotify] })).toHaveLength(1);
  });

  it("treats a transaction pointing to a deleted purchase as free", () => {
    const p = makePurchase({ id: "pa", label: "Clavier", amount: 50, date: "2026-12-04", scope: "perso" });
    const out = run([tx({ rawLabel: "Clavier", amount: -50, expenseRef: "purchase:gone" })], { purchases: [p], subscriptions: [] });
    expect(out).toHaveLength(1);
  });

  it("keeps a live ref blocking its transaction, purchase and subscription month", () => {
    expect(run([tx({ expenseRef: "subscription:sp" })], { purchases: [], subscriptions: [spotify] })).toHaveLength(0);
    const p = makePurchase({ id: "pa", label: "Clavier", amount: 50, date: "2026-12-04", scope: "perso" });
    const other = tx({ id: "t2", rawLabel: "Clavier", amount: -50 });
    expect(run([tx({ rawLabel: "x", expenseRef: "purchase:pa" }), other], { purchases: [p], subscriptions: [] })).toHaveLength(0);
  });

  it("leaves linkedPurchaseIds and paidSubscriptionIds untouched", () => {
    const txs = [tx({ expenseRef: "purchase:gone" }), tx({ id: "t2", expenseRef: "subscription:gone" })];
    expect([...linkedPurchaseIds(txs)]).toEqual(["gone"]);
    expect([...paidSubscriptionIds(txs, "2026-12")]).toEqual(["gone"]);
  });
});
