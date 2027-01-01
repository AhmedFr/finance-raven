import type { StatusOption } from "../model.types";
import type { Assumption } from "./statuses.types";
import { LAST_RULES_YEAR } from "./statuses.constants";

const MON_ENTREPRISE = "https://mon-entreprise.urssaf.fr/simulateurs/comparaison-statuts";
const PFU = "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329";
const IS = "https://entreprendre.service-public.gouv.fr/vosdroits/F23575";
const DEDUCTION = "https://www.service-public.gouv.fr/particuliers/vosdroits/F1989";
const EURL = "https://entreprendre.service-public.gouv.fr/vosdroits/F37777";

const VFL = "https://entreprendre.service-public.gouv.fr/vosdroits/F23267";

const a = (id: string, label: string, verified: boolean, sourceUrl: string | null): Assumption => ({ id, label, verified, sourceUrl });

const COMMON: Assumption[] = [
  a("ir_marginal", "L'impôt sur le revenu est la part marginale ajoutée au foyer (barème 2026, décote incluse) : choix de modélisation, seul le barème est officiel.", false, "https://www.impots.gouv.fr/particulier/calculer-votre-impot-sur-le-revenu"),
  a("fixed_costs", "Les coûts fixes (comptable, banque, création étalée) sont des estimations de marché, pas des tarifs officiels.", false, null),
  a("cotisation_range", "La fourchette fait varier les coûts fixes et les cotisations de quelques pour cent (régularisation, options facultatives).", false, null),
  a("social_engine", "Cotisations sociales calculées avec les règles publiques de l'Urssaf (paquet modele-social 11.1.0), dont les paramètres 2026 n'ont pas été contrôlés un à un.", false, MON_ENTREPRISE),
  a("no_acre", "ACRE, mutuelle et prévoyance facultatives ne sont pas pris en compte.", false, null),
];

const BY_OPTION: Record<StatusOption, Assumption[]> = {
  micro: [
    a("micro_rates", "Taux de cotisation et abattement du régime micro repris des paramètres de l'application (activité du profil), non recontrôlés.", false, "https://www.autoentrepreneur.urssaf.fr/portail/accueil/une-question/baremes-cotisations.html"),
    a("micro_charges", "En micro, les charges réelles ne sont pas déductibles : elles réduisent seulement le net (choix de modélisation).", false, null),
    a("micro_quarters", "Trimestres micro estimés sur le chiffre d'affaires après abattement (le barème officiel utilise des tranches de chiffre d'affaires).", false, null),
    a("micro_vfl", "Versement libératoire : impôt égal au taux du profil sur le chiffre d'affaires, à la place du barème.", true, VFL),
    a("micro_vfl_other_income", "Avec le versement libératoire, les autres revenus du foyer sont imposés au taux effectif : le revenu micro après abattement compte pour fixer le taux (formule simplifiée, décote incluse).", false, VFL),
    a("micro_vfl_eligibility", "L'application ne vérifie pas ton droit au versement libératoire (revenu fiscal de référence, date d'option).", false, VFL),
  ],
  ei_reel: [
    a("ei_base", "Cotisations TNS calculées sur le résultat avant cotisations, cotisations déduites du revenu imposable (CSG non déductible ignorée).", false, null),
    a("tns_minimum", "Les cotisations minimales TNS s'appliquent même sans rémunération ou avec un faible résultat (environ 1 250 €), telles que calculées par le moteur Urssaf ; sans rémunération elles sont un coût personnel.", false, null),
    a("tns_nature", "Nature d'activité TNS déduite de l'activité du profil : BNC libéral SSI, BNC réglementé CIPAV, BIC services en artisan, BIC vente en commerçant.", false, null),
  ],
  eurl_is: [
    a("is_rates", "IS : 15 % jusqu'à 42 500 € puis 25 %, sous réserve des conditions du taux réduit (capital libéré et détenu à 75 % par des personnes physiques).", true, IS),
    a("eurl_tns", "Gérant majoritaire : cotisations TNS calculées comme pour une EI sur la rémunération.", false, MON_ENTREPRISE),
    a("eurl_dividends", "Dividendes soumis aux cotisations TNS au-delà de 10 % du capital social.", true, EURL),
    a("eurl_capital", "Capital social supposé de 1 000 € (hypothèse, à remplacer par le capital réel) : le seuil de 10 % vaut alors 100 €.", false, null),
    a("eurl_dividends_social", "La part des dividendes soumise aux cotisations TNS est exclue des prélèvements sociaux de 18,6 % ; seuls 12,8 % d'impôt la touchent (règle non relue sur un texte officiel).", false, null),
    a("pfu", "Dividendes imposés à 12,8 % d'impôt sur le revenu plus 18,6 % de prélèvements sociaux (CSG relevée à 10,6 % en 2026), ces derniers limités à la part sous 10 % du capital.", true, PFU),
    a("salary_deduction", "Déduction de 10 % pour frais professionnels appliquée à la rémunération, avec minimum de 509 € et plafond de 14 555 € (revenus 2025).", true, DEDUCTION),
  ],
  sasu_is: [
    a("is_rates", "IS : 15 % jusqu'à 42 500 € puis 25 %, sous réserve des conditions du taux réduit (capital libéré et détenu à 75 % par des personnes physiques).", true, IS),
    a("sasu_unemployment", "Président assimilé salarié : pas de cotisation chômage, pas de réduction générale (lu sur le simulateur, pas sur un texte de loi).", false, "https://mon-entreprise.urssaf.fr/simulateurs/sasu"),
    a("pfu", "Dividendes imposés au prélèvement forfaitaire unique (CSG relevée à 10,6 % en 2026), sans cotisations sociales.", true, PFU),
    a("salary_deduction", "Déduction de 10 % pour frais professionnels appliquée au salaire imposable, avec minimum de 509 € et plafond de 14 555 € (revenus 2025).", true, DEDUCTION),
    a("sasu_budget", "La part en rémunération est un coût employeur total : le brut est déduit pour que brut et cotisations patronales égalent ce budget (choix de modélisation).", false, null),
  ],
};

export function assumptionsFor(option: StatusOption, year: number): Assumption[] {
  const list = [...COMMON, ...BY_OPTION[option]];
  if (year !== LAST_RULES_YEAR) {
    const before = year < LAST_RULES_YEAR ? " Avant 2026 le prélèvement forfaitaire unique était de 30 %." : "";
    list.push(a("year_rules", `Les règles ${LAST_RULES_YEAR} sont appliquées pour ${year} (barème, plafonds, taux, SMIC).${before}`, false, null));
  }
  return list;
}
