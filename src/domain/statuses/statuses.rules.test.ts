import { beforeAll, describe, expect, it } from "vitest";
import rules from "modele-social";
import { ACTIVITY_PRESETS } from "../rules/rules.constants";
import { taxableMicro } from "../tax/tax";
import { assumptionsFor } from "./assumptions";
import { dividendTax } from "./dividends";
import { marginalIncomeTax } from "./ir";
import { loadStatusEngine } from "./loadStatusEngine";
import { taxableSalary } from "./salaryDeduction";
import { STATUS_RULES } from "./statuses.constants";
import { createEngine, createSocialModel } from "./socialModel";
import type { SocialModel } from "./social.types";
import type { SimulationInput, StatusEngine, StatusResult } from "./statuses.types";

const BASE: SimulationInput = {
  year: 2026, revenue: 80000, annualCharges: 5000, salaryShare: 0.5, dividendShare: 0.5,
  fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2,
};

let engine: StatusEngine;
let social: SocialModel;
beforeAll(async () => {
  engine = await loadStatusEngine();
  social = createSocialModel(createEngine(rules), 2026);
});

const pick = (results: StatusResult[], option: string) => results.find((r) => r.option === option)!;

describe("EURL dividends", () => {
  const input = { ...BASE, salaryShare: 0, dividendShare: 1 };

  it("charges 12.8 % on all dividends and 18.6 % only on the part under 10 % of capital", () => {
    const eurl = pick(engine.simulate(input), "eurl_is");
    expect(eurl.dividends).toBeCloseTo(58587.5, 2);
    expect(eurl.dividendTax).toBeCloseTo(58587.5 * 0.128 + 100 * 0.186, 2);
  });

  it("matches a hand-computed net in pocket with cotisations on the excess", () => {
    const eurl = pick(engine.simulate(input), "eurl_is");
    const excess = 58587.5 - 100;
    const extra = social.tnsCotisations(excess, "bnc_ssi") - social.tnsCotisations(0, "bnc_ssi");
    const minimum = social.tnsCotisations(0, "bnc_ssi");
    expect(eurl.cotisations).toBeCloseTo(minimum + extra, 2);
    const expected = 58587.5 - (58587.5 * 0.128 + 18.6) - extra - minimum;
    expect(Math.abs(eurl.netInPocket.mid - expected)).toBeLessThanOrEqual(1);
  });

  it("splits the PFU in income tax and social parts", () => {
    expect(dividendTax(10000)).toBeCloseTo(3140, 2);
    expect(dividendTax(10000, 0)).toBeCloseTo(1280, 2);
  });
});

describe("minimum TNS cotisations", () => {
  it("never gives a negative net remuneration and warns when the gerant has no remuneration", () => {
    const eurl = pick(engine.simulate({ ...BASE, salaryShare: 0, dividendShare: 0 }), "eurl_is");
    expect(eurl.remuneration).toBe(0);
    expect(eurl.cotisations).toBeGreaterThan(1000);
    expect(eurl.warnings.join(" ")).toContain("cotisations minimales");
    expect(eurl.retirementQuarters).toBe(0);
  });

  it("states that minimum contributions apply", () => {
    const ei = assumptionsFor("ei_reel", 2026).find((a) => a.id === "tns_minimum")!;
    expect(ei.label).toContain("minimales");
    expect(ei.verified).toBe(false);
  });
});

describe("TNS nature", () => {
  it("uses a different cotisation scheme for CIPAV than for SSI", () => {
    expect(social.tnsCotisations(60000, "bnc_cipav")).not.toBeCloseTo(social.tnsCotisations(60000, "bnc_ssi"), 0);
    expect(social.tnsCotisations(60000, "bic_vente")).toBeGreaterThan(0);
  });

  it("changes EI cotisations with the micro activity", () => {
    const ssi = pick(engine.simulate(BASE), "ei_reel");
    const cipav = pick(engine.simulate({ ...BASE, microActivity: "bnc_cipav" }), "ei_reel");
    expect(cipav.cotisations).not.toBeCloseTo(ssi.cotisations, 0);
  });
});

