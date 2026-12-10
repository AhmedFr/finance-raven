import type { SyncState } from "../../../instance";

export const SYNC_LABELS: Record<SyncState, string> = {
  idle: "Synchronisé",
  saved: "Synchronisé",
  saving: "Enregistrement…",
  offline: "Hors ligne : lecture seule",
  error: "Erreur d'enregistrement",
};

export const passkeyCountLabel = (count: number) => {
  if (count === 0) return "Aucune passkey";
  return count === 1 ? "1 passkey" : `${count} passkeys`;
};

export const LOGOUT_OFFLINE_MESSAGE = "Déconnexion impossible hors ligne.";
export const LOGOUT_FAILED_MESSAGE = "Déconnexion impossible.";
