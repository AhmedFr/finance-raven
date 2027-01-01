import type { SimulationInput, StatusResult } from "../../../../domain/statuses/statuses.types";
import type { StatusOption } from "../../../../domain/model.types";

export const SAMPLE_INPUT: SimulationInput = {
  year: 2027, revenue: 60000, annualCharges: 1200, salaryShare: 0.5, dividendShare: 0.5, fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2,
};

const range = (n: number) => ({ low: n * 0.92, mid: n, high: n * 1.08 });

export const sampleResult = (option: StatusOption, net: number, warnings: string[] = []): StatusResult => ({
  option, label: option, available: true, warnings, netInPocket: range(net), leftInCompany: range(option === "micro" ? 0 : 4000),
  remuneration: 20000, dividends: 6000, cotisations: 12000, incomeTax: 3000, corporateTax: 1500, dividendTax: 1800, fixedCosts: 900,
  retirementQuarters: 4,
  assumptions: [{ id: "ir", label: "Barème de l'impôt sur le revenu 2026", verified: true, sourceUrl: "https://www.impots.gouv.fr" }, { id: "x", label: "Taux de cotisations estimé", verified: false, sourceUrl: null }],
});

export const SAMPLE_RESULTS: StatusResult[] = [
  sampleResult("micro", 38000), sampleResult("ei_reel", 36000), sampleResult("eurl_is", 34000), sampleResult("sasu_is", 33000, ["0 trimestre de retraite sans salaire"]),
];
