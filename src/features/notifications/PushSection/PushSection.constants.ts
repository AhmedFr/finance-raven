import type { PushState } from "../push";

export const PUSH_HINTS: Record<PushState, string> = {
  unsupported: "Ce navigateur ne gère pas les notifications push. Sur iPhone, ajoute d'abord l'app à l'écran d'accueil (iOS 16.4 ou plus).",
  denied: "Les notifications sont refusées pour ce site. Autorise-les dans les réglages du navigateur, puis reviens ici.",
  unsubscribed: "Reçois les alertes sur cet appareil, même quand l'app est fermée.",
  subscribed: "Cet appareil reçoit les alertes.",
};

export const NO_VAPID_HINT = "Ton serveur n'a pas de clés push (VAPID). Ajoute-les à la configuration de l'instance pour activer les notifications push.";
export const PUSH_ERROR = "Impossible de modifier les notifications push sur cet appareil.";
export const ACCOUNT_OFF_HINT = "Cet appareil est abonné, mais les alertes push sont coupées pour ton compte. Coupe puis réactive ce bouton pour les rétablir.";
