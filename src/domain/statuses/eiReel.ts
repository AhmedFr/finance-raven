import { marginalIncomeTax } from "./ir";
import { fixedCostOf } from "./fixedCosts.constants";
import type { OptionContext, OptionOutcome } from "./outcome.types";
import { minimumCotisationsWarning } from "./minimumCotisations";
import { retirementQuarters } from "./quarters";
import { lossWarning, profitOf } from "./profit";

export function simulateEiReel({ input, set, social }: OptionContext): OptionOutcome {
  const fixedCosts = fixedCostOf("ei_reel", set.fixedCostLevel);
  const profit = profitOf(input, fixedCosts);
  const base = Math.max(0, profit);
  const cotisations = social.tnsCotisations(base, input.microActivity) * set.cotisationFactor;
  const warnings = [...lossWarning(profit), ...minimumCotisationsWarning(cotisations, base)];
  const net = base - cotisations;
  const incomeTax = marginalIncomeTax(net, input.otherHouseholdIncome, input.fiscalParts);
  return {
    netInPocket: Math.min(profit, 0) + net - incomeTax,
    leftInCompany: 0,
    remuneration: base,
    dividends: 0,
    cotisations,
    incomeTax,
    corporateTax: 0,
    dividendTax: 0,
    fixedCosts,
    retirementQuarters: retirementQuarters(net),
    warnings,
  };
}
