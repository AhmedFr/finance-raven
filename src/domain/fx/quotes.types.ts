import type { ForeignCurrency } from "../model.types";

export type FxSource = "bce" | "profil";

export interface FxQuote {
  currency: ForeignCurrency;
  rate: number;
  date: string | null;
  source: FxSource;
}

export type FxQuotes = Record<ForeignCurrency, FxQuote>;
export type FxRates = Record<ForeignCurrency, number>;
export type FxCaseId = "low" | "mid" | "high";

export interface FxCase {
  id: FxCaseId;
  factor: number;
}
