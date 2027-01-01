const YEARS_AHEAD = 10;

export function suggestionYear(param: string | null, currentYear: number): number {
  const year = Number(param);
  return Number.isInteger(year) && year >= currentYear && year <= currentYear + YEARS_AHEAD ? year : currentYear;
}
