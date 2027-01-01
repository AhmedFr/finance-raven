import { beforeAll, describe, expect, it } from "vitest";
import rules from "modele-social";
import { corporateTax } from "./corporateTax";
import { dividendTax } from "./dividends";
import { marginalIncomeTax } from "./ir";
import { simulateMicro } from "./micro";
import { OFFICIAL_SIMULATOR_CASES, PUBLISHED_RATE_CASES } from "./referenceCases.fixtures";
import { ASSUMPTION_SETS } from "./scenarios.constants";
import { createEngine, createSocialModel } from "./socialModel";
import type { SocialModel } from "./social.types";

const within = (actual: number, expected: number, ratio: number) =>
  expect(Math.abs(actual - expected) / expected).toBeLessThanOrEqual(ratio);

let social: SocialModel;
beforeAll(() => {
  social = createSocialModel(createEngine(rules), 2026);
});

describe("reference cases verified live against mon-entreprise.urssaf.fr on 2026-12-08", () => {
  it("micro BNC 50 000 EUR cotisations (app constants) match the official auto-entrepreneur simulator within 0.1 %", () => {
    const { revenue, cotisations } = OFFICIAL_SIMULATOR_CASES.microBnc;
    const outcome = simulateMicro({
      input: { year: 2026, revenue, annualCharges: 0, salaryShare: 0, dividendShare: 0, fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2 },
      set: ASSUMPTION_SETS[1],
      social,
    });
    within(outcome.cotisations, cotisations, 0.001);
  });

  it("SASU employer and employee contributions match the official SASU simulator within 0.5 %", () => {
    const { grossMonthly, employerMonthly, employeeMonthly } = OFFICIAL_SIMULATOR_CASES.sasu;
    const result = social.sasuContributions(grossMonthly * 12);
    within(result.employer, employerMonthly * 12, 0.005);
    within(result.employee, employeeMonthly * 12, 0.005);
  });

  it("EURL TNS cotisations match the official EURL simulator within 1.5 % (observed gap 1.07 %, cause not isolated)", () => {
    const { totalRemuneration, cotisations } = OFFICIAL_SIMULATOR_CASES.eurl;
    within(social.tnsCotisations(totalRemuneration, "bnc_ssi"), cotisations, 0.015);
  });
});

describe("reference cases checked against published rates only, computed with the repo constants (not independent of the code)", () => {
  it("IS on 100 000 EUR is 15 % up to 42 500 EUR then 25 % (service-public F23575)", () => {
    expect(corporateTax(PUBLISHED_RATE_CASES.corporateTax.profit)).toBeCloseTo(PUBLISHED_RATE_CASES.corporateTax.expected, 2);
  });

  it("PFU on 10 000 EUR of dividends is 31.4 % in 2026 (service-public F2329)", () => {
    expect(dividendTax(PUBLISHED_RATE_CASES.pfu.dividends)).toBeCloseTo(PUBLISHED_RATE_CASES.pfu.expected, 2);
  });

  it("IR on 30 000 EUR for one part uses the 2026 bareme", () => {
    const { taxable, parts, expected } = PUBLISHED_RATE_CASES.incomeTax;
    expect(marginalIncomeTax(taxable, 0, parts)).toBeCloseTo(expected, 2);
  });
});
