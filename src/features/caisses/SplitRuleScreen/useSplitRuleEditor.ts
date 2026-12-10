import { useMemo, useState } from "react";
import { validateSplitRule } from "../../../domain/caisses";
import type { SplitRule } from "../../../domain/caisses";
import { computeExample } from "./splitRuleExample";
import { draftToRule, ruleToDraft, sharesTotal, unreadableFields } from "./splitRuleDraft";
import type { RuleDraft, ShareDraft, SplitRuleEditorInput } from "./SplitRuleScreen.types";

export function useSplitRuleEditor(rule: SplitRule, { envelopes, balances, trackFrom }: SplitRuleEditorInput) {
  const [draft, setDraft] = useState<RuleDraft>(() => ruleToDraft(rule, trackFrom));
  const [gross, setGross] = useState("0");
  const draftRule = useMemo(() => draftToRule(draft), [draft]);
  const issues = useMemo(
    () => [...unreadableFields(draft), ...validateSplitRule(draftRule, envelopes).map((i) => i.message)],
    [draft, draftRule, envelopes],
  );
  const example = useMemo(() => computeExample(gross, draftRule, envelopes, balances), [gross, draftRule, envelopes, balances]);
  const patch = (values: Partial<RuleDraft>) => setDraft((d) => ({ ...d, ...values }));
  const patchShare = (index: number, values: Partial<ShareDraft>) =>
    setDraft((d) => ({ ...d, shares: d.shares.map((s, i) => (i === index ? { ...s, ...values } : s)) }));
  const addShare = () =>
    setDraft((d) => {
      const used = new Set(d.shares.map((s) => s.envelopeId));
      const free = envelopes.find((e) => !used.has(e.id) && e.kind === "epargne") ?? envelopes.find((e) => !used.has(e.id));
      return { ...d, shares: [...d.shares, { envelopeId: free?.id ?? "", percent: "0", capAtGoal: true }] };
    });
  const removeShare = (index: number) => setDraft((d) => ({ ...d, shares: d.shares.filter((_, i) => i !== index) }));
  return {
    draft, rule: draftRule, issues, example, gross, setGross, patch, patchShare, addShare, removeShare,
    total: sharesTotal(draft.shares),
  };
}
