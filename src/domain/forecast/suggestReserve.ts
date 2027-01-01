import type { Forecast, ReserveSuggestion } from "./forecast.types";
import { yearRevenue } from "./yearRevenue";

const FLOAT_NOISE = 1e-9;

export function suggestReserve(forecast: Forecast, year: number): ReserveSuggestion | null {
  const revenue = yearRevenue(forecast, year);
  if (!(revenue.total > 0)) return null;
  const { social, cfp, ir } = forecast.ledger.yearStats(year);
  const total = social + cfp + ir;
  const exactPercent = (total / revenue.total) * 100;
  return {
    year,
    revenue,
    social,
    cfp,
    incomeTax: ir,
    versementLiberatoire: forecast.ledger.profile.versementLiberatoire,
    total,
    exactPercent,
    percent: Math.min(100, Math.ceil(exactPercent - FLOAT_NOISE)),
  };
}
