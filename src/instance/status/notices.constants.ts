import type { InstanceNotice } from "./instanceStatus.types";

export const NOTICE_MESSAGES: Record<InstanceNotice["kind"], string> = {
  conflict: "Tes données ont changé sur un autre appareil. La dernière version a été rechargée.",
  imported: "Sauvegarde importée sur ton instance.",
  schema_mismatch: "Une nouvelle version de l'app est disponible. Recharge la page pour enregistrer.",
  session_expired: "Ta session a expiré. Reconnecte-toi.",
  save_failed: "L'enregistrement a échoué. Tes dernières modifications ne sont pas sauvegardées.",
  pending_lost: "Une modification faite juste avant le rechargement n'a pas pu être enregistrée : une version plus récente existe sur ton instance.",
};

export function notice(kind: InstanceNotice["kind"]): InstanceNotice {
  return { kind, message: NOTICE_MESSAGES[kind] };
}
