import { describe, expect, it } from "vitest";
import { reserveEnvelope, sortEnvelopes } from "./sortEnvelopes";
import { env } from "./testing";

describe("sortEnvelopes", () => {
  it("sorts by priority, ties by array order", () => {
    const list = [env("c", 2), env("a", 1), env("b", 1)];
    expect(sortEnvelopes(list).map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(list.map((e) => e.id)).toEqual(["c", "a", "b"]);
  });
});

describe("reserveEnvelope", () => {
  it("returns the first reserve in priority order", () => {
    const list = [env("x", 3, { kind: "reserve_fiscale" }), env("y", 1, { kind: "reserve_fiscale" }), env("z", 0)];
    expect(reserveEnvelope(list)?.id).toBe("y");
  });
  it("returns null without a reserve", () => {
    expect(reserveEnvelope([env("z", 0)])).toBeNull();
  });
});
