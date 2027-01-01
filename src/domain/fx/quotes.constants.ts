import type { FxCase } from "./quotes.types";

export const FX_VARIATION = 0.05;

export const FX_CASES: FxCase[] = [
  { id: "low", factor: 1 - FX_VARIATION },
  { id: "mid", factor: 1 },
  { id: "high", factor: 1 + FX_VARIATION },
];

export const FX_LOOKBACK_DAYS = 90;
