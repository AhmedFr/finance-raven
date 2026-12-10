import { describe, expect, it } from "vitest";
import { proofMime } from "./proofMime";

describe("proofMime", () => {
  it("maps the accepted extensions", () => {
    expect(proofMime(new File(["x"], "a.PDF"))).toBe("application/pdf");
    expect(proofMime(new File(["x"], "a.jpeg"))).toBe("image/jpeg");
    expect(proofMime(new File(["x"], "a.csv"))).toBe("text/csv");
  });
  it("falls back to a declared accepted type and refuses the rest", () => {
    expect(proofMime(new File(["x"], "scan", { type: "image/png" }))).toBe("image/png");
    expect(proofMime(new File(["x"], "a.exe", { type: "application/x-msdownload" }))).toBeNull();
  });
});
