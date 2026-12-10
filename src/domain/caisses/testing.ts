import type { Allocation, Envelope } from "./caisses.types";

export function env(id: string, priority: number, over: Partial<Envelope> = {}): Envelope {
  return { id, label: id, goal: null, targetDate: null, accountId: null, priority, kind: "epargne", ...over };
}

export function alloc(over: Partial<Allocation> = {}): Allocation {
  return {
    id: "a", envelopeId: "e", date: "2026-11-01", amount: 10, origin: "manual",
    transactionId: null, entryId: null, taxPaymentRef: null, ...over,
  };
}
