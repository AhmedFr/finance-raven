import { describe, expect, it } from "vitest";
import { guessMime } from "./importFile";

describe("guessMime", () => {
  it("keeps the declared type and guesses from the extension otherwise", () => {
    expect(guessMime("a.csv", "text/plain")).toBe("text/plain");
    expect(guessMime("a.pdf", "")).toBe("application/pdf");
    expect(guessMime("A.OFX", "")).toBe("application/x-ofx");
    expect(guessMime("a.csv", "")).toBe("text/csv");
    expect(guessMime("a.txt", "")).toBe("text/plain");
  });

  it("ignores a declared type the instance would reject", () => {
    expect(guessMime("a.csv", "text/csv; charset=utf-8")).toBe("text/csv");
  });
});
