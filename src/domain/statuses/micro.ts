import { ACTIVITY_PRESETS } from "../rules/rules.constants";
import { taxableMicro } from "../tax/tax";
import { marginalIncomeTax } from "./ir";
import { fixedCostOf } from "./fixedCosts.constants";
import type { OptionContext, OptionOutcome } from "./outcome.types";
import { retirementQuarters } from "./quarters";

export function simulateMicro({ input, set }: OptionContext): OptionOutcome {
  const preset = ACTIVITY_PRESETS[input.microActivity];
  const revenue = Math.max(0, input.revenue);
  const cotisations = (revenue * (preset.cotisRate + preset.cfpRate)) / 100;
  const taxable = taxableMicro(revenue, preset.abattementRate);
  const incomeTax = marginalIncomeTax(taxable, input.otherHouseholdIncome, input.fiscalParts);
  const fixedCosts = fixedCostOf("micro", set.fixedCostLevel);
  const warnings: string[] = [];
  if (revenue > preset.microCap) {
    warnings.push("Le chiffre d'affaires dépasse le plafond micro : le régime n'est toléré qu'une seule année de dépassement.");
  }
  return {
    netInPocket: revenue - cotisations - incomeTax - input.annualCharges - fixedCosts,
    leftInCompany: 0,
    remuneration: revenue,
    dividends: 0,
    cotisations,
    incomeTax,
    corporateTax: 0,
    dividendTax: 0,
    fixedCosts,
    retirementQuarters: retirementQuarters((revenue * (100 - preset.abattementRate)) / 100),
    warnings,
  };
}
