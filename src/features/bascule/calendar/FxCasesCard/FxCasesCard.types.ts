import type { ForeignCurrency } from "../../../../domain/model.types";
import type { BasculeCase } from "../../useBasculeModel.types";

export interface FxCasesCardProps {
  cases: BasculeCase[];
  currencies: ForeignCurrency[];
  today: string;
}
