import { describe, expect, it } from "vitest";
import { sampleAlert } from "./notifications.fixtures";
import { selectUnsent } from "./selectUnsent";

describe("selectUnsent", () => {
  const a = sampleAlert({ key: "a" });
  const b = sampleAlert({ key: "b" });

  it("keeps the alerts whose key was not sent", () => {
    expect(selectUnsent([a, b], new Set(["a"]))).toEqual([b]);
  });

  it("is idempotent once the keys are marked sent", () => {
    const sent = new Set<string>();
    const first = selectUnsent([a, b], sent);
    first.forEach((x) => sent.add(x.key));
    expect(first).toHaveLength(2);
    expect(selectUnsent([a, b], sent)).toEqual([]);
  });

  it("drops duplicate keys inside a batch", () => {
    expect(selectUnsent([a, a], new Set())).toEqual([a]);
  });
});
