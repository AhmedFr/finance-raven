import type { SimulationInput } from "./statuses.types";

export const profitOf = (input: SimulationInput, fixedCosts: number): number =>
  input.revenue - input.annualCharges - fixedCosts;

export const lossWarning = (profit: number): string[] =>
  profit < 0 ? ["Le résultat avant rémunération est négatif : aucune rémunération ni dividende n'est calculé."] : [];
