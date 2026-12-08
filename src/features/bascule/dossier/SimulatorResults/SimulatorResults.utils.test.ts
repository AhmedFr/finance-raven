import { describe, expect, it } from "vitest";
import type { StatusResult } from "../../../../domain/statuses/statuses.types";
import { uniqueAssumptions } from "./SimulatorResults.utils";

const result = (ids: string[]) => ({ assumptions: ids.map((id) => ({ id, label: id, verified: true, sourceUrl: null })) }) as StatusResult;

describe("uniqueAssumptions", () => {
  it("keeps each assumption once, in first seen order", () => {
    expect(uniqueAssumptions([result(["a", "b"]), result(["b", "c"])]).map((a) => a.id)).toEqual(["a", "b", "c"]);
  });
});
