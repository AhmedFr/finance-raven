import type { DeclarationRowStatus } from "../../../domain/control/control.types";
import type { Tone } from "../../../domain/model.types";

export const ROW_STATUS_LABELS: Record<DeclarationRowStatus, string> = {
  ok: "Conforme",
  difference: "À vérifier",
  missing: "À déclarer",
  not_due: "Pas encore due",
};

export const ROW_STATUS_TONES: Record<DeclarationRowStatus, Tone> = {
  ok: "good",
  difference: "warn",
  missing: "crit",
  not_due: "neutral",
};

export const SHA_PREFIX_LENGTH = 12;
