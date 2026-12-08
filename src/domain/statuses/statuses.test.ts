import { beforeAll, describe, expect, it } from "vitest";
import { corporateTax } from "./corporateTax";
import { marginalIncomeTax } from "./ir";
import { loadStatusEngine } from "./loadStatusEngine";
import { STATUS_RULES } from "./statuses.constants";
import type { SimulationInput, StatusEngine, StatusResult } from "./statuses.types";

const BASE: SimulationInput = {
  year: 2026, revenue: 80000, annualCharges: 5000, salaryShare: 0.5, dividendShare: 0.5,
  fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi",
};

let engine: StatusEngine;
beforeAll(async () => {
  engine = await loadStatusEngine();
});

const pick = (results: StatusResult[], option: string) => results.find((r) => r.option === option)!;

describe("engine", () => {
  it("returns the four options in order with an engine id", () => {
    const results = engine.simulate(BASE);
    expect(engine.id).toBe("publicodes");
    expect(results.map((r) => r.option)).toEqual(["micro", "ei_reel", "eurl_is", "sasu_is"]);
  });

  it("gives ordered ranges for every option", () => {
    for (const r of engine.simulate(BASE)) {
      expect(r.netInPocket.low).toBeLessThanOrEqual(r.netInPocket.mid);
      expect(r.netInPocket.mid).toBeLessThanOrEqual(r.netInPocket.high);
      expect(r.leftInCompany.low).toBeLessThanOrEqual(r.leftInCompany.high);
    }
  });

  it("lists assumptions, each either verified or flagged", () => {
    for (const r of engine.simulate(BASE)) {
      expect(r.assumptions.length).toBeGreaterThan(3);
      expect(r.assumptions.some((a) => !a.verified)).toBe(true);
    }
  });

  it("adds an assumption when reusing 2026 rules for a later year", () => {
    const later = pick(engine.simulate({ ...BASE, year: 2028 }), "sasu_is");
    expect(later.assumptions.some((a) => a.id === "year_rules")).toBe(true);
    expect(pick(engine.simulate(BASE), "sasu_is").assumptions.some((a) => a.id === "year_rules")).toBe(false);
  });
});

describe("micro", () => {
  it("leaves nothing in the company and pays cotisations on revenue", () => {
    const micro = pick(engine.simulate(BASE), "micro");
    expect(micro.leftInCompany.mid).toBe(0);
    expect(micro.cotisations).toBeCloseTo(80000 * 0.258, 2);
    expect(micro.corporateTax).toBe(0);
  });

  it("warns when revenue exceeds the cap", () => {
    const micro = pick(engine.simulate({ ...BASE, revenue: 100000 }), "micro");
    expect(micro.warnings.join(" ")).toContain("plafond micro");
  });

  it("does not deduct real charges from the taxable base", () => {
    const a = pick(engine.simulate({ ...BASE, annualCharges: 0 }), "micro");
    const b = pick(engine.simulate({ ...BASE, annualCharges: 10000 }), "micro");
    expect(b.incomeTax).toBeCloseTo(a.incomeTax, 2);
    expect(a.netInPocket.mid - b.netInPocket.mid).toBe(10000);
  });
});

describe("ei au reel", () => {
  it("keeps everything in pocket and taxes the net after cotisations", () => {
    const ei = pick(engine.simulate(BASE), "ei_reel");
    const profit = 80000 - 5000 - ei.fixedCosts;
    expect(ei.leftInCompany.mid).toBe(0);
    expect(ei.cotisations).toBeGreaterThan(profit * 0.25);
    expect(ei.incomeTax).toBeCloseTo(marginalIncomeTax(profit - ei.cotisations, 0, 1), 0);
  });

  it("warns on a negative profit", () => {
    const ei = pick(engine.simulate({ ...BASE, revenue: 1000 }), "ei_reel");
    expect(ei.warnings.join(" ")).toContain("négatif");
  });
});

describe("eurl is", () => {
  it("splits profit between remuneration, company tax, dividends and cash left", () => {
    const eurl = pick(engine.simulate(BASE), "eurl_is");
    const profit = 80000 - 5000 - eurl.fixedCosts;
    expect(eurl.remuneration).toBeCloseTo(profit * 0.5, 2);
    const afterTax = profit * 0.5 - corporateTax(profit * 0.5);
    expect(eurl.dividends).toBeCloseTo(afterTax * 0.5, 2);
    expect(eurl.leftInCompany.mid).toBeCloseTo(afterTax * 0.5, 0);
    expect(eurl.dividendTax).toBeCloseTo(eurl.dividends * 0.314, 2);
  });

  it("adds cotisations on dividends above 10 % of the capital", () => {
    const none = pick(engine.simulate({ ...BASE, dividendShare: 0 }), "eurl_is");
    const some = pick(engine.simulate({ ...BASE, dividendShare: 1 }), "eurl_is");
    expect(some.cotisations).toBeGreaterThan(none.cotisations);
  });
});

describe("sasu is", () => {
  it("has no social cost on dividends and costs the budget in employer cost", () => {
    const sasu = pick(engine.simulate(BASE), "sasu_is");
    const profit = 80000 - 5000 - sasu.fixedCosts;
    expect(sasu.remuneration).toBeCloseTo(profit * 0.5, 0);
    expect(sasu.dividendTax).toBeCloseTo(sasu.dividends * 0.314, 2);
    expect(sasu.retirementQuarters).toBe(4);
  });

  it("validates no quarter and warns without salary", () => {
    const sasu = pick(engine.simulate({ ...BASE, salaryShare: 0 }), "sasu_is");
    expect(sasu.retirementQuarters).toBe(0);
    expect(sasu.cotisations).toBe(0);
    expect(sasu.warnings.join(" ")).toContain("aucun trimestre");
  });
});

describe("rules", () => {
  it("exposes official sources and verification dates", () => {
    const hosts = /^https:\/\/(www\.)?(urssaf\.fr|impots\.gouv\.fr|service-public\.gouv\.fr|entreprendre\.service-public\.gouv\.fr|legifrance\.gouv\.fr|securite-sociale\.fr|info-retraite\.fr|mon-entreprise\.urssaf\.fr|legislation\.lassuranceretraite\.fr)\//;
    for (const rule of engine.rules()) {
      expect(rule.sourceUrl).toMatch(hosts);
      expect(rule.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(engine.rules()).toBe(STATUS_RULES);
  });

  it("marks market estimates as unverified", () => {
    const costs = engine.rules().filter((r) => r.id.startsWith("fixed_costs_"));
    expect(costs.length).toBe(12);
    expect(costs.every((r) => !r.verified)).toBe(true);
  });
});
