import { describe, expect, it } from "vitest";
import { proofSummary } from "./proofText";

describe("proofSummary", () => {
  it("says when there is no proof", () => {
    expect(proofSummary(null)).toBe("Aucune preuve");
  });
  it("shows a reference as is", () => {
    expect(proofSummary({ kind: "reference", text: "Accusé 42" })).toBe("Référence : Accusé 42");
  });
  it("shows the file name and the first 12 characters of the hash", () => {
    const sha256 = "0123456789abcdef".repeat(4);
    expect(proofSummary({ kind: "file", fileName: "accuse.pdf", sha256, size: 10, mime: "application/pdf", stored: false })).toBe("accuse.pdf (SHA-256 0123456789ab)");
  });
});
