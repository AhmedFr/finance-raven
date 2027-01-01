import type { BestSplit, StatusResult } from "../../../../domain/statuses/statuses.types";

export const SAMPLE_CURRENT: StatusResult = {
  option: "sasu_is", label: "SASU à l'IS", available: true, warnings: [], netInPocket: { low: 30000, mid: 30000, high: 30000 },
  leftInCompany: { low: 0, mid: 0, high: 0 }, remuneration: 0, dividends: 0, cotisations: 0, incomeTax: 0, corporateTax: 0,
  dividendTax: 0, fixedCosts: 0, retirementQuarters: 4, assumptions: [],
};

export const SAMPLE_BEST: BestSplit = {
  salaryShare: 0,
  dividendShare: 1,
  result: { ...SAMPLE_CURRENT, netInPocket: { low: 32000, mid: 32000, high: 32000 }, retirementQuarters: 0, warnings: ["Aucun trimestre."] },
};
