import { ruleValue } from "./statuses.constants";

export const dividendTax = (dividends: number): number => Math.max(0, dividends) * ruleValue("pfu_rate");

export const eurlExcessDividends = (dividends: number): number =>
  Math.max(0, dividends - ruleValue("eurl_dividend_threshold") * ruleValue("assumed_capital"));
