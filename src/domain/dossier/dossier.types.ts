import type { Activity, AccountantQuestion, AnnualCharge, Currency, Entry, Profile, Source } from "../model.types";
import type { Category } from "../budget/budget.types";
import type { ExpensesData } from "../expenses/expenses.types";
import type { ProjectedReceipt } from "../projection/projection.types";
import type { SimulationInput, StatusResult } from "../statuses/statuses.types";

export type CaKind = "real" | "planned" | "projected";

export interface CaRow {
  year: number;
  sourceId: string;
  sourceName: string;
  currency: Currency;
  kind: CaKind;
  amount: number;
  eur: number;
}

export interface CaBreakdownInput {
  entries: Entry[];
  receipts: ProjectedReceipt[];
  sources: Source[];
  profile: Profile;
}

export interface SituationLine {
  label: string;
  value: string;
}

export interface SimulationSnapshot {
  input: SimulationInput;
  results: StatusResult[];
}

export interface DossierCsvInput {
  today: string;
  profile: Profile;
  activities: Activity[];
  entries: Entry[];
  caRows: CaRow[];
  charges: AnnualCharge[];
  expenses: ExpensesData;
  categories: Category[];
  years: number[];
  questions: AccountantQuestion[];
  goals: string;
  simulation: SimulationSnapshot | null;
}

export interface DossierCsv {
  filename: string;
  content: string;
}
