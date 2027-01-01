import type { RuleConstant } from "./statuses.types";

export const VFL_SOURCE_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F23267";
export const VFL_THRESHOLD_YEAR = 2027;

export const VFL_OPTION_THRESHOLD: RuleConstant = {
  id: "vfl_option_rfr_per_part_2027",
  label: "Revenu fiscal de référence 2025 maximal par part pour opter au versement libératoire en 2027 (révisé chaque année)",
  value: 29579,
  unit: "eur",
  sourceUrl: VFL_SOURCE_URL,
  verifiedOn: "2027-01-01",
  verified: true,
};

export const VFL_RULES: RuleConstant[] = [VFL_OPTION_THRESHOLD];
