import { describe, expect, it } from "vitest";
import { buildReceiptProposal } from "./buildReceiptProposal";
import { CAISSES } from "./proposal.fixtures";

describe("buildReceiptProposal", () => {
  it("splits a gross of 3000 with the cap overflow", () => {
    const lines = buildReceiptProposal(3000, CAISSES);
    expect(lines.map((l) => [l.label, l.amount])).toEqual([
      ["Réserve fiscale", 750],
      ["Vie courante", 1000],
      ["Précaution", 500],
      ["Projets", 750],
      ["Achat immobilier", 0],
    ]);
  });
  it("uses existing balances for the cap", () => {
    const caisses = { ...CAISSES, allocations: [{ id: "a", envelopeId: "pre", date: "2026-11-01", amount: 500, origin: "opening" as const, transactionId: null, entryId: null, taxPaymentRef: null }] };
    const lines = buildReceiptProposal(3000, caisses);
    expect(lines.find((l) => l.envelopeId === "pre")?.amount).toBe(0);
    expect(lines.find((l) => l.envelopeId === "pro")?.amount).toBe(1250);
  });
});