describe("years", () => {
  it.each([2025, 2027])("adds the assumption and a warning for %i", (year) => {
    const sasu = pick(engine.simulate({ ...BASE, year }), "sasu_is");
    expect(sasu.assumptions.some((a) => a.id === "year_rules")).toBe(true);
    expect(sasu.warnings.join(" ")).toContain("Règles 2026 appliquées");
  });

  it("mentions the 30 % PFU before 2026 only", () => {
    const before = pick(engine.simulate({ ...BASE, year: 2025 }), "sasu_is");
    const after = pick(engine.simulate({ ...BASE, year: 2027 }), "sasu_is");
    expect(before.warnings.join(" ")).toContain("30 %");
    expect(after.warnings.join(" ")).not.toContain("30 %");
    expect(pick(engine.simulate(BASE), "sasu_is").warnings.join(" ")).not.toContain("Règles 2026");
  });
});

describe("shares", () => {
  it("clamps shares and never returns negative dividends", () => {
    for (const input of [
      { ...BASE, salaryShare: 1, dividendShare: 1 },
      { ...BASE, salaryShare: 1.5, dividendShare: 1.5 },
      { ...BASE, salaryShare: -1, dividendShare: -1 },
    ]) {
      for (const option of ["eurl_is", "sasu_is"]) {
        const r = pick(engine.simulate(input), option);
        expect(r.dividends).toBeGreaterThanOrEqual(0);
        expect(r.leftInCompany.low).toBeGreaterThanOrEqual(-1);
      }
    }
    const over = pick(engine.simulate({ ...BASE, salaryShare: 1.5 }), "sasu_is");
    const full = pick(engine.simulate({ ...BASE, salaryShare: 1 }), "sasu_is");
    expect(over.netInPocket.mid).toBe(full.netInPocket.mid);
  });
});

describe("salary deduction", () => {
  it("applies the 10 % rate with a minimum and a cap", () => {
    expect(taxableSalary(20000)).toBeCloseTo(18000, 2);
    expect(taxableSalary(2000)).toBeCloseTo(2000 - 509, 2);
    expect(taxableSalary(300)).toBe(0);
    expect(taxableSalary(200000)).toBeCloseTo(200000 - 14555, 2);
  });
});

describe("sources", () => {
  it("gives a source to every verified assumption and rule", () => {
    for (const option of ["micro", "ei_reel", "eurl_is", "sasu_is"] as const) {
      for (const year of [2025, 2026, 2027]) {
        for (const a of assumptionsFor(option, year)) {
          if (a.verified) expect(a.sourceUrl, a.id).not.toBeNull();
        }
      }
    }
    for (const rule of STATUS_RULES) {
      if (rule.verified) expect(rule.sourceUrl, rule.id).toMatch(/^https:\/\//);
    }
  });

  it("uses every declared rule constant", () => {
    expect(STATUS_RULES.map((r) => r.id)).not.toContain("pass_2026");
    expect(STATUS_RULES.map((r) => r.id)).not.toContain("pfu_rate");
  });
});

describe("end-to-end simulate", () => {
  const results = () => engine.simulate(BASE);
  const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1);

  it("micro net in pocket", () => {
    const preset = ACTIVITY_PRESETS.bnc_ssi;
    const cotis = (80000 * (preset.cotisRate + preset.cfpRate)) / 100;
    const ir = marginalIncomeTax(taxableMicro(80000, preset.abattementRate), 0, 1);
    near(pick(results(), "micro").netInPocket.mid, 80000 - cotis - ir - 5000);
  });

  it("EI net in pocket", () => {
    const profit = 80000 - 5000 - 1500;
    const cotis = social.tnsCotisations(profit, "bnc_ssi");
    const ir = marginalIncomeTax(profit - cotis, 0, 1);
    near(pick(results(), "ei_reel").netInPocket.mid, profit - cotis - ir);
  });

  it("EURL and SASU net in pocket follow remuneration - cotisations - IR + dividends - dividend tax", () => {
    for (const option of ["eurl_is", "sasu_is"]) {
      const r = pick(results(), option);
      near(r.netInPocket.mid, r.remuneration - r.cotisations - r.incomeTax + r.dividends - r.dividendTax);
    }
  });

  it("orders low, mid, high for every option and year", () => {
    for (const year of [2025, 2026, 2027]) {
      for (const r of engine.simulate({ ...BASE, year })) {
        expect(r.netInPocket.low).toBeLessThanOrEqual(r.netInPocket.mid);
        expect(r.netInPocket.mid).toBeLessThanOrEqual(r.netInPocket.high);
      }
    }
  });
});
