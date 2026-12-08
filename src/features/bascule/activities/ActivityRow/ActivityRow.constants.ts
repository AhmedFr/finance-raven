import type { ActivityStatus, Tone } from "../../../../domain/model.types";

export const STATUS_TONE: Record<ActivityStatus, Tone> = { declaree: "good", a_declarer: "warn", idee: "neutral" };

export const ACTIVITY_ROW_FR = {
  sources: "Sources",
  noSources: "Aucune source liée",
  mentions: "Mentions sur la facture",
  insurance: "Assurance",
  notes: "Notes",
  cap: "Plafond",
  procedure: "Démarche",
  confirm: "Confirmer",
} as const;
