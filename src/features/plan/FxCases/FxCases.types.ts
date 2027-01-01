import type { FxQuotes } from "../../../domain/fx/quotes.types";
import type { ForeignCurrency } from "../../../domain/model.types";
import type { PlanCase } from "../../../domain/plan/plan.types";

export interface FxCasesProps {
  cases: PlanCase[];
  quotes: FxQuotes;
  currencies: ForeignCurrency[];
}
