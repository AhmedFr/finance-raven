import type { FxRates } from "../fx/quotes.types";
import type { Ledger } from "../ledger/ledger.types";
import type { Currency, Entry, Profile, Source, SourceProjection } from "../model.types";

export type ReceiptKind = "received" | "planned" | "projected";

export interface ForecastReceipt {
  date: string;
  eur: number;
  currency: Currency;
  kind: ReceiptKind;
  sourceId: string;
  late: boolean;
}

export interface ForecastInput {
  profile: Profile;
  sources: Source[];
  entries: Entry[];
  projections: SourceProjection[];
  fx: FxRates;
  today: string;
  untilMonthIndex: number;
}

export interface Forecast {
  today: string;
  untilMonthIndex: number;
  receipts: ForecastReceipt[];
  ledger: Ledger;
}

export interface RepricedInput {
  profile: Profile;
  entries: Entry[];
}

export interface YearRevenue {
  received: number;
  planned: number;
  projected: number;
  total: number;
}

export interface ReserveSuggestion {
  year: number;
  revenue: YearRevenue;
  social: number;
  cfp: number;
  incomeTax: number;
  versementLiberatoire: boolean;
  total: number;
  exactPercent: number;
  percent: number;
}
