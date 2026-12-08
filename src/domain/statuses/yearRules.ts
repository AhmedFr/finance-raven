import { LAST_RULES_YEAR } from "./statuses.constants";

export function yearWarnings(year: number): string[] {
  if (year === LAST_RULES_YEAR) return [];
  const base = `Règles ${LAST_RULES_YEAR} appliquées à ${year}.`;
  if (year < LAST_RULES_YEAR) return [`${base} Avant 2026 le prélèvement forfaitaire unique était de 30 %, ici 31,4 %.`];
  return [base];
}
