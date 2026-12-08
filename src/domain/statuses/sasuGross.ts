import type { SasuContributions, SocialModel } from "./social.types";

export interface SasuSolution {
  gross: number;
  contributions: SasuContributions;
  employerCost: number;
}

const ITERATIONS = 6;

export function solveGrossFromBudget(budget: number, social: SocialModel, factor: number): SasuSolution {
  if (budget <= 0) {
    return { gross: 0, contributions: { employer: 0, employee: 0, netBeforeTax: 0, netTaxable: 0 }, employerCost: 0 };
  }
  let gross = budget / 1.4;
  let contributions = social.sasuContributions(gross);
  for (let i = 0; i < ITERATIONS; i += 1) {
    const cost = gross + contributions.employer * factor;
    gross *= budget / cost;
    contributions = social.sasuContributions(gross);
  }
  return { gross, contributions, employerCost: gross + contributions.employer * factor };
}
