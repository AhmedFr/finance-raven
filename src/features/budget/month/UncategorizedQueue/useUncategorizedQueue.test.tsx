import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { useAppStore } from "../../../../store/appStore";
import { CATEGORIES } from "../budgetMonth.fixtures";

const data = vi.hoisted(() => ({
  setTransactionCategory: vi.fn(async () => {}),
  createRuleFromTransaction: vi.fn(async () => ({ id: "r1" })),
  applyRulesToPast: vi.fn(async () => 3),
  useRulesPreview: vi.fn(() => ({ patches: [{}, {}, {}], byCategory: {} })),
}));
vi.mock("../../../../data/budget", () => data);

import { useUncategorizedQueue } from "./useUncategorizedQueue";

const t1 = makeTransaction({ id: "t1", rawLabel: "PRLV SEPA EDF 12/11", counterparty: null, amount: -40 });
const t2 = makeTransaction({ id: "t2", rawLabel: "CINEMA", amount: -10 });
const t3 = makeTransaction({ id: "t3", rawLabel: "VIREMENT CLIENT", amount: 200 });
const items = [{ transaction: t1, eur: -40 }, { transaction: t3, eur: 200 }, { transaction: t2, eur: -10 }];

function setup(onNotice = vi.fn()) {
  const view = renderHook(({ month }) => useUncategorizedQueue({ items, accounts: [], transactions: [], month, onNotice }), { initialProps: { month: "2026-11" } });
  return { ...view, onNotice };
}

beforeEach(() => {
  vi.clearAllMocks();
  useAppStore.setState((s) => ({ budget: { ...s.budget, categories: CATEGORIES } }));
});

describe("useUncategorizedQueue", () => {
  it("shows the first item with perso chips and a suggested rule text", () => {
    const { result } = setup();
    expect(result.current.queue.item?.transaction.id).toBe("t1");
    expect(result.current.queue.chips.map((c) => c.id)).toEqual(["courses", "loisirs", "restaurants"]);
    expect(result.current.queue.match).toBe("EDF");
  });

  it("shows outflows only by default and adds inflows with the toggle, reset on month change", () => {
    const { result, rerender } = setup();
    expect(result.current.queue.count).toBe(2);
    expect(result.current.queue.hasInflows).toBe(true);
    act(() => result.current.queue.onShowInflowsChange(true));
    expect(result.current.queue.count).toBe(3);
    expect(result.current.queue.showInflows).toBe(true);
    rerender({ month: "2026-12" });
    expect(result.current.queue.showInflows).toBe(false);
    expect(result.current.queue.count).toBe(2);
  });

  it("skips to the next item and wraps around", () => {
    const { result } = setup();
    act(() => result.current.queue.onSkip());
    expect(result.current.queue.item?.transaction.id).toBe("t2");
    act(() => result.current.queue.onSkip());
    expect(result.current.queue.item?.transaction.id).toBe("t1");
  });

  it("resets the skip offset and the rule checkbox when the month changes", () => {
    const { result, rerender } = setup();
    act(() => { result.current.queue.onSkip(); result.current.queue.onRuleToggle(true); });
    expect(result.current.queue.item?.transaction.id).toBe("t2");
    rerender({ month: "2026-12" });
    expect(result.current.queue.item?.transaction.id).toBe("t1");
    expect(result.current.queue.ruleOn).toBe(false);
  });

  it("sets a manual category without rule", async () => {
    const { result, onNotice } = setup();
    await act(async () => result.current.queue.onPick("courses"));
    expect(data.setTransactionCategory).toHaveBeenCalledWith("t1", "courses");
    expect(data.createRuleFromTransaction).not.toHaveBeenCalled();
    expect(onNotice).toHaveBeenCalledWith("Transaction classée");
  });

  it("creates a rule with the edited text, then offers and applies it", async () => {
    const { result, onNotice } = setup();
    act(() => result.current.queue.onRuleToggle(true));
    act(() => result.current.queue.onMatchChange("EDF ENERGIE"));
    await act(async () => result.current.queue.onPick("courses"));
    expect(data.createRuleFromTransaction).toHaveBeenCalledWith("t1", { match: "EDF ENERGIE", categoryId: "courses", accountId: null, sign: "debit" });
    expect(onNotice).toHaveBeenCalledWith("Règle créée");
    expect(result.current.queue.ruleOn).toBe(false);
    expect(result.current.offer.count).toBe(3);
    await act(async () => result.current.offer.onApply());
    expect(data.applyRulesToPast).toHaveBeenCalledWith("r1");
    expect(onNotice).toHaveBeenCalledWith("3 transactions classées");
    expect(result.current.offer.count).toBe(0);
  });

  it("reports a failure", async () => {
    data.setTransactionCategory.mockRejectedValueOnce(new Error("x"));
    const { result, onNotice } = setup();
    await act(async () => result.current.queue.onPick("courses"));
    expect(onNotice).toHaveBeenCalledWith("Impossible de classer cette transaction.");
  });
});
