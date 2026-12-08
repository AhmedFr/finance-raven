import type { RuleConstant } from "../statuses/statuses.types";
import { ACTIVITY_PRESETS } from "../rules/rules.constants";

export const EXIT_CALENDAR_YEARS = 5;
export const DEADLINE_LOOKAHEAD_YEARS = 2;
export const VFL_OPTION_MONTH_DAY = "09-30";
export const CFE_DUE_MONTH_DAY = "12-15";
export const EXIT_RULE_TEXT = "Deux années civiles de suite au-dessus du plafond : sortie du régime micro au 1er janvier de l'année suivante.";
export const EXIT_VERIFIED_ON = "2026-12-08";

const MICRO_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F32353";
const TVA_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F21746";

const rule = (id: string, label: string, value: number, unit: RuleConstant["unit"], sourceUrl: string): RuleConstant => ({
  id, label, value, unit, sourceUrl, verifiedOn: EXIT_VERIFIED_ON, verified: true,
});

export const EXIT_RULES: RuleConstant[] = [
  rule("exit.cap.services", "Plafond micro prestations de services et libéral", ACTIVITY_PRESETS.bnc_ssi.microCap, "eur", MICRO_URL),
  rule("exit.cap.vente", "Plafond micro vente de marchandises", ACTIVITY_PRESETS.bic_vente.microCap, "eur", MICRO_URL),
  rule("exit.consecutive_years", "Années consécutives au-dessus du plafond avant la sortie", 2, "count", MICRO_URL),
  rule("exit.tva.services.base", "Seuil de base TVA prestations de services", ACTIVITY_PRESETS.bnc_ssi.tvaBase, "eur", TVA_URL),
  rule("exit.tva.services.majore", "Seuil majoré TVA prestations de services", ACTIVITY_PRESETS.bnc_ssi.tvaMajore, "eur", TVA_URL),
  rule("exit.tva.vente.base", "Seuil de base TVA vente de marchandises", ACTIVITY_PRESETS.bic_vente.tvaBase, "eur", TVA_URL),
  rule("exit.tva.vente.majore", "Seuil majoré TVA vente de marchandises", ACTIVITY_PRESETS.bic_vente.tvaMajore, "eur", TVA_URL),
  rule(
    "exit.vfl.deadline_month", "Option versement libératoire : avant le 30 septembre (mois) de l'année précédente", 9, "count",
    "https://entreprendre.service-public.gouv.fr/vosdroits/F23267",
  ),
  rule(
    "exit.cfe.deadline_month", "Paiement de la CFE : au plus tard le 15 décembre (mois)", 12, "count",
    "https://entreprendre.service-public.gouv.fr/vosdroits/F23547",
  ),
];
