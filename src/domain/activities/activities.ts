import type { Activity, ActivityNature, ActivityType, Profile } from "../model.types";

const NATURE_OF_TYPE: Record<ActivityType, ActivityNature> = {
  bnc_ssi: "bnc",
  bnc_cipav: "bnc",
  bic_services: "bic_services",
  bic_vente: "bic_vente",
};

export const natureOfActivityType = (t: ActivityType): ActivityNature => NATURE_OF_TYPE[t];

export const capKindOfNature = (n: ActivityNature): "services" | "vente" => (n === "bic_vente" ? "vente" : "services");

export const undeclaredActivities = (activities: Activity[]): Activity[] =>
  activities.filter((a) => a.status !== "declaree" && a.sourceIds.length > 0);

const GUICHET_UNIQUE = "formalites.entreprises.gouv.fr";

export function procedureHint(activity: Activity): string | null {
  if (activity.status === "declaree") return null;
  if (activity.status === "a_declarer") {
    return `Déclare cette activité sur le guichet unique (${GUICHET_UNIQUE}), rubrique modification de ton entreprise, avant de facturer.`;
  }
  return `Si tu te lances, déclare d'abord cette activité sur le guichet unique (${GUICHET_UNIQUE}) avant de facturer.`;
}

export function natureOfSource(sourceId: string, activities: Activity[], profile: Profile): ActivityNature {
  const linked = activities.find((a) => a.status !== "idee" && a.sourceIds.includes(sourceId));
  return linked ? linked.nature : natureOfActivityType(profile.activity);
}
