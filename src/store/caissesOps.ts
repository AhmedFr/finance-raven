import type { Allocation, CaissesData, Envelope, SplitRule, SplitStep } from "../domain/caisses/caisses.types";
import { sortEnvelopes, toCents } from "../domain/caisses";
import { newId } from "../lib/newId";
import type { AllocationInput, EnvelopeInput } from "./appStore.types";

const cents = (x: number) => toCents(x) / 100;

function normalizedInput(input: EnvelopeInput): EnvelopeInput {
  return { ...input, goal: input.goal == null ? null : cents(input.goal) };
}

export function withEnvelopeAdded(data: CaissesData, input: EnvelopeInput): { data: CaissesData; envelope: Envelope } {
  const priority = data.envelopes.reduce((max, e) => Math.max(max, e.priority), -1) + 1;
  const envelope: Envelope = { ...normalizedInput(input), id: newId(), priority };
  return { data: { ...data, envelopes: [...data.envelopes, envelope] }, envelope };
}

export function withEnvelopeUpdated(data: CaissesData, id: string, patch: Partial<EnvelopeInput>): CaissesData {
  const fixed = "goal" in patch ? { ...patch, goal: patch.goal == null ? null : cents(patch.goal) } : patch;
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
    .filter((i) => known.has(i.envelopeId))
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
