import type { SimulationInput } from "./statuses.types";
import type { SocialModel } from "./social.types";
import type { AssumptionSet } from "./scenarios.constants";

export interface OptionContext {
  input: SimulationInput;
  set: AssumptionSet;
  social: SocialModel;
}

export interface OptionOutcome {
  netInPocket: number;
  leftInCompany: number;
  remuneration: number;
  dividends: number;
  cotisations: number;
  incomeTax: number;
  corporateTax: number;
  dividendTax: number;
  fixedCosts: number;
  retirementQuarters: number;
  warnings: string[];
}
