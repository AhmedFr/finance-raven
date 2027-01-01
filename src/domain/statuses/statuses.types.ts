import type { ActivityType, StatusOption } from "../model.types";

export interface SimulationInput {
  year: number;
  revenue: number;
  annualCharges: number;
  salaryShare: number;
  dividendShare: number;
  fiscalParts: number;
  otherHouseholdIncome: number;
  microActivity: ActivityType;
  microTax: MicroTax;
  vflRate: number;
}

export type MicroTax = "bareme" | "vfl";

export type SplitOption = "eurl_is" | "sasu_is";

export interface Range {
  low: number;
  mid: number;
  high: number;
}

export interface Assumption {
  id: string;
  label: string;
  verified: boolean;
  sourceUrl: string | null;
}

export interface StatusResult {
  option: StatusOption;
  label: string;
  available: boolean;
  warnings: string[];
  netInPocket: Range;
  leftInCompany: Range;
  remuneration: number;
  dividends: number;
  cotisations: number;
  incomeTax: number;
  corporateTax: number;
  dividendTax: number;
  fixedCosts: number;
  retirementQuarters: number;
  assumptions: Assumption[];
}

export interface BestSplit {
  salaryShare: number;
  dividendShare: number;
  result: StatusResult;
}

export interface RuleConstant {
  id: string;
  label: string;
  value: number;
  unit: "eur" | "ratio" | "count" | "hours";
  sourceUrl: string;
  verifiedOn: string;
  verified: boolean;
}

export interface StatusEngine {
  id: "publicodes" | "native";
  simulate(input: SimulationInput): StatusResult[];
  simulateOption(option: StatusOption, input: SimulationInput): StatusResult;
  bestSplit(option: SplitOption, input: SimulationInput): BestSplit;
  rules(): RuleConstant[];
}
