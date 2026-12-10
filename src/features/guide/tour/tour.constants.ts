import type { TourStep } from "./tour.types";

export const TOUR_DIALOG_LABEL = "Visite guidée";
export const TOUR_CLOSE_LABEL = "Fermer la visite";
export const SPOTLIGHT_PADDING = 6;
export const DIALOG_GAP = 16;
export const VIEWPORT_MARGIN = 16;
export const MEASURE_SETTLE_MS = 260;

const nav = (id: string) => `[data-tour="${id}"]`;

export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome", desktop: null, mobile: null,
    title: "Bienvenue dans finance-raven",
    body: "finance-raven t'aide à savoir ce que tu peux dépenser, ce que tu dois mettre de côté pour l'URSSAF et les impôts, et quand payer. Cette visite te montre à quoi sert chaque onglet.",
  },
  {
    id: "overview",
    desktop: { selector: nav("nav-group-overview"), group: "overview" }, mobile: { selector: nav("dock-overview") },
    title: "Vue d'ensemble",
    body: "Accueil résume ta situation : l'argent à garder, ce qui est vraiment disponible et les alertes. Échéances liste toutes les dates à venir.",
  },
  {
    id: "pro",
    desktop: { selector: nav("nav-group-pro"), group: "pro" }, mobile: { selector: nav("dock-pro") },
    title: "Pro",
    body: "Ton activité : Encaissements pour noter ce que tes clients te paient, Bascule pour préparer la sortie de la micro-entreprise, Contrôle pour vérifier tes déclarations.",
  },
  {
    id: "perso",
    desktop: { selector: nav("nav-group-perso"), group: "perso" }, mobile: { selector: nav("dock-perso") },
    title: "Perso",
    body: "Ta vie perso : Dépenses pour tes achats et abonnements, Budget pour suivre ce que tu dépenses chaque mois par catégorie.",
  },
  {
    id: "caisses",
    desktop: { selector: nav("nav-group-caisses"), group: "caisses" }, mobile: { selector: nav("dock-caisses") },
    title: "Caisses",
    body: "Des enveloppes pour ranger ton argent : une pour les impôts, une pour vivre, d'autres pour tes projets. Chaque encaissement s'y répartit.",
  },
  {
    id: "more", only: "mobile", desktop: null, mobile: { selector: nav("dock-more") },
    title: "Plus",
    body: "Le bouton Plus ouvre toutes les autres pages : Patrimoine, Impôts, Données, Réglages.",
  },
  {
    id: "patrimoine",
    desktop: { selector: nav("nav-group-patrimoine"), group: "patrimoine" }, mobile: { selector: nav("sheet-group-patrimoine"), sheet: true },
    title: "Patrimoine et Impôts",
    body: "Patrimoine additionne tes comptes et tes biens, moins tes dettes. Impôts calcule tes cotisations et ton impôt sur le revenu.",
  },
  {
    id: "donnees",
    desktop: { selector: nav("nav-group-donnees"), group: "donnees" }, mobile: { selector: nav("sheet-group-donnees"), sheet: true },
    title: "Données",
    body: "Tes comptes bancaires et leurs relevés. Importe le relevé CSV de ta banque : les transactions nourrissent le budget, les caisses et le contrôle.",
  },
  {
    id: "guide",
    desktop: { selector: nav("nav-guide") }, mobile: { selector: nav("sheet-group-application"), sheet: true },
    title: "Réglages et Guide",
    body: "Réglages garde ton profil et ta sauvegarde. Relance cette visite ou la liste « Bien démarrer » quand tu veux avec Guide.",
  },
];
