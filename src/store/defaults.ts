import type { BasculeData, PaidFlags, Profile } from "../domain/model.types";
import type { ExpensesData } from "../domain/expenses/expenses.types";
import { defaultPatrimoine } from "../domain/assets";
import { defaultCaisses } from "../domain/caisses";
import type { AppState } from "./appStore.types";
import { defaultBudget } from "../domain/budget";
import { defaultControl } from "../domain/control";
import { defaultGuide } from "../domain/guide";
import { DEFAULT_FX_TO_EUR } from "../domain/rules/rules.constants";
import { DEFAULT_QUESTIONS } from "./defaults.constants";

export function defaultProfile(today: string): Profile {
  return {
    activity: "bnc_ssi",
    creationDate: today,
    urssafFrequency: "mensuelle",
    acre: false,
    versementLiberatoire: false,
    fiscalParts: 1,
    otherIncomeByYear: {},
    monthlyBudget: 2000,
    cfePerYear: 500,
    fxToEur: { ...DEFAULT_FX_TO_EUR },
    rateOverrides: {},
  };
}

export const emptyPaid = (): PaidFlags => ({ urssaf: {}, ir: {}, cfe: {} });

export function defaultBascule(): BasculeData {
  return {
    activities: [],
    projections: [],
    scenarios: [],
    questions: DEFAULT_QUESTIONS.map((text, i) => ({ id: `default-question-${i + 1}`, text, answer: null })),
    charges: [],
    accountantMeetingDate: null,
    goals: "",
  };
}

export const defaultBudgetData = defaultBudget;

export const defaultControlData = defaultControl;

export const defaultExpenses = (): ExpensesData => ({ purchases: [], subscriptions: [] });

export function initialState(today: string): AppState {
  return {
    onboarded: false,
    profile: defaultProfile(today),
    sources: [],
    entries: [],
    paid: emptyPaid(),
    bascule: defaultBascule(),
    expenses: defaultExpenses(),
    caisses: defaultCaisses(),
    patrimoine: defaultPatrimoine(),
    budget: defaultBudget(),
    control: defaultControl(),
    guide: defaultGuide(),
    ui: { year: null },
    lastExportAt: null,
  };
}
