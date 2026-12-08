import { formatDay, formatEur } from "../format/format";
import { getPreset } from "../rules/rules";
import { tvaStatus, tvaThresholds } from "../thresholds/thresholds";
import type { Activity, Profile } from "../model.types";
import type { SituationLine } from "./dossier.types";
import { BASCULE_FR } from "../../i18n/bascule";

export function tvaRegimeLabel(year: number, caTotal: number, profile: Profile): string {
  const thresholds = tvaThresholds(year, profile);
  const status = tvaStatus(caTotal, thresholds);
  if (status.tone === "good") return `Franchise en base de TVA (seuil ${formatEur(thresholds.base)})`;
  return `TVA applicable (seuil de ${formatEur(thresholds.base)} dépassé en ${year})`;
}

export function buildSituation(profile: Profile, activities: Activity[], year: number, caTotal: number): SituationLine[] {
  const lines: SituationLine[] = [
    { label: "Activité", value: getPreset(profile.activity).label },
    { label: "Date de création", value: formatDay(profile.creationDate) },
    { label: "Déclaration URSSAF", value: profile.urssafFrequency === "mensuelle" ? "Mensuelle" : "Trimestrielle" },
    { label: "Versement libératoire", value: profile.versementLiberatoire ? "Oui" : "Non" },
    { label: "Régime de TVA", value: tvaRegimeLabel(year, caTotal, profile) },
  ];
  for (const a of activities) {
    lines.push({ label: "Activité déclarée", value: `${a.label} (${BASCULE_FR.natures[a.nature]}) : ${BASCULE_FR.activityStatuses[a.status]}` });
  }
  return lines;
}
