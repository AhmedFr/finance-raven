import type { Profile } from "../model.types";
import type { CapRule } from "./exit.types";
import { ACTIVITY_PRESETS } from "../rules/rules.constants";
import { creationYearProrata } from "../thresholds/thresholds";

const SERVICES_CAP = ACTIVITY_PRESETS.bnc_ssi.microCap;
const VENTE_CAP = ACTIVITY_PRESETS.bic_vente.microCap;

export function capRuleFor(year: number, profile: Profile, kinds: Array<"services" | "vente">): CapRule {
  const k = creationYearProrata(year, profile);
  const hasVente = kinds.includes("vente");
  const hasServices = kinds.includes("services");
  if (hasVente && hasServices) return { kind: "mixed", globalCap: VENTE_CAP * k, servicesCap: SERVICES_CAP * k };
  if (hasVente) return { kind: "vente", globalCap: VENTE_CAP * k, servicesCap: null };
  return { kind: "services", globalCap: SERVICES_CAP * k, servicesCap: null };
}
