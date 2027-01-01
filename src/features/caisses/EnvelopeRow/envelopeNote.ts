import { formatMonth } from "../../../domain/format/format";
import { monthIndexOfIso } from "../../../domain/dates/dates";
import type { GoalProjection } from "../../../domain/caisses";

export function envelopeNote(goal: number | null, projection: GoalProjection): string | null {
  if (goal === null) return null;
  if (projection.reached) return "Objectif atteint";
  const month = (iso: string) => formatMonth(monthIndexOfIso(iso));
  if (projection.date) {
    const basis = projection.basis === "receipts" ? "selon tes encaissements à venir" : "selon ton rythme des 3 derniers mois";
    return `Atteint vers ${month(projection.date)}, ${basis}`;
  }
  if (projection.basis === "receipts" && projection.until) {
    return `Pas atteint d'ici ${month(projection.until)} avec tes encaissements à venir`;
  }
  return "Pas de rythme pour estimer";
}
