import { describe, expect, it } from "vitest";
import { buildTaxProposal } from "./buildTaxProposal";
import { CAISSES } from "./proposal.fixtures";

describe("buildTaxProposal", () => {
  it("proposes the payment amount out of the reserve", () => {
    expect(buildTaxProposal(1234, CAISSES)).toEqual([{ envelopeId: "res", label: "Réserve fiscale", amount: 1234 }]);
  });
  it("has no line without a reserve", () => {
    expect(buildTaxProposal(1234, { ...CAISSES, envelopes: CAISSES.envelopes.slice(1) })).toEqual([]);
  });
});
