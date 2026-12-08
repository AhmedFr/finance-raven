import type { ExitCalendarInput } from "./exit.types";
import { ACTIVITY_PRESETS } from "../rules/rules.constants";
import { capKindOfNature } from "../activities/activities";
import { capKindOfProfile } from "./yearFigures";
import { creationYearProrata, tvaThresholds } from "../thresholds/thresholds";

export interface TvaPair {
  base: number;
  majore: number;
}

export interface TvaLimits {
  total: TvaPair;
  services: TvaPair | null;
}

export function tvaLimits(input: ExitCalendarInput, year: number): TvaLimits {
  const { profile, activities } = input;
  const kinds = new Set([
    capKindOfProfile(profile),
    ...activities.filter((a) => a.status !== "idee").map((a) => capKindOfNature(a.nature)),
  ]);
  if (!kinds.has("vente") || !kinds.has("services")) return { total: tvaThresholds(year, profile), services: null };
  const k = creationYearProrata(year, profile);
  const vente = ACTIVITY_PRESETS.bic_vente;
  const services = ACTIVITY_PRESETS.bnc_ssi;
  return {
    total: { base: vente.tvaBase * k, majore: vente.tvaMajore * k },
    services: { base: services.tvaBase * k, majore: services.tvaMajore * k },
  };
}
