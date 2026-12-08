import type { RuleConstant } from "./statuses.types";
import type { Level } from "./fixedCosts.constants";

export interface AssumptionSet {
  id: "pessimistic" | "central" | "optimistic";
  fixedCostLevel: Level;
  cotisationFactor: number;
}

export const ASSUMPTION_SETS: AssumptionSet[] = [
  { id: "pessimistic", fixedCostLevel: "high", cotisationFactor: 1.03 },
  { id: "central", fixedCostLevel: "mid", cotisationFactor: 1 },
  { id: "optimistic", fixedCostLevel: "low", cotisationFactor: 0.98 },
];

export const SCENARIO_RULES: RuleConstant[] = ASSUMPTION_SETS.filter((s) => s.id !== "central").map((s) => ({
  id: `cotisation_factor_${s.id}`,
  label: `Écart de cotisations du scénario ${s.id === "pessimistic" ? "pessimiste" : "optimiste"} (régularisation, options facultatives)`,
  value: s.cotisationFactor,
  unit: "ratio" as const,
  sourceUrl: "https://mon-entreprise.urssaf.fr/simulateurs/comparaison-statuts",
  verifiedOn: "2026-12-08",
  verified: false,
}));
