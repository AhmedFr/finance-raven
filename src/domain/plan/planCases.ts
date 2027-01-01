import { FX_CASES } from "../fx/quotes.constants";
import type { PlanCase, YearPlan } from "./plan.types";

export const planCases = (build: (factor: number) => YearPlan): PlanCase[] =>
  FX_CASES.map(({ id, factor }) => ({ id, factor, totals: build(factor).totals }));
