import type { CaissesData, Envelope, EnvelopeKind } from "./caisses.types";
import { LIVING_LABEL, PRECAUTION_LABEL, PROJECTS_LABEL, REAL_ESTATE_LABEL, RESERVE_LABEL } from "./caisses.constants";

export function defaultCaisses(): CaissesData {
  return { setupAt: null, trackFrom: null, envelopes: [], allocations: [], rule: { steps: [] }, dismissed: [] };
}

const DEFAULT_ENVELOPES: Array<{ label: string; kind: EnvelopeKind }> = [
  { label: RESERVE_LABEL, kind: "reserve_fiscale" },
  { label: LIVING_LABEL, kind: "vie_courante" },
  { label: PRECAUTION_LABEL, kind: "epargne" },
  { label: PROJECTS_LABEL, kind: "epargne" },
  { label: REAL_ESTATE_LABEL, kind: "epargne" },
];

export function createDefaultSetup(
  today: string,
  newId: () => string,
): Pick<CaissesData, "setupAt" | "trackFrom" | "envelopes" | "rule"> {
  const envelopes: Envelope[] = DEFAULT_ENVELOPES.map((e, priority) => ({
    id: newId(), label: e.label, kind: e.kind, goal: null, targetDate: null, accountId: null, priority,
  }));
  const [reserve, living, ...savings] = envelopes;
  return {
    setupAt: today,
    trackFrom: today,
    envelopes,
    rule: {
      steps: [
        { kind: "percent_of_gross", envelopeId: reserve.id, percent: 0 },
        { kind: "fixed", envelopeId: living.id, amount: 0 },
        { kind: "remainder", shares: savings.map((e) => ({ envelopeId: e.id, percent: 0, capAtGoal: true })) },
      ],
    },
  };
}
