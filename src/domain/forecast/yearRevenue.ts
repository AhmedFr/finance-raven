import { yearOf } from "../dates/dates";
import type { Forecast, ForecastReceipt, YearRevenue } from "./forecast.types";

export function sumRevenue(receipts: ForecastReceipt[]): YearRevenue {
  const revenue: YearRevenue = { received: 0, planned: 0, projected: 0, total: 0 };
  for (const r of receipts) {
    revenue[r.kind] += r.eur;
    revenue.total += r.eur;
  }
  return revenue;
}

export const yearRevenue = (forecast: Forecast, year: number): YearRevenue =>
  sumRevenue(forecast.receipts.filter((r) => yearOf(r.date) === year));
