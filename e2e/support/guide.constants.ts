export const GUIDE_TEXTS = {
  offerTitle: "Nouveau ici ? Fais le tour de l'app",
  startTour: "Faire le tour",
  later: "Plus tard",
  next: "Suivant",
  previous: "Précédent",
  finish: "Terminer",
  closeTour: "Fermer la visite",
  checklistTitle: "Bien démarrer",
  hide: "Masquer",
  skip: "Passer",
  resume: "Reprendre",
  guideButton: "Guide",
  guideCard: "Guide",
  showChecklist: "Afficher « Bien démarrer »",
  showIntros: "Réafficher les explications des pages",
  hideIntro: "Masquer l'explication",
} as const;

export const TOUR_STEPS_DESKTOP = 8;
export const TOUR_STEPS_MOBILE = 9;
export const LOCAL_CHECKLIST_TOTAL = 5;

export interface TourAnchorCheck {
  step: number;
  selector: string;
  group?: string;
  sheet?: boolean;
}

export const DESKTOP_ANCHORS: TourAnchorCheck[] = [
  { step: 2, selector: '[data-tour="nav-group-overview"]', group: "Vue d'ensemble" },
  { step: 3, selector: '[data-tour="nav-group-pro"]', group: "Pro" },
  { step: 4, selector: '[data-tour="nav-group-perso"]', group: "Perso" },
  { step: 5, selector: '[data-tour="nav-group-caisses"]', group: "Caisses" },
  { step: 6, selector: '[data-tour="nav-group-patrimoine"]', group: "Patrimoine" },
  { step: 7, selector: '[data-tour="nav-group-donnees"]', group: "Données" },
  { step: 8, selector: '[data-tour="nav-guide"]' },
];

export const MOBILE_ANCHORS: TourAnchorCheck[] = [
  { step: 2, selector: '[data-tour="dock-overview"]' },
  { step: 3, selector: '[data-tour="dock-pro"]' },
  { step: 4, selector: '[data-tour="dock-perso"]' },
  { step: 5, selector: '[data-tour="dock-caisses"]' },
  { step: 6, selector: '[data-tour="dock-more"]' },
  { step: 7, selector: '[data-tour="sheet-group-patrimoine"]', sheet: true },
  { step: 8, selector: '[data-tour="sheet-group-donnees"]', sheet: true },
  { step: 9, selector: '[data-tour="sheet-group-application"]', sheet: true },
];

export const ONBOARDING_PROFILE = { activity: /BNC libéral/, source: "Client Test" } as const;

export const SUBSCRIPTION_FORM = { label: "Hébergement guide", amount: "12", start: "2026-12-01" } as const;
