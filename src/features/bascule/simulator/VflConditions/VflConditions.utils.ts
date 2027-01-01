import { formatDay, formatEur } from "../../../../domain/format/format";
import { VFL_THRESHOLD_YEAR } from "../../../../domain/statuses/vflRules.constants";
import type { VflConditionsProps } from "./VflConditions.types";

export function thresholdSentence({ conditions, year, parts }: VflConditionsProps): string {
  const threshold = `Ton revenu fiscal de référence ${conditions.referenceYear} doit être de ${formatEur(conditions.threshold)} au maximum (${parts.toLocaleString("fr-FR")} part(s)).`;
  if (conditions.thresholdIsForYear) return threshold;
  return `${threshold} Ce seuil est celui des options pour ${VFL_THRESHOLD_YEAR} : il est révisé chaque année, vérifie celui de ${year}.`;
}

export function deadlineSentence({ conditions, year }: VflConditionsProps): string {
  const reason = conditions.atCreation ? "à la création, au plus tard le dernier jour du 3e mois qui suit" : "au plus tard le 30 septembre de l'année précédente";
  return `Pour ${year}, l'option se demande ${reason} : ${formatDay(conditions.deadline)}.`;
}
