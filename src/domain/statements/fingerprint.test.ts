import { describe, expect, it } from "vitest";
import { fingerprintRows, markDuplicates } from "./fingerprint";
import { makeRow, makeTransaction } from "./statements.fixtures";

describe("fingerprintRows", () => {
  it("is stable and 40 hex characters", () => {
    const [fp] = fingerprintRows("a", [makeRow()]);
    expect(fp).toMatch(/^[0-9a-f]{40}$/);
    expect(fingerprintRows("a", [makeRow()])[0]).toBe(fp);
  });
  it("ignores case, accents and spacing in the label", () => {
    const [a] = fingerprintRows("a", [makeRow({ rawLabel: "Hébergement  web" })]);
    const [b] = fingerprintRows("a", [makeRow({ rawLabel: "HEBERGEMENT WEB" })]);
    expect(a).toBe(b);
  });
  it("depends on account, date, amount and label", () => {
    const base = fingerprintRows("a", [makeRow()])[0];
    expect(fingerprintRows("b", [makeRow()])[0]).not.toBe(base);
    expect(fingerprintRows("a", [makeRow({ date: "2026-11-04" })])[0]).not.toBe(base);
    expect(fingerprintRows("a", [makeRow({ amount: -8.01 })])[0]).not.toBe(base);
    expect(fingerprintRows("a", [makeRow({ rawLabel: "Autre" })])[0]).not.toBe(base);
  });
  it("ranks identical rows of the same day", () => {
    const fps = fingerprintRows("a", [makeRow(), makeRow(), makeRow({ date: "2026-11-04" })]);
    expect(new Set(fps).size).toBe(3);
  });
});

describe("markDuplicates", () => {
  const rows = [makeRow({ date: "2026-11-02" }), makeRow({ date: "2026-11-03" }), makeRow({ date: "2026-11-03" })];

  it("finds no duplicate on a first import", () => {
    expect(markDuplicates("a", rows, []).every((c) => !c.duplicate)).toBe(true);
  });
  it("marks every row of an overlapping reimport", () => {
    const existing = fingerprintRows("a", rows).map((fingerprint) => makeTransaction({ accountId: "a", fingerprint }));
    const reimport = [...rows, makeRow({ date: "2026-12-02" })];
    const flags = markDuplicates("a", reimport, existing).map((c) => c.duplicate);
    expect(flags).toEqual([true, true, true, false]);
  });
  it("keeps the second identical row new when only one existed", () => {
    const [first] = fingerprintRows("a", [makeRow({ date: "2026-11-03" })]);
    const existing = [makeTransaction({ accountId: "a", fingerprint: first })];
    const flags = markDuplicates("a", rows.slice(1), existing).map((c) => c.duplicate);
    expect(flags).toEqual([true, false]);
  });
  it("ignores fingerprints of other accounts", () => {
    const existing = fingerprintRows("b", rows).map((fingerprint) => makeTransaction({ accountId: "b", fingerprint }));
    expect(markDuplicates("a", rows, existing).some((c) => c.duplicate)).toBe(false);
  });
});
