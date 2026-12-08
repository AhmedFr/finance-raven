import type { StatusOption } from "../model.types";
import type { Assumption } from "./statuses.types";
import { LAST_RULES_YEAR } from "./statuses.constants";

const MON_ENTREPRISE = "https://mon-entreprise.urssaf.fr/simulateurs/comparaison-statuts";
const PFU = "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329";
const IS = "https://entreprendre.service-public.gouv.fr/vosdroits/F23575";
const EURL = "https://entreprendre.service-public.gouv.fr/vosdroits/F37777";

const a = (id: string, label: string, verified: boolean, sourceUrl: string | null): Assumption => ({ id, label, verified, sourceUrl });

const COMMON: Assumption[] = [
  a("ir_marginal", "L'impôt sur le revenu est la part marginale ajoutée au foyer (barème 2026, décote incluse).", true, "https://www.impots.gouv.fr/particulier/calculer-votre-impot-sur-le-revenu"),
  a("fixed_costs", "Les coûts fixes (comptable, banque, création étalée) sont des estimations de marché, pas des tarifs officiels.", false, null),
  a("cotisation_range", "La fourchette fait varier les coûts fixes et les cotisations de quelques pour cent (régularisation, options facultatives).", false, null),
  a("social_engine", "Cotisations sociales calculées avec les règles publiques de l'Urssaf (paquet modele-social).", true, MON_ENTREPRISE),
  a("no_acre", "ACRE, versement libératoire, mutuelle et prévoyance facultatives ne sont pas pris en compte.", false, null),
];

const BY_OPTION: Record<StatusOption, Assumption[]> = {
  micro: [
    a("micro_rates", "Taux de cotisation et abattement du régime micro repris des paramètres de l'application (activité du profil).", true, "https://www.autoentrepreneur.urssaf.fr/portail/accueil/une-question/baremes-cotisations.html"),
    a("micro_charges", "En micro, les charges réelles ne sont pas déductibles : elles réduisent seulement le net.", true, null),
    a("micro_quarters", "Trimestres micro estimés sur le chiffre d'affaires après abattement (le barème officiel utilise des tranches de chiffre d'affaires).", false, null),
  ],
  ei_reel: [
    a("ei_base", "Cotisations TNS calculées sur le résultat avant cotisations, cotisations déduites du revenu imposable (CSG non déductible ignorée).", false, null),
    a("tns_minimum", "L'assiette minimale de cotisations n'est pas appliquée.", false, null),
  ],
  eurl_is: [
    a("is_rates", "IS : 15 % jusqu'à 42 500 € puis 25 %, sous réserve des conditions du taux réduit (capital libéré et détenu à 75 % par des personnes physiques).", true, IS),
    a("eurl_tns", "Gérant majoritaire : cotisations TNS calculées comme pour une EI sur la rémunération.", false, MON_ENTREPRISE),
    a("eurl_dividends", "Dividendes soumis aux cotisations TNS au-delà de 10 % du capital (capital supposé 1 000 €), prélèvement forfaitaire unique de 31,4 % sur l'ensemble.", true, EURL),
    a("pfu", "Dividendes imposés au prélèvement forfaitaire unique (CSG relevée à 10,6 % en 2026).", true, PFU),
    a("salary_deduction", "Déduction de 10 % pour frais professionnels appliquée à la rémunération.", false, null),
  ],
  sasu_is: [
    a("is_rates", "IS : 15 % jusqu'à 42 500 € puis 25 %, sous réserve des conditions du taux réduit (capital libéré et détenu à 75 % par des personnes physiques).", true, IS),
    a("sasu_unemployment", "Président assimilé salarié : pas de cotisation chômage, pas de réduction générale.", true, "https://mon-entreprise.urssaf.fr/simulateurs/sasu"),
    a("pfu", "Dividendes imposés au prélèvement forfaitaire unique (CSG relevée à 10,6 % en 2026), sans cotisations sociales.", true, PFU),
    a("salary_deduction", "Déduction de 10 % pour frais professionnels appliquée au salaire imposable.", false, null),
    a("sasu_budget", "La part en rémunération est un coût employeur total : le brut est déduit pour que brut et cotisations patronales égalent ce budget.", true, null),
  ],
};

export function assumptionsFor(option: StatusOption, year: number): Assumption[] {
  const list = [...COMMON, ...BY_OPTION[option]];
  if (year > LAST_RULES_YEAR) {
    list.push(a("year_rules", `Les règles ${LAST_RULES_YEAR} sont reprises pour ${year} (barème, plafonds, taux, SMIC).`, false, null));
  }
  return list;
}
