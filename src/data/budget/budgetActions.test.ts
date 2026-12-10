import { beforeEach, describe, expect, it, vi } from "vitest";
import { useStatementsStore } from "../statements/statementsStore";
import { useAppStore } from "../../store/appStore";
import { transaction } from "../statements/testing/statementsFixtures";
import { applyRulesToPast } from "./applyRulesToPast";
import { createRuleFromTransaction } from "./createRuleFromTransaction";
import { mergeCategories } from "./mergeCategories";
import { removeCategoryIfUnused } from "./removeCategoryIfUnused";
import { setTransactionCategory } from "./setTransactionCategory";
import { seedBudgetWorld, stored } from "./testing/budgetTestSetup";

beforeEach(() => {
  seedBudgetWorld([
    transaction({ id: "t1", rawLabel: "Supermarché Casino 12/11", amount: -20 }),
    transaction({ id: "t2", rawLabel: "Supermarché Casino 13/11", amount: -30 }),
    transaction({ id: "t3", rawLabel: "Supermarché Casino 14/11", amount: -10, categoryId: "loisirs" }),
    transaction({ id: "t4", rawLabel: "Cinéma", amount: -9, categoryId: "loisirs", categoryRuleId: "r9" }),
  ]);
});

describe("setTransactionCategory", () => {
  it("sets a manual category and clears the rule id", async () => {
    await setTransactionCategory("t4", "courses");
    expect(stored("t4")).toMatchObject({ categoryId: "courses", categoryRuleId: null });
    await setTransactionCategory("t4", null);
    expect(stored("t4")?.categoryId).toBeNull();
  });
});

describe("createRuleFromTransaction", () => {
  it("adds the rule and patches the transaction with its id, even when already categorised", async () => {
    const rule = await createRuleFromTransaction("t3", { match: "SUPERMARCHE CASINO", categoryId: "courses", accountId: null, sign: "debit" });
    expect(useAppStore.getState().budget.rules).toEqual([rule]);
    expect(stored("t3")).toMatchObject({ categoryId: "courses", categoryRuleId: rule.id });
  });

  it("removes the rule when the patch fails", async () => {
    const { patchTransactions } = seedBudgetWorld([transaction({ id: "t1" })]);
    patchTransactions.mockRejectedValue(new Error("offline"));
    await expect(createRuleFromTransaction("t1", { match: "X", categoryId: "courses", accountId: null, sign: null })).rejects.toThrow("offline");
    expect(useAppStore.getState().budget.rules).toEqual([]);
  });
});

describe("applyRulesToPast", () => {
  it("categorises uncategorised transactions only and returns the count", async () => {
    const rule = useAppStore.getState().addRule({ match: "supermarche casino", categoryId: "courses", accountId: null, sign: null });
    expect(await applyRulesToPast()).toBe(2);
    expect(stored("t1")).toMatchObject({ categoryId: "courses", categoryRuleId: rule.id });
    expect(stored("t3")?.categoryId).toBe("loisirs");
    expect(stored("t4")?.categoryRuleId).toBe("r9");
    expect(await applyRulesToPast()).toBe(0);
  });

  it("applies a single rule when an id is given", async () => {
    const lower = useAppStore.getState().addRule({ match: "casino", categoryId: "maison", accountId: null, sign: null });
    const a = useAppStore.getState().addRule({ match: "supermarche", categoryId: "courses", accountId: null, sign: null });
    expect(await applyRulesToPast(lower.id)).toBe(0);
    expect(await applyRulesToPast(a.id)).toBe(2);
    expect(stored("t1")?.categoryId).toBe("courses");
  });
});

describe("mergeCategories", () => {
  it("moves transactions then merges in the app store", async () => {
    expect(await mergeCategories("loisirs", "courses")).toBe(true);
    expect(stored("t3")?.categoryId).toBe("courses");
    expect(stored("t4")).toMatchObject({ categoryId: "courses", categoryRuleId: "r9" });
    expect(useAppStore.getState().budget.categories.some((c) => c.id === "loisirs")).toBe(false);
  });

  it("refuses unknown or identical categories without touching transactions", async () => {
    expect(await mergeCategories("loisirs", "loisirs")).toBe(false);
    expect(await mergeCategories("loisirs", "nope")).toBe(false);
    expect(stored("t3")?.categoryId).toBe("loisirs");
  });
});

describe("removeCategoryIfUnused", () => {
  it("refuses when a transaction uses the category", () => {
    expect(removeCategoryIfUnused("loisirs")).toBe(false);
    expect(useAppStore.getState().budget.categories.some((c) => c.id === "loisirs")).toBe(true);
  });

  it("removes an unused category", () => {
    expect(removeCategoryIfUnused("sante")).toBe(true);
    expect(useAppStore.getState().budget.categories.some((c) => c.id === "sante")).toBe(false);
  });
});

describe("categories with transactions not ready", () => {
  const notReady = () => useStatementsStore.setState({ status: "error", transactions: [] });

  it("refuses to merge, remove or apply rules", async () => {
    notReady();
    expect(await mergeCategories("loisirs", "courses")).toBe(false);
    expect(removeCategoryIfUnused("sante")).toBe(false);
    await expect(applyRulesToPast()).rejects.toThrow();
    const ids = useAppStore.getState().budget.categories.map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining(["loisirs", "sante"]));
  });

  it("waits for the load before reading the transactions", async () => {
    useStatementsStore.setState({
      status: "loading",
      ensureLoaded: vi.fn(async () => { useStatementsStore.setState({ status: "ready" }); }),
    });
    expect(await mergeCategories("loisirs", "courses")).toBe(true);
    expect(stored("t3")?.categoryId).toBe("courses");
  });
});
