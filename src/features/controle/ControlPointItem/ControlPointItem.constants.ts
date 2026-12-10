import type { ControlStatus } from "../../../domain/control/control.types";
import type { Tone } from "../../../domain/model.types";

export const STATUS_LABELS: Record<ControlStatus, string> = {
  ok: "OK",
  warn: "À vérifier",
  todo: "À faire",
  na: "Non applicable",
};

export const STATUS_TONES: Record<ControlStatus, Tone> = {
  ok: "good",
  warn: "warn",
  todo: "crit",
  na: "neutral",
};
