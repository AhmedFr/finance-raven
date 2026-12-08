import type { Currency, PaymentLag } from "../../../domain/model.types";

export interface ProjectionDraft {
  sourceId: string;
  from: string;
  to: string;
  amount: string;
  currency: Currency;
  lag: PaymentLag;
}

export interface ProjectionValues {
  sourceId: string;
  lag: PaymentLag;
  segment: { from: string; to: string | null; monthlyAmount: number; currency: Currency };
}
