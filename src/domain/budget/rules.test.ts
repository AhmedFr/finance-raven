import { describe, expect, it } from "vitest";
import { makeTransaction } from "../statements/statements.fixtures";
import { categorizeNew, manualCategoryPatch, previewRules } from "./applyRules";
import { makeCategory, makeRule } from "./budget.fixtures";
import { matchText } from "./matchText";
import { pickRule, ruleMatches, sortRules } from "./ruleMatching";
import { ruleDraftFromTransaction, suggestRuleMatch } from "./suggestRule";

const cats = [makeCategory({ id: "courses" }), makeCategory({ id: "loisirs", label: "Loisirs" }), makeCategory({ id: "vieux", archived: true })];

describe("ruleMatches", () => {
  it("matches ignoring case and accents on label and counterparty", () => {
    const tx = makeTransaction({ rawLabel: "cb supermarché", counterparty: "Casino" });
    expect(matchText(tx)).toBe("CB SUPERMARCHE CASINO");
    expect(ruleMatches(makeRule({ match: "supermarche" }), tx)).toBe(true);
    expect(ruleMatches(makeRule({ match: "  CASINO " }), tx)).toBe(true);
    expect(ruleMatches(makeRule({ match: "Leclerc" }), tx)).toBe(false);
  });

  it("never matches an empty pattern", () => {
    expect(ruleMatches(makeRule({ match: "   " }), makeTransaction())).toBe(false);
  });

  it("honours account and sign", () => {
    const tx = makeTransaction({ accountId: "a1", rawLabel: "Casino", amount: -5 });
    expect(ruleMatches(makeRule({ accountId: "a1" }), tx)).toBe(true);
    expect(ruleMatches(makeRule({ accountId: "a2" }), tx)).toBe(false);
    expect(ruleMatches(makeRule({ sign: "debit" }), tx)).toBe(true);
    expect(ruleMatches(makeRule({ sign: "credit" }), tx)).toBe(false);
    expect(ruleMatches(makeRule({ sign: "credit" }), { ...tx, amount: 5 })).toBe(true);
    expect(ruleMatches(makeRule({ sign: "debit" }), { ...tx, amount: 5 })).toBe(false);
  });
});

describe("sortRules and pickRule", () => {
  it("sorts by priority, then match length, then createdAt, then id", () => {
    const a = makeRule({ id: "a", priority: 1, match: "AB" });
    const b = makeRule({ id: "b", priority: 2, match: "A" });
    const c = makeRule({ id: "c", priority: 1, match: "ABCD" });
    const d = makeRule({ id: "d", priority: 1, match: "ABCD", createdAt: "2025-01-01T00:00:00.000Z" });
    const e = makeRule({ id: "e", priority: 1, match: "ABCD", createdAt: "2025-01-01T00:00:00.000Z" });
    expect(sortRules([a, b, c, e, d]).map((r) => r.id)).toEqual(["b", "d", "e", "c", "a"]);
  });

  it("first matching rule wins and the newest wins by default priority", () => {
    const tx = makeTransaction({ rawLabel: "Casino Shop" });
    const old = makeRule({ id: "old", match: "CASINO", categoryId: "courses", priority: 1 });
    const fresh = makeRule({ id: "new", match: "CASINO", categoryId: "loisirs", priority: 2 });
    expect(pickRule(tx, [old, fresh], cats)?.id).toBe("new");
  });

  it("longer match wins at equal priority", () => {
    const tx = makeTransaction({ rawLabel: "Casino Shop" });
    const short = makeRule({ id: "s", match: "CASINO", categoryId: "courses" });
    const long = makeRule({ id: "l", match: "CASINO SHOP", categoryId: "loisirs" });
    expect(pickRule(tx, [short, long], cats)?.id).toBe("l");
  });

  it("ignores rules of archived or missing categories", () => {
    const tx = makeTransaction({ rawLabel: "Casino" });
    const archived = makeRule({ id: "x", categoryId: "vieux", priority: 9 });
    const missing = makeRule({ id: "y", categoryId: "nope", priority: 8 });
    const ok = makeRule({ id: "z", categoryId: "courses", priority: 1 });
    expect(pickRule(tx, [archived, missing, ok], cats)?.id).toBe("z");
    expect(pickRule(tx, [archived, missing], cats)).toBeNull();
  });
});

