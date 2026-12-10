import type { AppState, AppStore } from "./appStore.types";
import { todayIso } from "../domain/dates/dates";
import type { ExpensesData } from "../domain/expenses/expenses.types";
import { defaultBascule, defaultExpenses, initialState } from "./defaults";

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

export function mergePersisted(persisted: unknown, current: AppStore): AppStore {
  const raw = (typeof persisted === "object" && persisted !== null ? persisted : {}) as Partial<AppStore>;
  return { ...current, ...raw, bascule: fillBascule(raw.bascule), expenses: fillExpenses(raw.expenses) };
}

export function migrateState(persisted: unknown, _version: number): AppState {
  const raw = (persisted ?? {}) as Partial<AppState>;
  return { ...initialState(todayIso()), ...raw, bascule: fillBascule(raw.bascule), expenses: fillExpenses(raw.expenses) };
}
