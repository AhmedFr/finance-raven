import type { ChoiceId } from "../../../../domain/statuses/comparison";
import type { StatusResult } from "../../../../domain/statuses/statuses.types";
import type { StatusOption } from "../../../../domain/model.types";

const sample = (option: StatusOption, mid: number): StatusResult => ({
  option, label: option, available: true, warnings: [], netInPocket: { low: mid, mid, high: mid }, leftInCompany: { low: 0, mid: 0, high: 0 },
  remuneration: 0, dividends: 0, cotisations: 0, incomeTax: 0, corporateTax: 0, dividendTax: 0, fixedCosts: 0, retirementQuarters: 4, assumptions: [],
});

export const SAMPLE_COMPARISON_RESULTS: Record<ChoiceId, StatusResult> = {
  micro_bareme: sample("micro", 40000),
  micro_vfl: sample("micro", 43000),
  ei_reel: sample("ei_reel", 42000),
  eurl_is: sample("eurl_is", 38000),
  sasu_is: sample("sasu_is", 37000),
};
