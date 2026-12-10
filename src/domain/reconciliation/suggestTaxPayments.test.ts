import { describe, expect, it } from "vitest";
import { makeEntry } from "../testing/fixtures";
import { makeTransaction } from "../statements/statements.fixtures";
import { periodOf } from "../urssaf/urssaf";
import { makeInput } from "./reconciliation.fixtures";
import { suggestReconciliations } from "./suggestReconciliations";
import { taxPaymentLabel } from "./taxPaymentLabel";
import type { TaxPaymentSuggestion } from "./reconciliation.types";

const input = makeInput({
  entries: [makeEntry({ date: "2026-09-10", amount: 2500 }), makeEntry({ date: "2026-10-10", amount: 2500 })],
});
const octKey = periodOf("2026-10-10", input.profile).key;
const sepKey = periodOf("2026-09-10", input.profile).key;
const taxes = (i: typeof input) => suggestReconciliations(i).filter((s): s is TaxPaymentSuggestion => s.kind === "taxPayment");
const pay = (label: string, date: string, id = "p1") => makeTransaction({ id, accountId: "pro", date, amount: -1234, rawLabel: label });

describe("tax payment suggestions", () => {
  it("picks the URSSAF period whose due date is nearest", () => {
    const [s] = taxes({ ...input, transactions: [pay("PRLV SEPA URSSAF ILE DE FRANCE", "2026-11-27")] });
    expect(s).toMatchObject({ paidKind: "urssaf", key: octKey, ref: `urssaf:${octKey}`, label: "Paiement URSSAF, période oct. 2026" });
    expect(s.id).toBe("taxPayment:p1");
  });
  it("picks the earlier period when its due date is closer", () => {
    const [s] = taxes({ ...input, transactions: [pay("Urssaf", "2026-10-29")] });
    expect(s.key).toBe(sepKey);
  });
  it("skips periods already paid and out of window", () => {
    const paid = { urssaf: { [octKey]: true }, ir: {}, cfe: {} };
    expect(taxes({ ...input, paid, transactions: [pay("URSSAF", "2026-11-27")] })).toEqual([]);
    expect(taxes({ ...input, transactions: [pay("URSSAF", "2027-06-01")] })).toEqual([]);
  });
  it("recognizes income tax with the previous year key", () => {
    const [s] = taxes({ ...input, transactions: [pay("PRLV DGFIP IMPOT REVENU", "2026-09-20")] });
    expect(s).toMatchObject({ paidKind: "ir", key: "2025", ref: "ir:2025", label: "Impôt sur le revenu 2025" });
  });
  it("recognizes the CFE before other patterns, with the current year", () => {
    const [s] = taxes({ ...input, transactions: [pay("DGFIP COTISATION FONCIERE DES ENTREPRISES", "2026-12-15")] });
    expect(s).toMatchObject({ paidKind: "cfe", key: "2026", ref: "cfe:2026", label: "CFE 2026" });
    expect(taxes({ ...input, transactions: [pay("PAIEMENT CFE", "2026-12-15")] })[0].paidKind).toBe("cfe");
  });
  it("skips flags already true, transfers, inflows and tagged rows", () => {
    const paid = { urssaf: {}, ir: { "2025": true }, cfe: { "2026": true } };
    expect(taxes({ ...input, paid, transactions: [pay("DGFIP", "2026-09-20"), pay("CFE", "2026-12-01", "p2")] })).toEqual([]);
    const base = pay("URSSAF", "2026-11-27");
    expect(taxes({ ...input, transactions: [{ ...base, transferPairId: "x" }] })).toEqual([]);
    expect(taxes({ ...input, transactions: [{ ...base, amount: 10 }] })).toEqual([]);
    expect(taxes({ ...input, transactions: [{ ...base, taxPaymentRef: "urssaf:k" }] })).toEqual([]);
  });
  it("matches the counterparty too and suggests one payment per key", () => {
    const a = makeTransaction({ id: "a", accountId: "pro", date: "2026-11-20", amount: -50, rawLabel: "PRLV", counterparty: "URSSAF" });
    const b = pay("URSSAF", "2026-11-27", "b");
    expect(taxes({ ...input, transactions: [a, b] }).map((s) => s.transactionId)).toEqual(["a"]);
  });
});

describe("taxPaymentLabel", () => {
  it("labels multi month periods and unknown refs", () => {
    expect(taxPaymentLabel(`urssaf:${periodOf("2025-03-20", input.profile).key}`)).toBe("Paiement URSSAF, période mars 2025 à juin 2025");
    expect(taxPaymentLabel("autre:x")).toBe("autre:x");
  });
});
