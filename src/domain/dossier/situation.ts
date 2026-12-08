import { formatDay, formatEur } from "../format/format";
import { getPreset } from "../rules/rules";
import { tvaThresholds } from "../thresholds/thresholds";
import { yearOf } from "../dates/dates";
import { eurOf } from "../ledger/ledger";
import type { Activity, Entry, Profile } from "../model.types";
import type { SituationLine } from "./dossier.types";
import { BASCULE_FR } from "../../i18n/bascule";

export function receivedFrCaOfYear(entries: Entry[], profile: Profile, year: number): number {
  return entries
    .filter((e) => e.status === "recu" && e.zone === "FR" && yearOf(e.date) === year)
    .reduce((sum, e) => sum + eurOf(e, profile), 0);
}

export function tvaRegimeLabel(year: number, caReceivedFr: number, profile: Profile): string {
  const { base, majore } = tvaThresholds(year, profile);
  if (caReceivedFr > majore) {
    return `Seuil majoré de ${formatEur(majore)} dépassé en ${year} : TVA due dès le dépassement`;
  }
  if (caReceivedFr > base) {
    return `Seuil de base de ${formatEur(base)} dépassé en ${year}, TVA due à partir du 1er janvier ${year + 1} sauf dépassement du seuil majoré de ${formatEur(majore)}`;
  }
  return `Franchise en base de TVA (seuil de base ${formatEur(base)})`;
}

export function buildSituation(profile: Profile, activities: Activity[], year: number, entries: Entry[]): SituationLine[] {
  const lines: SituationLine[] = [
    { label: "Activité", value: getPreset(profile.activity).label },
    { label: "Date de création", value: formatDay(profile.creationDate) },
    { label: "Déclaration URSSAF", value: profile.urssafFrequency === "mensuelle" ? "Mensuelle" : "Trimestrielle" },
    { label: "Versement libératoire", value: profile.versementLiberatoire ? "Oui" : "Non" },
    { label: "Régime de TVA", value: tvaRegimeLabel(year, receivedFrCaOfYear(entries, profile, year), profile) },
  ];
  for (const a of activities) {
    lines.push({ label: "Activité suivie", value: `${a.label} (${BASCULE_FR.natures[a.nature]}) : ${BASCULE_FR.activityStatuses[a.status]}` });
  }
  return lines;
}
