export type ActivityType = "bnc_ssi" | "bnc_cipav" | "bic_services" | "bic_vente";
export type Currency = "EUR" | "USD" | "GBP" | "CHF";
export type ForeignCurrency = Exclude<Currency, "EUR">;
export type ClientZone = "FR" | "UE" | "HORS_UE";
export type UrssafFrequency = "mensuelle" | "trimestrielle";
export type EntryStatus = "recu" | "prevu";
export type Tone = "good" | "warn" | "crit" | "neutral";

/** Percent values, e.g. 25.6 means 25.6 %. */
export interface ActivityRates {
  cotisRate: number;
  cfpRate: number;
  vflRate: number;
  abattementRate: number;
}

export interface ActivityPreset extends ActivityRates {
  id: ActivityType;
  label: string;
  example: string;
  microCap: number;
  tvaBase: number;
  tvaMajore: number;
}

export interface Profile {
  activity: ActivityType;
  creationDate: string;
  urssafFrequency: UrssafFrequency;
  acre: boolean;
  versementLiberatoire: boolean;
  fiscalParts: number;
  /** Keyed by year as string, e.g. { "2026": 12000 }. */
  otherIncomeByYear: Record<string, number>;
  monthlyBudget: number;
  cfePerYear: number;
  fxToEur: Record<ForeignCurrency, number>;
  rateOverrides: Partial<ActivityRates>;
}

export interface Source {
  id: string;
  name: string;
  currency: Currency;
  zone: ClientZone;
}

export interface Entry {
  id: string;
  date: string;
  sourceId: string;
  label: string;
  amount: number;
  currency: Currency;
  /** EUR value to declare: full amount × market rate on the receipt day, before bank fees. null = estimate with fxToEur. */
  eurReceived: number | null;
  status: EntryStatus;
  zone: ClientZone;
}

export interface PaidFlags {
  urssaf: Record<string, boolean>;
  ir: Record<string, boolean>;
  cfe: Record<string, boolean>;
}

export type ActivityNature = "bnc" | "bic_services" | "bic_vente" | "bic_location";
export type ActivityStatus = "declaree" | "a_declarer" | "idee";
export type StatusOption = "micro" | "ei_reel" | "eurl_is" | "sasu_is";
export type PaymentLag = 0 | 1;

export interface Activity {
  id: string;
  label: string;
  nature: ActivityNature;
  status: ActivityStatus;
  sourceIds: string[];
  invoiceMentions: string[];
  insurance: string | null;
  notes: string;
}

export interface ProjectionSegment {
  id: string;
  from: string;
  to: string | null;
  monthlyAmount: number;
  currency: Currency;
}

export interface SourceProjection {
  sourceId: string;
  lagMonths: PaymentLag;
  segments: ProjectionSegment[];
}

export interface StatusScenario {
  year: number;
  revenueOverride: number | null;
  annualCharges: number | null;
  salaryShare: number;
  dividendShare: number;
  fiscalParts: number | null;
  otherHouseholdIncome: number | null;
}

export interface AccountantQuestion {
  id: string;
  text: string;
  answer: string | null;
}

export interface AnnualCharge {
  id: string;
  year: number;
  label: string;
  amount: number;
}

export interface BasculeData {
  activities: Activity[];
  projections: SourceProjection[];
  scenarios: StatusScenario[];
  questions: AccountantQuestion[];
  charges: AnnualCharge[];
  accountantMeetingDate: string | null;
  goals: string;
}
