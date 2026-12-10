import { formatMonth } from "../../../domain/format/format";
import { monthIndexOfIso } from "../../../domain/dates/dates";
import type { GoalProjection } from "../../../domain/caisses";

export function envelopeNote(goal: number | null, projection: GoalProjection): string | null {
  if (goal === null) return null;
  if (projection.reached) return "Objectif atteint";
  if (projection.date) return `Atteint vers ${formatMonth(monthIndexOfIso(projection.date))}`;
  return "Pas de rythme pour estimer";
}
