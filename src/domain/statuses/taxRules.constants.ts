import type { RuleConstant } from "./statuses.types";

const ON = "2026-12-08";
const PFU_URL = "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329";
const IS_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F23575";
const EURL_URL = "https://entreprendre.service-public.gouv.fr/vosdroits/F37777";
const QUARTER_URL = "https://legislation.lassuranceretraite.fr/Pdf/circulaire_cnav_2025_33_23122025.pdf";
const DEDUCTION_URL = "https://www.service-public.gouv.fr/particuliers/vosdroits/F1989";

const rule = (
  id: string, label: string, value: number, unit: RuleConstant["unit"], sourceUrl: string, verified: boolean,
): RuleConstant => ({ id, label, value, unit, sourceUrl, verifiedOn: ON, verified });

export const TAX_RULES: RuleConstant[] = [
  rule("is_reduced_rate", "Taux réduit d'IS (PME)", 0.15, "ratio", IS_URL, true),
  rule("is_reduced_ceiling", "Plafond de bénéfice au taux réduit d'IS", 42500, "eur", IS_URL, true),
  rule("is_normal_rate", "Taux normal d'IS", 0.25, "ratio", IS_URL, true),
  rule("pfu_ir_rate", "Part impôt sur le revenu du prélèvement forfaitaire unique (31,4 % moins 18,6 %, déduite et non citée par la page)", 0.128, "ratio", PFU_URL, false),
  rule("pfu_social_rate", "Prélèvements sociaux sur dividendes 2026 (CSG 10,6 %, CRDS 0,5 %, solidarité 7,5 %)", 0.186, "ratio", PFU_URL, true),
  rule("eurl_dividend_threshold", "Part de dividendes EURL sans cotisations TNS (fraction du capital)", 0.1, "ratio", EURL_URL, true),
  rule("assumed_capital", "Capital social supposé pour l'EURL (hypothèse)", 1000, "eur", EURL_URL, false),
  rule("salary_deduction", "Déduction forfaitaire de 10 % pour frais professionnels (salaires)", 0.1, "ratio", DEDUCTION_URL, true),
  rule("salary_deduction_min", "Déduction minimale pour frais professionnels par personne (revenus 2025 déclarés en 2026)", 509, "eur", DEDUCTION_URL, true),
  rule("salary_deduction_max", "Déduction maximale pour frais professionnels par personne (revenus 2025 déclarés en 2026)", 14555, "eur", DEDUCTION_URL, true),
  rule("quarter_threshold_2026", "Revenu pour valider un trimestre en 2026 (150 x 12,02)", 1803, "eur", QUARTER_URL, false),
];
