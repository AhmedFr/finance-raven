import { bestSplit } from "./bestSplit";
import { simulateAll, simulateOne } from "./simulate";
import { LAST_RULES_YEAR, STATUS_RULES } from "./statuses.constants";
import type { StatusEngine } from "./statuses.types";
import { createEngine, createSocialModel } from "./socialModel";

export async function loadStatusEngine(): Promise<StatusEngine> {
  const { default: rules } = await import("modele-social");
  const engine = createEngine(rules);
  const models = new Map<number, ReturnType<typeof createSocialModel>>();
  const modelFor = (requested: number) => {
    const year = Math.min(requested, LAST_RULES_YEAR);
    const existing = models.get(year);
    if (existing) return existing;
    const created = createSocialModel(engine, year);
    models.set(year, created);
    return created;
  };
  return {
    id: "publicodes",
    simulate: (input) => simulateAll(input, modelFor(input.year)),
    simulateOption: (option, input) => simulateOne(option, input, modelFor(input.year)),
    bestSplit: (option, input) => bestSplit(option, input, modelFor(input.year)),
    rules: () => STATUS_RULES,
  };
}
