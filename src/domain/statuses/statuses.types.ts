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
}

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
  rules(): RuleConstant[];
}
