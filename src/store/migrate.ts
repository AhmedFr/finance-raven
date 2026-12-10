import type { AppState, AppStore } from "./appStore.types";
import { todayIso } from "../domain/dates/dates";
import { z } from "zod";
import { allocationSchema, assetSchema, declarationSchema, journalEventSchema, envelopeSchema, splitStepSchema } from "../backup/backup.schema";
import type { PatrimoineData } from "../domain/assets/assets.types";
import type { CaissesData, SplitStep } from "../domain/caisses/caisses.types";
import type { ExpensesData } from "../domain/expenses/expenses.types";
import { defaultPatrimoine } from "../domain/assets";
import { defaultCaisses } from "../domain/caisses";
import type { BudgetData } from "../domain/budget/budget.types";
import type { ControlData } from "../domain/control/control.types";
import { fillGuide } from "./fillGuide";
import { appendJournal } from "../domain/journal";
import { defaultBascule, defaultBudgetData, defaultControlData, defaultExpenses, initialState } from "./defaults";

const LIST_KEYS = ["activities", "projections", "scenarios", "questions", "charges"] as const;

export function fillBascule(partial: unknown): AppState["bascule"] {
  const base = defaultBascule();
  if (typeof partial !== "object" || partial === null) return base;
  const given = partial as Partial<AppState["bascule"]>;
  const lists = Object.fromEntries(LIST_KEYS.filter((k) => Array.isArray(given[k])).map((k) => [k, given[k]]));
  return {
    ...base,
    ...lists,
    goals: typeof given.goals === "string" ? given.goals : base.goals,
    accountantMeetingDate: typeof given.accountantMeetingDate === "string" ? given.accountantMeetingDate : null,
  };
}

export function fillExpenses(partial: unknown): ExpensesData {
  const base = defaultExpenses();
  if (typeof partial !== "object" || partial === null) return base;
  const given = partial as Partial<ExpensesData>;
  return {
    purchases: Array.isArray(given.purchases) ? given.purchases : base.purchases,
    subscriptions: Array.isArray(given.subscriptions) ? given.subscriptions : base.subscriptions,
  };
}

function validItems<T>(value: unknown, schema: z.ZodType<T>, fallback: T[]): T[] {
  if (!Array.isArray(value)) return fallback;
  return value.flatMap((item) => {
    const parsed = schema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

function validDate(value: unknown): string | null {
  const parsed = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function fillCaisses(partial: unknown): CaissesData {
  const base = defaultCaisses();
  if (typeof partial !== "object" || partial === null) return base;
  const given = partial as Partial<Record<keyof CaissesData, unknown>>;
  const envelopes = validItems(given.envelopes, envelopeSchema, base.envelopes);
  const known = new Set(envelopes.map((e) => e.id));
  const rule = given.rule as { steps?: unknown } | null | undefined;
  const steps = validItems(rule?.steps, splitStepSchema, base.rule.steps).flatMap((step): SplitStep[] => {
    if (step.kind === "remainder") return [{ ...step, shares: step.shares.filter((s) => known.has(s.envelopeId)) }];
    return known.has(step.envelopeId) ? [step] : [];
  });
  return {
    setupAt: validDate(given.setupAt),
    trackFrom: validDate(given.trackFrom),
    envelopes,
    allocations: validItems(given.allocations, allocationSchema, base.allocations).filter((a) => known.has(a.envelopeId)),
    rule: { steps },
    dismissed: Array.isArray(given.dismissed) ? given.dismissed.filter((k): k is string => typeof k === "string") : base.dismissed,
  };
}

export function fillPatrimoine(partial: unknown): PatrimoineData {
  const base = defaultPatrimoine();
  if (typeof partial !== "object" || partial === null) return base;
  return { assets: validItems((partial as { assets?: unknown }).assets, assetSchema, base.assets) };
}

export function fillBudget(partial: unknown): BudgetData {
  const base = defaultBudgetData();
  if (typeof partial !== "object" || partial === null) return base;
  const given = partial as Partial<BudgetData>;
  return {
    categories: Array.isArray(given.categories) ? given.categories : base.categories,
    rules: Array.isArray(given.rules) ? given.rules : base.rules,
    totalTarget: typeof given.totalTarget === "number" ? given.totalTarget : null,
    debts: Array.isArray(given.debts) ? given.debts : base.debts,
  };
}

export function fillControl(partial: unknown): ControlData {
  const base = defaultControlData();
  if (typeof partial !== "object" || partial === null) return base;
  const given = partial as { declarations?: unknown; journal?: { events?: unknown; dropped?: unknown } | null };
  const events = validItems(given.journal?.events, journalEventSchema, []);
  const dropped = given.journal?.dropped;
  const journal = appendJournal({ events: [], dropped: typeof dropped === "number" && dropped >= 0 ? Math.floor(dropped) : 0 }, events);
  return { declarations: validItems(given.declarations, declarationSchema, base.declarations), journal };
}

export function mergePersisted(persisted: unknown, current: AppStore): AppStore {
  const raw = (typeof persisted === "object" && persisted !== null ? persisted : {}) as Partial<AppStore>;
  return { ...current, ...raw, bascule: fillBascule(raw.bascule), expenses: fillExpenses(raw.expenses), caisses: fillCaisses(raw.caisses), patrimoine: fillPatrimoine(raw.patrimoine), budget: fillBudget(raw.budget), control: fillControl(raw.control), guide: fillGuide(raw.guide) };
}

export function migrateState(persisted: unknown, _version: number): AppState {
  const raw = (persisted ?? {}) as Partial<AppState>;
  return { ...initialState(todayIso()), ...raw, bascule: fillBascule(raw.bascule), expenses: fillExpenses(raw.expenses), caisses: fillCaisses(raw.caisses), patrimoine: fillPatrimoine(raw.patrimoine), budget: fillBudget(raw.budget), control: fillControl(raw.control), guide: fillGuide(raw.guide) };
}
