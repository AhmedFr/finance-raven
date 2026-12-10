import type { Allocation, CaissesData, Envelope, SplitRule, SplitStep } from "../domain/caisses/caisses.types";
import { sortEnvelopes, toCents, validateSplitRule } from "../domain/caisses";
import { ruleSchema } from "../backup/backup.schema";
import { newId } from "../lib/newId";
import type { AllocationInput, EnvelopeInput } from "./appStore.types";

const cents = (x: number) => toCents(x) / 100;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_LABEL = "Nouvelle caisse";

export const isoOrNull = (value: unknown): string | null =>
  typeof value === "string" && ISO_DATE.test(value) ? value : null;

const goalOrNull = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? cents(value) : null;

function cleanFields(input: Partial<EnvelopeInput>): Partial<EnvelopeInput> {
  const out = { ...input };
  if ("goal" in out) out.goal = goalOrNull(out.goal);
  if ("targetDate" in out) out.targetDate = isoOrNull(out.targetDate);
  if ("label" in out) {
    const label = typeof out.label === "string" ? out.label.trim() : "";
    if (label) out.label = label;
    else delete out.label;
  }
  return out;
}

export function withEnvelopeAdded(data: CaissesData, input: EnvelopeInput): { data: CaissesData; envelope: Envelope } {
  const priority = data.envelopes.reduce((max, e) => Math.max(max, e.priority), -1) + 1;
  const cleaned = cleanFields(input) as EnvelopeInput;
  const envelope: Envelope = { ...cleaned, label: cleaned.label ?? DEFAULT_LABEL, id: newId(), priority };
  return { data: { ...data, envelopes: [...data.envelopes, envelope] }, envelope };
}

export function withEnvelopeUpdated(data: CaissesData, id: string, patch: Partial<EnvelopeInput>): CaissesData {
  const fixed = cleanFields(patch);
  return { ...data, envelopes: data.envelopes.map((e) => (e.id === id ? { ...e, ...fixed } : e)) };
}

function ruleWithout(rule: SplitRule, id: string): SplitRule {
  const steps = rule.steps.flatMap((step): SplitStep[] => {
    if (step.kind === "remainder") return [{ ...step, shares: step.shares.filter((s) => s.envelopeId !== id) }];
    return step.envelopeId === id ? [] : [step];
  });
  return { steps };
}

export function withEnvelopeRemoved(data: CaissesData, id: string): CaissesData {
  return {
    ...data,
    envelopes: data.envelopes.filter((e) => e.id !== id),
    allocations: data.allocations.filter((a) => a.envelopeId !== id),
    rule: ruleWithout(data.rule, id),
  };
}

export function withEnvelopeMoved(data: CaissesData, id: string, direction: -1 | 1): CaissesData {
  const sorted = sortEnvelopes(data.envelopes);
  const from = sorted.findIndex((e) => e.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= sorted.length) return data;
  const next = [...sorted];
  [next[from], next[to]] = [next[to], next[from]];
  const priorities = new Map(next.map((e, i) => [e.id, i]));
  return { ...data, envelopes: data.envelopes.map((e) => ({ ...e, priority: priorities.get(e.id) ?? e.priority })) };
}

export function withAllocationsAdded(
  data: CaissesData,
  inputs: AllocationInput[],
): { data: CaissesData; added: Allocation[] } {
  const known = new Set(data.envelopes.map((e) => e.id));
  const added = inputs
    .filter((i) => known.has(i.envelopeId) && Number.isFinite(i.amount) && isoOrNull(i.date) !== null)
    .map((i): Allocation => ({ ...i, amount: cents(i.amount), id: newId() }));
  return { data: { ...data, allocations: [...data.allocations, ...added] }, added };
}

export function withAllocationRemoved(data: CaissesData, id: string): CaissesData {
  return { ...data, allocations: data.allocations.filter((a) => a.id !== id) };
}

export function withDismissed(data: CaissesData, key: string): CaissesData {
  if (data.dismissed.includes(key)) return data;
  return { ...data, dismissed: [...data.dismissed, key] };
}

export function withRuleSet(data: CaissesData, rule: SplitRule): CaissesData {
  const parsed = ruleSchema.safeParse(rule);
  if (!parsed.success || validateSplitRule(rule, data.envelopes).length > 0) return data;
  return { ...data, rule };
}

export function withTrackFrom(data: CaissesData, date: string | null): CaissesData {
  return { ...data, trackFrom: isoOrNull(date) };
}
