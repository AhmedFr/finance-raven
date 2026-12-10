import type { SyncState } from "../../../instance";

export const SYNC_LINE: Record<SyncState, { label: string; tone: "good" | "muted" | "warn" | "crit" }> = {
  idle: { label: "Connecté", tone: "good" },
  saving: { label: "Enregistrement", tone: "muted" },
  saved: { label: "Enregistré", tone: "good" },
  offline: { label: "Hors ligne", tone: "warn" },
  error: { label: "Erreur d'enregistrement", tone: "crit" },
};

export const LOCAL_LINE = { mode: "Local", detail: "Sur cet appareil" };
export const INSTANCE_MODE_LABEL = "Instance";
