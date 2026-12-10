import type { Envelope } from "./caisses.types";

export function sortEnvelopes(envelopes: Envelope[]): Envelope[] {
  return envelopes
    .map((envelope, index) => ({ envelope, index }))
    .sort((a, b) => a.envelope.priority - b.envelope.priority || a.index - b.index)
    .map((x) => x.envelope);
}

export function reserveEnvelope(envelopes: Envelope[]): Envelope | null {
  return sortEnvelopes(envelopes).find((e) => e.kind === "reserve_fiscale") ?? null;
}
