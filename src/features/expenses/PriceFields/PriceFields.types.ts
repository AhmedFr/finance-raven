import type { Currency } from "../../../domain/model.types";
import type { PricePeriod } from "../../../domain/expenses/expenses.types";

export interface PriceDraft {
  planLabel: string;
  amount: string;
  currency: Currency;
  period: PricePeriod;
  from: string;
}

export interface PriceFieldsProps {
  draft: PriceDraft;
  onChange: (patch: Partial<PriceDraft>) => void;
  planLabelText: string;
  dateLabelText: string;
  wideClassName: string;
}
