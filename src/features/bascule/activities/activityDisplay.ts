import type { Activity, ActivityNature, Profile } from "../../../domain/model.types";
import { capKindOfNature } from "../../../domain/activities/activities";
import { capRuleFor } from "../../../domain/exit/capRule";
import { formatEur } from "../../../domain/format/format";

const KIND_LABEL = { services: "services", vente: "vente" } as const;

export function activityCapText(nature: ActivityNature, year: number, profile: Profile): string {
  const kind = capKindOfNature(nature);
  const { globalCap } = capRuleFor(year, profile, [kind]);
  return `Plafond ${year} : ${formatEur(globalCap)} (${KIND_LABEL[kind]})`;
}

export function hasMixedCaps(activities: Activity[]): boolean {
  return new Set(activities.map((a) => capKindOfNature(a.nature))).size > 1;
}

export function mixedActivityNote(year: number, profile: Profile): string {
  const rule = capRuleFor(year, profile, ["services", "vente"]);
  const services = formatEur(rule.servicesCap ?? 0);
  return `Activités mixtes : ton chiffre d'affaires total reste sous ${formatEur(rule.globalCap)} (plafond vente) et la part services sous ${services} (plafond services), pour l'année ${year}.`;
}

export function sourceNamesOf(activity: Activity, sources: { id: string; name: string }[]): string[] {
  return activity.sourceIds.flatMap((id) => sources.find((s) => s.id === id)?.name ?? []);
}
