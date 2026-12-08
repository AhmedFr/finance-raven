import type { ActivityNature, ActivityStatus, PaymentLag, StatusOption } from "../domain/model.types";
import type { ExitStatusKind } from "../domain/exit/exit.types";

export const BASCULE_FR = {
  tab: "Bascule",
  sections: { calendrier: "Calendrier", simulateur: "Simulateur", activites: "Activités", dossier: "Dossier" },
  natures: {
    bnc: "BNC prestation intellectuelle",
    bic_services: "BIC prestation de services",
    bic_vente: "BIC vente de marchandises",
    bic_location: "BIC location de biens meubles",
  } satisfies Record<ActivityNature, string>,
  activityStatuses: { declaree: "Déclarée", a_declarer: "À déclarer", idee: "Idée" } satisfies Record<ActivityStatus, string>,
  options: {
    micro: "Micro-entreprise",
    ei_reel: "EI au réel",
    eurl_is: "EURL à l'IS",
    sasu_is: "SASU à l'IS",
  } satisfies Record<StatusOption, string>,
  exitStatuses: {
    no_risk: "Pas de risque",
    first_year_over: "Première année au-dessus",
    exit_required: "Sortie obligatoire",
    out_of_micro: "Régime réel",
  } satisfies Record<ExitStatusKind, string>,
  lags: { 0: "Même mois", 1: "Mois suivant" } satisfies Record<PaymentLag, string>,
  real: "Réel",
  planned: "Prévu",
  projected: "Projeté",
} as const;

export const ACTIVITY_NATURES = Object.keys(BASCULE_FR.natures) as ActivityNature[];
export const ACTIVITY_STATUSES = Object.keys(BASCULE_FR.activityStatuses) as ActivityStatus[];
export const STATUS_OPTIONS = Object.keys(BASCULE_FR.options) as StatusOption[];
export const PAYMENT_LAGS: PaymentLag[] = [0, 1];
