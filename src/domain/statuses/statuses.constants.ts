import type { RuleConstant } from "./statuses.types";
import { FIXED_COST_RULES } from "./fixedCosts.constants";
import { SCENARIO_RULES } from "./scenarios.constants";
import { TAX_RULES } from "./taxRules.constants";
import { VFL_RULES } from "./vflRules.constants";

export const STATUS_RULES: RuleConstant[] = [...TAX_RULES, ...FIXED_COST_RULES, ...SCENARIO_RULES, ...VFL_RULES];

export function ruleValue(id: string): number {
  const found = STATUS_RULES.find((rule) => rule.id === id);
  if (!found) throw new Error(`Unknown rule ${id}`);
  return found.value;
}

export const LAST_RULES_YEAR = 2026;
