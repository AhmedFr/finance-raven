import type { CurveInput, CurvePoint } from "./networth.types";
import { CURVE_MAX_MONTHS } from "./networth.constants";
import { accountLines, sumAccountLines } from "./accountLines";
import { assetLines, assetsTotal } from "./assetLines";
import { debtsTotalAt } from "./debts";
import { curveMonthIndexes, earliestDate, monthDate, monthKey } from "./curveMonths";
import { fromCents, toCents } from "../caisses/cents";

export function netWorthCurve(input: CurveInput): CurvePoint[] {
  const first = earliestDate(input);
  if (first === null) return [];
  const indexes = curveMonthIndexes(first, input.asOf, input.maxMonths ?? CURVE_MAX_MONTHS);
  return indexes.map((index) => {
    const date = monthDate(index, input.asOf);
    const { total: accounts, missing } = sumAccountLines(accountLines({ ...input, asOf: date }));
    const assets = assetsTotal(assetLines(input.assets, date));
    const debts = debtsTotalAt(input.debts, date);
    const total = fromCents(toCents(accounts) + toCents(assets) - toCents(debts));
    return { month: monthKey(index), date, accounts, assets, debts, total, missingAccounts: missing };
  });
}
