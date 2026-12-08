import { ruleValue } from "./statuses.constants";

export const dividendTax = (dividends: number, socialBase: number = dividends): number =>
  Math.max(0, dividends) * ruleValue("pfu_ir_rate") + Math.max(0, socialBase) * ruleValue("pfu_social_rate");

export const eurlExcessDividends = (dividends: number): number =>
  Math.max(0, dividends - ruleValue("eurl_dividend_threshold") * ruleValue("assumed_capital"));

export const eurlSocialBase = (dividends: number): number => Math.max(0, dividends) - eurlExcessDividends(dividends);
