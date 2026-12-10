import type { SplitRule } from "../../../domain/caisses";
import { parseDecimal } from "../numbers";
import type { RuleDraft, ShareDraft } from "./SplitRuleScreen.types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (value: number) => String(value);

export function ruleToDraft(rule: SplitRule, trackFrom: string | null = null): RuleDraft {
  const percent = rule.steps.find((s) => s.kind === "percent_of_gross");
  const fixed = rule.steps.find((s) => s.kind === "fixed");
  const remainder = rule.steps.find((s) => s.kind === "remainder");
  return {
    reserveEnvelopeId: percent?.kind === "percent_of_gross" ? percent.envelopeId : "",
    reservePercent: percent?.kind === "percent_of_gross" ? text(percent.percent) : "0",
    fixedEnvelopeId: fixed?.kind === "fixed" ? fixed.envelopeId : "",
    fixedAmount: fixed?.kind === "fixed" ? text(fixed.amount) : "0",
    trackFrom: trackFrom ?? "",
    shares: remainder?.kind === "remainder"
      ? remainder.shares.map((s) => ({ envelopeId: s.envelopeId, percent: text(s.percent), capAtGoal: s.capAtGoal }))
      : [],
  };
}

const number = (value: string) => parseDecimal(value) ?? 0;

export function draftToRule(draft: RuleDraft): SplitRule {
  const steps: SplitRule["steps"] = [];
  if (draft.reserveEnvelopeId !== "") steps.push({ kind: "percent_of_gross", envelopeId: draft.reserveEnvelopeId, percent: number(draft.reservePercent) });
  if (draft.fixedEnvelopeId !== "") steps.push({ kind: "fixed", envelopeId: draft.fixedEnvelopeId, amount: number(draft.fixedAmount) });
  if (draft.shares.length > 0) {
    steps.push({ kind: "remainder", shares: draft.shares.map((s) => ({ envelopeId: s.envelopeId, percent: number(s.percent), capAtGoal: s.capAtGoal })) });
  }
  return { steps };
}

export function unreadableFields(draft: RuleDraft): string[] {
  const issues: string[] = [];
  if (draft.reserveEnvelopeId !== "" && parseDecimal(draft.reservePercent) === null) issues.push("Le pourcentage du brut n'est pas un nombre.");
  if (draft.fixedEnvelopeId !== "" && parseDecimal(draft.fixedAmount) === null) issues.push("Le montant fixe n'est pas un nombre.");
  if (draft.shares.some((s) => parseDecimal(s.percent) === null)) issues.push("Un pourcentage du reste n'est pas un nombre.");
  if (draft.trackFrom !== "" && !ISO_DATE.test(draft.trackFrom)) issues.push("La date de départ de la répartition n'est pas valide.");
  return issues;
}

export function sharesTotal(shares: ShareDraft[]): number {
  return Math.round(shares.reduce((sum, s) => sum + number(s.percent), 0) * 100) / 100;
}
