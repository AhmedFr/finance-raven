import type { BasculeData, Entry, Profile, Source } from "../../domain/model.types";
import type { ExpensesData } from "../../domain/expenses/expenses.types";
import type { ExitCalendar } from "../../domain/exit/exit.types";
import type { ProjectedReceipt } from "../../domain/projection/projection.types";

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
}
