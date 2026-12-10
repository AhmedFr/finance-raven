import { isApiError } from "../../../instance";

export const NETWORK_MESSAGE = "Instance injoignable. Vérifie ta connexion.";
export const PASSWORD_MISMATCH_MESSAGE = "Les deux mots de passe ne correspondent pas.";
export const PASSWORD_TOO_SHORT_MESSAGE = "Le mot de passe doit faire au moins 12 caractères.";
export const IMPORT_OFFLINE_MESSAGE = "Hors ligne : import impossible.";

export const minutesLabel = (retryAfterSeconds: number | undefined) => {
  const n = Math.max(1, Math.ceil((retryAfterSeconds ?? 60) / 60));
  return `${n} minute${n > 1 ? "s" : ""}`;
};

export function describeLoginError(error: unknown, kind: "password" | "passkey"): string {
  if (!isApiError(error)) return kind === "passkey" ? "Connexion par passkey annulée ou impossible." : "Connexion impossible.";
  if (error.code === "network") return NETWORK_MESSAGE;
  if (error.status === 429) return `Trop de tentatives. Réessaie dans ${minutesLabel(error.retryAfterSeconds)}.`;
  if (kind === "passkey") return "Passkey refusée ou introuvable.";
  if (error.status === 401) return "E-mail ou mot de passe incorrect.";
  return error.message || "Connexion impossible.";
}

export function describeSetupError(error: unknown): string {
  if (!isApiError(error)) return "Création du compte impossible.";
  if (error.code === "network") return NETWORK_MESSAGE;
  if (error.code === "setup_token_invalid") return "Code d'installation incorrect.";
  if (error.code === "setup_done") return "Le compte existe déjà. Recharge la page pour te connecter.";
  if (error.code === "invalid_request") return "Vérifie l'e-mail et le mot de passe.";
  if (error.status === 429) return `Trop de tentatives. Réessaie dans ${minutesLabel(error.retryAfterSeconds)}.`;
  return error.message || "Création du compte impossible.";
}

export function describePasskeyError(error: unknown): string {
  if (isApiError(error) && error.code === "network") return NETWORK_MESSAGE;
  return "Ajout de la passkey annulé ou impossible.";
}

export function describeImportError(error: unknown): string {
  if (isApiError(error)) return error.code === "network" ? IMPORT_OFFLINE_MESSAGE : error.message;
  return "Import impossible.";
}
