import type { SimulationInput } from "./statuses.types";

export const clampShare = (value: number): number => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

export const normalizeInput = (input: SimulationInput): SimulationInput => ({
  ...input,
  salaryShare: clampShare(input.salaryShare),
  dividendShare: clampShare(input.dividendShare),
});
