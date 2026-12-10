import type { Envelope, SplitRule, SplitRuleIssue, SplitRuleIssueCode } from "./caisses.types";

const MESSAGES: Record<SplitRuleIssueCode, string> = {
  unknown_envelope: "Cette étape cible une caisse qui n'existe plus.",
  percent_out_of_range: "Un pourcentage doit être compris entre 0 et 100.",
  negative_amount: "Un montant fixe ne peut pas être négatif.",
  shares_over_100: "Le total des parts du reste dépasse 100 %.",
  duplicate_remainder: "Une seule étape « le reste » est possible.",
  duplicate_share: "Une même caisse ne peut apparaître qu'une fois dans le reste.",
};

const outOfRange = (p: number) => !Number.isFinite(p) || p < 0 || p > 100;

export function validateSplitRule(rule: SplitRule, envelopes: Envelope[]): SplitRuleIssue[] {
  const known = new Set(envelopes.map((e) => e.id));
  const issues: SplitRuleIssue[] = [];
  const add = (code: SplitRuleIssueCode, stepIndex: number) => issues.push({ code, stepIndex, message: MESSAGES[code] });
  let remainders = 0;
  rule.steps.forEach((step, i) => {
    if (step.kind === "percent_of_gross") {
      if (!known.has(step.envelopeId)) add("unknown_envelope", i);
      if (outOfRange(step.percent)) add("percent_out_of_range", i);
      return;
    }
    if (step.kind === "fixed") {
      if (!known.has(step.envelopeId)) add("unknown_envelope", i);
      if (!Number.isFinite(step.amount) || step.amount < 0) add("negative_amount", i);
      return;
    }
    remainders += 1;
    if (remainders > 1) add("duplicate_remainder", i);
    const seen = new Set<string>();
    let sum = 0;
    let unknown = false;
    let range = false;
    let duplicate = false;
    for (const share of step.shares) {
      if (!known.has(share.envelopeId)) unknown = true;
      if (outOfRange(share.percent)) range = true;
      else sum += share.percent;
      if (seen.has(share.envelopeId)) duplicate = true;
      seen.add(share.envelopeId);
    }
    if (unknown) add("unknown_envelope", i);
    if (range) add("percent_out_of_range", i);
    if (duplicate) add("duplicate_share", i);
    if (Math.round(sum * 100) > 10000) add("shares_over_100", i);
  });
  return issues;
}

export function isRuleEmpty(rule: SplitRule): boolean {
  return rule.steps.every((step) => {
    if (step.kind === "percent_of_gross") return !(step.percent > 0);
    if (step.kind === "fixed") return !(step.amount > 0);
    return step.shares.every((s) => !(s.percent > 0));
  });
}
