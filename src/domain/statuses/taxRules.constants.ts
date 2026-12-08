import type { RuleConstant } from "./statuses.types";

const ON = "2026-12-08";
const PFU_URL = "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329";
const IS_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F23575";
const EURL_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F37777";
const PASS_URL = "https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/plafonds-securite-sociale.html";
const QUARTER_URL = "https://legislation.lassuranceretraite.fr/Pdf/circulaire_cnav_2025_33_23122025.pdf";
const SIMULATOR_URL = "https://mon-entreprise.urssaf.fr/simulateurs/sasu";
const IR_URL = "https://www.impots.gouv.fr/particulier/questions/comment-sont-imposes-les-traitements-et-salaires";

const rule = (
  id: string, label: string, value: number, unit: RuleConstant["unit"], sourceUrl: string, verified: boolean,
): RuleConstant => ({ id, label, value, unit, sourceUrl, verifiedOn: ON, verified });

export const TAX_RULES: RuleConstant[] = [
  rule("is_reduced_rate", "Taux réduit d'IS (PME)", 0.15, "ratio", IS_URL, true),
  rule("is_reduced_ceiling", "Plafond de bénéfice au taux réduit d'IS", 42500, "eur", IS_URL, true),
  rule("is_normal_rate", "Taux normal d'IS", 0.25, "ratio", IS_URL, true),
  rule("is_reduced_revenue_cap", "Chiffre d'affaires maximal pour le taux réduit d'IS", 10000000, "eur", IS_URL, true),
  rule("pfu_rate", "Prélèvement forfaitaire unique sur dividendes 2026 (12,8 % + 18,6 % de prélèvements sociaux)", 0.314, "ratio", PFU_URL, true),
  rule("pfu_social_rate", "Prélèvements sociaux sur dividendes 2026 (CSG 10,6 %, CRDS 0,5 %, solidarité 7,5 %)", 0.186, "ratio", PFU_URL, true),
  rule("eurl_dividend_threshold", "Part de dividendes EURL sans cotisations TNS (fraction du capital)", 0.1, "ratio", EURL_URL, true),
  rule("assumed_capital", "Capital social supposé pour l'EURL (hypothèse)", 1000, "eur", EURL_URL, false),
  rule("pass_2026", "Plafond annuel de la sécurité sociale 2026", 48060, "eur", PASS_URL, true),
  rule("smic_hourly_2026", "SMIC horaire brut au 1er janvier 2026", 12.02, "eur", QUARTER_URL, false),
  rule("quarter_hours", "Heures de SMIC pour valider un trimestre", 150, "hours", QUARTER_URL, false),
  rule("quarter_threshold_2026", "Revenu pour valider un trimestre en 2026 (150 x 12,02)", 1803, "eur", QUARTER_URL, false),
  rule("salary_deduction", "Déduction forfaitaire de 10 % pour frais professionnels (salaires)", 0.1, "ratio", IR_URL, false),
  rule("sasu_employer_maladie_rate", "Cotisation maladie employeur d'un dirigeant assimilé salarié", 0.13, "ratio", SIMULATOR_URL, true),
];
