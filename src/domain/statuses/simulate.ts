import type { StatusOption } from "../model.types";
import { normalizeInput } from "./clampShare";
import { assumptionsFor } from "./assumptions";
import { simulateEiReel } from "./eiReel";
import { simulateEurlIs } from "./eurlIs";
import { simulateMicro } from "./micro";
import type { OptionContext, OptionOutcome } from "./outcome.types";
import { yearWarnings } from "./yearRules";
import { toRange } from "./range";
import { simulateSasuIs } from "./sasuIs";
import { ASSUMPTION_SETS } from "./scenarios.constants";
import type { SocialModel } from "./social.types";
import type { SimulationInput, StatusResult } from "./statuses.types";

export interface OptionDefinition {
  option: StatusOption;
  label: string;
  run: (context: OptionContext) => OptionOutcome;
}

export const OPTION_DEFINITIONS: OptionDefinition[] = [
  { option: "micro", label: "Micro-entreprise", run: simulateMicro },
  { option: "ei_reel", label: "Entreprise individuelle au réel", run: simulateEiReel },
  { option: "eurl_is", label: "EURL à l'IS", run: simulateEurlIs },
  { option: "sasu_is", label: "SASU à l'IS", run: simulateSasuIs },
];

export function resultOf(definition: OptionDefinition, input: SimulationInput, social: SocialModel): StatusResult {
  const outcomes = ASSUMPTION_SETS.map((set) => definition.run({ input, set, social }));
  const central = outcomes[1];
  const warnings = [...central.warnings, ...yearWarnings(input.year)];
  return {
    option: definition.option,
    label: definition.label,
    available: true,
    warnings,
    netInPocket: toRange(outcomes.map((o) => o.netInPocket)),
    leftInCompany: toRange(outcomes.map((o) => o.leftInCompany)),
    remuneration: central.remuneration,
    dividends: central.dividends,
    cotisations: central.cotisations,
    incomeTax: central.incomeTax,
    corporateTax: central.corporateTax,
    dividendTax: central.dividendTax,
    fixedCosts: central.fixedCosts,
    retirementQuarters: central.retirementQuarters,
    assumptions: assumptionsFor(definition.option, input.year),
  };
}

export function definitionOf(option: StatusOption): OptionDefinition {
  return OPTION_DEFINITIONS.find((definition) => definition.option === option)!;
}

export function simulateOne(option: StatusOption, rawInput: SimulationInput, social: SocialModel): StatusResult {
  return resultOf(definitionOf(option), normalizeInput(rawInput), social);
}

export function simulateAll(rawInput: SimulationInput, social: SocialModel): StatusResult[] {
  const input = normalizeInput(rawInput);
  return OPTION_DEFINITIONS.map((definition) => resultOf(definition, input, social));
}
