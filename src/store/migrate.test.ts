import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "./appStore.constants";
import { useAppStore } from "./appStore";
import { defaultBascule, defaultBudgetData, defaultExpenses } from "./defaults";
import { caissesSchema } from "../backup/backup.schema";
import { defaultCaisses } from "../domain/caisses";
import { fillBudget, fillCaisses, fillExpenses, migrateState } from "./migrate";
import { PERSISTED_V1 } from "./persistedV1.fixture";

describe("migrateState", () => {
  it("keeps every v1 field identical and adds default bascule", () => {
    const migrated = migrateState(structuredClone(PERSISTED_V1), 1);
    const { bascule, expenses, caisses, budget, ...rest } = migrated;
    expect(rest).toEqual(PERSISTED_V1);
    expect(bascule).toEqual(defaultBascule());
    expect(expenses).toEqual(defaultExpenses());
    expect(caisses).toEqual(defaultCaisses());
    expect(budget).toEqual(defaultBudgetData());
  });

  it("handles version 0 and empty payloads", () => {
    expect(migrateState({}, 0).bascule).toEqual(defaultBascule());
    expect(migrateState(null, 0).bascule).toEqual(defaultBascule());
  });

  it("deep-fills a partial v2 bascule", () => {
    const s = migrateState({ bascule: { goals: "Objectif", accountantMeetingDate: "2027-03-20", charges: "oops" } }, 2);
    expect(s.bascule.goals).toBe("Objectif");
    expect(s.bascule.accountantMeetingDate).toBe("2027-03-20");
    expect(s.bascule.charges).toEqual([]);
    expect(s.bascule.questions).toHaveLength(6);
  });

  it("keeps a complete v2 bascule untouched", () => {
    const bascule = { ...defaultBascule(), goals: "x", questions: [] };
    expect(migrateState({ bascule }, 2).bascule).toEqual(bascule);
  });
});

describe("expenses migration", () => {
  const expenses = {
    purchases: [{ id: "p1", date: "2026-10-05", label: "Clavier", amount: 90, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" }],
    subscriptions: [],
  };

  it("migrates v2 to v3 with empty expenses", () => {
    expect(migrateState({ bascule: defaultBascule() }, 2).expenses).toEqual(defaultExpenses());
  });

  it("keeps v3 expenses", () => {
    expect(migrateState({ expenses }, 3).expenses).toEqual(expenses);
  });

  it("fills partial or invalid expenses", () => {
    expect(fillExpenses({ purchases: expenses.purchases })).toEqual({ purchases: expenses.purchases, subscriptions: [] });
    expect(fillExpenses({ purchases: "oops", subscriptions: 3 })).toEqual(defaultExpenses());
    expect(fillExpenses(null)).toEqual(defaultExpenses());
  });
});

describe("caisses migration", () => {
  const caisses = {
    setupAt: "2026-11-01",
    trackFrom: null,
    envelopes: [{ id: "e1", label: "Réserve", goal: null, targetDate: null, accountId: null, priority: 0, kind: "reserve_fiscale" }],
    allocations: "oops",
    rule: { steps: [{ kind: "percent_of_gross", envelopeId: "e1", percent: 20 }] },
    dismissed: ["k"],
  };

  it("gives defaults to a persisted v3 state without caisses", () => {
    expect(migrateState({ expenses: defaultExpenses() }, 3).caisses).toEqual(defaultCaisses());
  });

  it("keeps valid arrays of a partial caisses and defaults the rest", () => {
    const filled = fillCaisses(caisses);
    expect(filled.setupAt).toBe("2026-11-01");
    expect(filled.envelopes).toEqual(caisses.envelopes);
    expect(filled.allocations).toEqual([]);
    expect(filled.rule).toEqual(caisses.rule);
    expect(filled.dismissed).toEqual(["k"]);
  });

  it("drops corrupted items and references to unknown envelopes", () => {
    const filled = fillCaisses({
      setupAt: "garbage",
      envelopes: [...caisses.envelopes, { id: "bad" }, null, { ...caisses.envelopes[0], id: "e2", label: "" }],
      allocations: [
        { id: "a1", envelopeId: "e1", date: "2026-11-01", amount: 5, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null },
        { id: "a2", envelopeId: "ghost", date: "2026-11-01", amount: 5, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null },
        { id: "a3", envelopeId: "e1", date: "x", amount: 5, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null },
      ],
      rule: {
        steps: [
          { kind: "fixed", envelopeId: "ghost", amount: 5 },
          { kind: "percent_of_gross", envelopeId: "e1", percent: 500 },
          { kind: "remainder", shares: [{ envelopeId: "e1", percent: 50, capAtGoal: false }, { envelopeId: "ghost", percent: 50, capAtGoal: false }] },
        ],
      },
      dismissed: ["k", 3],
    });
    expect(filled.setupAt).toBeNull();
    expect(filled.envelopes.map((e) => e.id)).toEqual(["e1"]);
    expect(filled.allocations.map((a) => a.id)).toEqual(["a1"]);
    expect(filled.rule.steps).toEqual([{ kind: "remainder", shares: [{ envelopeId: "e1", percent: 50, capAtGoal: false }] }]);
    expect(filled.dismissed).toEqual(["k"]);
    expect(caissesSchema.safeParse(filled).success).toBe(true);
  });

  it("defaults invalid input", () => {
    expect(fillCaisses(null)).toEqual(defaultCaisses());
    expect(fillCaisses({ rule: { steps: 3 } }).rule).toEqual(defaultCaisses().rule);
  });

  it("fills caisses on rehydrate of a v3 payload", async () => {
    localStorage.clear();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { entries: [] }, version: 3 }));
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().caisses).toEqual(defaultCaisses());
  });
});

