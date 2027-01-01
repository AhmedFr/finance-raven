import type { RepricedInput } from "../../domain/forecast/forecast.types";
import type { FxCase, FxQuotes } from "../../domain/fx/quotes.types";
import type { BasculeData, Entry, ForeignCurrency, Profile, Source } from "../../domain/model.types";
import type { ExpensesData } from "../../domain/expenses/expenses.types";
import type { ExitCalendar } from "../../domain/exit/exit.types";
import type { ProjectedReceipt } from "../../domain/projection/projection.types";

export interface BasculeCase extends FxCase {
  calendar: ExitCalendar;
}

export interface BasculeModel {
  today: string;
  profile: Profile;
  sources: Source[];
  entries: Entry[];
  bascule: BasculeData;
  expenses: ExpensesData;
  years: number[];
  receipts: ProjectedReceipt[];
  calendar: ExitCalendar;
  forecast: RepricedInput;
  quotes: FxQuotes;
  foreignCurrencies: ForeignCurrency[];
  cases: BasculeCase[];
}
