import type { StatusOption } from "../model.types";
import type { RuleConstant } from "./statuses.types";

const URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F37383";
export type Level = "low" | "mid" | "high";

const COSTS: Record<StatusOption, Record<Level, number>> = {
  micro: { low: 0, mid: 0, high: 100 },
  ei_reel: { low: 1000, mid: 1500, high: 2500 },
  eurl_is: { low: 1850, mid: 2550, high: 4000 },
  sasu_is: { low: 1850, mid: 2550, high: 4000 },
};

const LABELS: Record<StatusOption, string> = {
  micro: "Coûts fixes annuels micro (banque dédiée, estimation de marché)",
  ei_reel: "Coûts fixes annuels EI au réel (comptable, banque, estimation de marché)",
  eurl_is: "Coûts fixes annuels EURL (comptable, banque, création étalée, estimation de marché)",
  sasu_is: "Coûts fixes annuels SASU (comptable, banque, création étalée, estimation de marché)",
};

export const fixedCostOf = (option: StatusOption, level: Level): number => COSTS[option][level];

export const FIXED_COST_RULES: RuleConstant[] = (Object.keys(COSTS) as StatusOption[]).flatMap((option) =>
  (["low", "mid", "high"] as const).map((level) => ({
    id: `fixed_costs_${option}_${level}`,
    label: `${LABELS[option]}, niveau ${level}`,
    value: COSTS[option][level],
    unit: "eur" as const,
    sourceUrl: URL,
    verifiedOn: "2026-12-08",
    verified: false,
  })),
);