describe("rehydration from a v1 payload", () => {
  beforeEach(() => localStorage.clear());

  it("migrates the persisted v1 state through zustand", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: PERSISTED_V1, version: 1 }));
    await useAppStore.persist.rehydrate();
    const s = useAppStore.getState();
    expect(s.entries).toEqual(PERSISTED_V1.entries);
    expect(s.profile).toEqual(PERSISTED_V1.profile);
    expect(s.paid).toEqual(PERSISTED_V1.paid);
    expect(s.bascule).toEqual(defaultBascule());
  });

  it("deep-fills a partial v2 bascule on rehydrate", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { bascule: { activities: [] } }, version: 2 }));
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().bascule.charges).toEqual([]);
    expect(useAppStore.getState().bascule.questions).toHaveLength(6);
  });

  it("fills empty expenses from a v2 payload on rehydrate", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { bascule: defaultBascule() }, version: 2 }));
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().expenses).toEqual(defaultExpenses());
  });

  it("keeps v3 expenses on rehydrate", async () => {
    const expenses = { purchases: [], subscriptions: [{ id: "s", label: "Cloud", scope: "pro", categoryId: "autre", prices: [], endDate: null }] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { expenses }, version: 3 }));
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().expenses).toEqual(expenses);
  });
});

describe("budget migration", () => {
  const legacyIds = ["logiciels-services", "materiel", "telephone-internet", "formation", "transport", "maison", "loisirs", "sante", "autre"];
  const purchases = [{ id: "p1", date: "2026-10-05", label: "Clavier", amount: 90, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" }];

  it("gives a persisted v3 state the default categories with the legacy ids and keeps categoryId", () => {
    const s = migrateState({ expenses: { purchases, subscriptions: [] }, bascule: defaultBascule() }, 3);
    expect(s.budget).toEqual(defaultBudgetData());
    const ids = s.budget.categories.map((c) => c.id);
    for (const id of legacyIds) expect(ids).toContain(id);
    expect(s.expenses.purchases[0].categoryId).toBe("materiel");
    expect(ids).toContain(s.expenses.purchases[0].categoryId);
  });

  it("gives the v1 fixture the default budget", () => {
    expect(migrateState(structuredClone(PERSISTED_V1), 1).budget.categories.map((c) => c.id)).toEqual(
      expect.arrayContaining(legacyIds),
    );
  });

  it("keeps a v4 budget and fills partial or invalid ones", () => {
    const budget = { categories: [], rules: [], totalTarget: 1500, debts: [] };
    expect(migrateState({ budget }, 4).budget).toEqual(budget);
    expect(fillBudget({ categories: "x", rules: 3, totalTarget: "y", debts: null })).toEqual(defaultBudgetData());
    expect(fillBudget(undefined)).toEqual(defaultBudgetData());
  });
});
