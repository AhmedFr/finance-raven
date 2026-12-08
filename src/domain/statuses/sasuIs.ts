import { corporateTax } from "./corporateTax";
import { dividendTax } from "./dividends";
import { marginalIncomeTax } from "./ir";
import { fixedCostOf } from "./fixedCosts.constants";
import type { OptionContext, OptionOutcome } from "./outcome.types";
import { retirementQuarters } from "./quarters";
import { lossWarning, profitOf } from "./profit";
import { solveGrossFromBudget } from "./sasuGross";
import { ruleValue } from "./statuses.constants";

export function simulateSasuIs({ input, set, social }: OptionContext): OptionOutcome {
  const fixedCosts = fixedCostOf("sasu_is", set.fixedCostLevel);
  const profit = profitOf(input, fixedCosts);
  const warnings = lossWarning(profit);
  const budget = Math.max(0, profit) * input.salaryShare;
  const { gross, contributions, employerCost } = solveGrossFromBudget(budget, social, set.cotisationFactor);
  const employerPart = contributions.employer * set.cotisationFactor;
  const employeePart = contributions.employee * set.cotisationFactor;
  const net = gross - employeePart;
  const preTax = Math.max(0, profit) - employerCost;
  const isTax = corporateTax(preTax);
  const afterTax = preTax - isTax;
  const dividends = afterTax * input.dividendShare;
  const taxable = contributions.netTaxable * (1 - ruleValue("salary_deduction"));
  const incomeTax = marginalIncomeTax(taxable, input.otherHouseholdIncome, input.fiscalParts);
  const dividendsTax = dividendTax(dividends);
  if (gross <= 0) {
    warnings.push("Une SASU sans salaire ne valide aucun trimestre de retraite et n'ouvre aucun droit lié au salaire.");
  }
  return {
    netInPocket: Math.min(profit, 0) + net - incomeTax + dividends - dividendsTax,
    leftInCompany: afterTax - dividends,
    remuneration: employerCost,
    dividends,
    cotisations: employerPart + employeePart,
    incomeTax,
    corporateTax: isTax,
    dividendTax: dividendsTax,
    fixedCosts,
    retirementQuarters: gross > 0 ? retirementQuarters(gross) : 0,
    warnings,
  };
}
