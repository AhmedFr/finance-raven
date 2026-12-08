import { simulateAll } from "./simulate";
import { STATUS_RULES } from "./statuses.constants";
import type { SimulationInput, StatusEngine } from "./statuses.types";
import { createEngine, createSocialModel } from "./socialModel";

export async function loadStatusEngine(): Promise<StatusEngine> {
  const { default: rules } = await import("modele-social");
  const engine = createEngine(rules);
  const models = new Map<number, ReturnType<typeof createSocialModel>>();
  const modelFor = (year: number) => {
    const existing = models.get(year);
    if (existing) return existing;
    const created = createSocialModel(engine, year);
    models.set(year, created);
    return created;
  };
  return {
    id: "publicodes",
    simulate: (input: SimulationInput) => simulateAll(input, modelFor(input.year)),
    rules: () => STATUS_RULES,
  };
}
