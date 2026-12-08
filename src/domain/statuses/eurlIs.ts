import { corporateTax } from "./corporateTax";
import { dividendTax, eurlExcessDividends, eurlSocialBase } from "./dividends";
import { marginalIncomeTax } from "./ir";
import { fixedCostOf } from "./fixedCosts.constants";
import type { OptionContext, OptionOutcome } from "./outcome.types";
import { minimumCotisationsWarning } from "./minimumCotisations";
import { retirementQuarters } from "./quarters";
import { lossWarning, profitOf } from "./profit";
import { taxableSalary } from "./salaryDeduction";

export function simulateEurlIs({ input, set, social }: OptionContext): OptionOutcome {
  const fixedCosts = fixedCostOf("eurl_is", set.fixedCostLevel);
  const profit = profitOf(input, fixedCosts);
  const budget = Math.max(0, profit) * input.salaryShare;
  const baseCotisations = social.tnsCotisations(budget, input.microActivity) * set.cotisationFactor;
  const warnings = [...lossWarning(profit), ...minimumCotisationsWarning(baseCotisations, budget)];
  const netRemuneration = Math.max(0, budget - baseCotisations);
  const minimumShortfall = Math.max(0, baseCotisations - budget);
  const preTax = Math.max(0, profit) - budget;
  const isTax = corporateTax(preTax);
  const afterTax = preTax - isTax;
  const dividends = afterTax * input.dividendShare;
  const excess = eurlExcessDividends(dividends);
  const extraCotisations =
    excess > 0 ? (social.tnsCotisations(budget + excess, input.microActivity) - social.tnsCotisations(budget, input.microActivity)) *
        set.cotisationFactor : 0;
  const taxableRemuneration = taxableSalary(netRemuneration);
  const incomeTax = marginalIncomeTax(taxableRemuneration, input.otherHouseholdIncome, input.fiscalParts);
  const dividendsTax = dividendTax(dividends, eurlSocialBase(dividends));
  return {
    netInPocket: Math.min(profit, 0) + netRemuneration - minimumShortfall - incomeTax + dividends - dividendsTax - extraCotisations,
    leftInCompany: afterTax - dividends,
    remuneration: budget,
    dividends,
    cotisations: baseCotisations + extraCotisations,
    incomeTax,
    corporateTax: isTax,
    dividendTax: dividendsTax,
    fixedCosts,
    retirementQuarters: retirementQuarters(netRemuneration),
    warnings,
  };
}
