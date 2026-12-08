import type { AppState } from "./appStore.types";
import { todayIso } from "../domain/dates/dates";
import { defaultBascule, initialState } from "./defaults";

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

export function migrateState(persisted: unknown, _version: number): AppState {
  const raw = (persisted ?? {}) as Partial<AppState>;
  return { ...initialState(todayIso()), ...raw, bascule: fillBascule(raw.bascule) };
}
