import type { EnvelopeKind } from "../../../domain/caisses";

export const KIND_LABELS: Record<EnvelopeKind, string> = {
  reserve_fiscale: "Réserve fiscale",
  vie_courante: "Vie courante",
  epargne: "Épargne",
};

export const KINDS: EnvelopeKind[] = ["reserve_fiscale", "vie_courante", "epargne"];