describe("categorizeNew", () => {
  const rule = makeRule({ id: "r", match: "CASINO", categoryId: "courses" });

  it("sets category and rule id on uncategorised transactions", () => {
    const [out] = categorizeNew([makeTransaction({ rawLabel: "Casino" })], [rule], cats);
    expect(out.categoryId).toBe("courses");
    expect(out.categoryRuleId).toBe("r");
  });

  it("never overwrites a manual category nor touches transfers", () => {
    const manual = makeTransaction({ rawLabel: "Casino", categoryId: "loisirs" });
    const transfer = makeTransaction({ rawLabel: "Casino", transferPairId: "p" });
    const out = categorizeNew([manual, transfer], [rule], cats);
    expect(out[0]).toBe(manual);
    expect(out[1]).toBe(transfer);
  });

  it("leaves unmatched transactions untouched", () => {
    const tx = makeTransaction({ rawLabel: "Autre" });
    expect(categorizeNew([tx], [rule], cats)[0]).toBe(tx);
  });
});

describe("previewRules", () => {
  const txs = [
    makeTransaction({ id: "1", rawLabel: "Casino" }),
    makeTransaction({ id: "2", rawLabel: "Casino 2" }),
    makeTransaction({ id: "3", rawLabel: "Casino", categoryId: "loisirs" }),
    makeTransaction({ id: "4", rawLabel: "Cinema" }),
  ];
  const casino = makeRule({ id: "r1", match: "CASINO", categoryId: "courses" });
  const cinema = makeRule({ id: "r2", match: "CINEMA", categoryId: "loisirs" });

  it("counts patches per category and skips categorised transactions", () => {
    const res = previewRules(txs, [casino, cinema], cats);
    expect(res.patches).toEqual([
      { id: "1", patch: { categoryId: "courses", categoryRuleId: "r1" } },
      { id: "2", patch: { categoryId: "courses", categoryRuleId: "r1" } },
      { id: "4", patch: { categoryId: "loisirs", categoryRuleId: "r2" } },
    ]);
    expect(res.byCategory).toEqual({ courses: 2, loisirs: 1 });
  });

  it("restricts to one rule", () => {
    const res = previewRules(txs, [casino, cinema], cats, "r2");
    expect(res.patches.map((p) => p.id)).toEqual(["4"]);
  });

  it("returns nothing without rules", () => {
    expect(previewRules(txs, [], cats)).toEqual({ patches: [], byCategory: {} });
  });
});

describe("manualCategoryPatch", () => {
  it("clears the rule id and supports uncategorising", () => {
    expect(manualCategoryPatch("t", "loisirs")).toEqual({ id: "t", patch: { categoryId: "loisirs", categoryRuleId: null } });
    expect(manualCategoryPatch("t", null).patch).toEqual({ categoryId: null, categoryRuleId: null });
  });
});

describe("suggestRuleMatch", () => {
  const s = (rawLabel: string, counterparty: string | null = null) => suggestRuleMatch({ rawLabel, counterparty });

  it("drops stop words and tokens with digits", () => {
    expect(s("PRLV SEPA EDF 12/11")).toBe("EDF");
    expect(s("CB Paiement Boulangerie Paul 0412")).toBe("BOULANGERIE PAUL");
  });

  it("keeps accents-free full text", () => {
    expect(s("Supermarché Casino")).toBe("SUPERMARCHE CASINO");
  });

  it("prefers the counterparty", () => {
    expect(s("CB 1234", "Spotify AB")).toBe("SPOTIFY AB");
  });

  it("falls back to the full text when nothing remains", () => {
    expect(s("CB 1234")).toBe("CB 1234");
  });
});

describe("ruleDraftFromTransaction", () => {
  it("derives match and sign", () => {
    expect(ruleDraftFromTransaction(makeTransaction({ rawLabel: "PRLV EDF", amount: -40 }), "maison")).toEqual({ match: "EDF", categoryId: "maison", accountId: null, sign: "debit" });
    expect(ruleDraftFromTransaction(makeTransaction({ rawLabel: "Salaire", amount: 100 }), "x").sign).toBe("credit");
    expect(ruleDraftFromTransaction(makeTransaction({ rawLabel: "Zero", amount: 0 }), "x").sign).toBeNull();
  });
});

describe("previewRules scoped to one rule", () => {
  it("keeps only patches whose picked rule is the scoped one, respecting priority", () => {
    const high = makeRule({ id: "high", match: "CASINO", categoryId: "courses", priority: 5 });
    const low = makeRule({ id: "low", match: "CASINO", categoryId: "loisirs", priority: 1 });
    const other = makeRule({ id: "other", match: "LECLERC", categoryId: "loisirs", priority: 1 });
    const txs = [makeTransaction({ id: "a", rawLabel: "Casino" }), makeTransaction({ id: "b", rawLabel: "Leclerc" })];
    expect(previewRules(txs, [high, low, other], cats, "low")).toEqual({ patches: [], byCategory: {} });
    expect(previewRules(txs, [high, low, other], cats, "high").patches.map((p) => p.id)).toEqual(["a"]);
    expect(previewRules(txs, [high, low, other], cats, "other").patches.map((p) => p.id)).toEqual(["b"]);
  });
});
