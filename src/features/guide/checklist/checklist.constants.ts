import type { GuideStepId } from "../../../domain/guide";

export interface StepCopy {
  title: string;
  detail: string;
  to: string;
  action: string;
}

export const STEP_COPY: Record<GuideStepId, StepCopy> = {
  start: {
    title: "Importer une sauvegarde ou essayer la démo",
    detail: "Tu as déjà une sauvegarde ? Importe-la dans Réglages. Sinon, la démo remplit l'app pour la découvrir.",
    to: "/reglages",
    action: "Ouvrir Réglages",
  },
  accounts: {
    title: "Ajouter tes comptes et importer un relevé",
    detail: "Crée tes comptes bancaires puis importe le relevé CSV de ta banque.",
    to: "/donnees/comptes",
    action: "Ajouter un compte",
  },
  caisses: {
    title: "Créer tes caisses et la règle de répartition",
    detail: "Range ton argent en enveloppes (impôts, vie courante, projets) et choisis comment répartir chaque encaissement.",
    to: "/caisses",
    action: "Ouvrir Caisses",
  },
  budget: {
    title: "Vérifier les catégories et les objectifs",
    detail: "Relis les catégories de dépenses et fixe un objectif par mois.",
    to: "/budget/categories",
    action: "Ouvrir Catégories",
  },
  subscriptions: {
    title: "Saisir tes abonnements",
    detail: "Note tes abonnements (téléphone, logiciels, assurance) dans Dépenses.",
    to: "/depenses",
    action: "Ouvrir Dépenses",
  },
  notifications: {
    title: "Activer les notifications",
    detail: "Sois prévenu avant une échéance ou un paiement en retard.",
    to: "/reglages/notifications",
    action: "Ouvrir Notifications",
  },
};
