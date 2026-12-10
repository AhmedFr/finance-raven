import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS } from "./journal.constants";
import { toJournalFilter } from "./toJournalFilter";

describe("toJournalFilter", () => {
  it("is empty for the default state", () => {
    expect(toJournalFilter(EMPTY_FILTERS)).toEqual({});
  });
  it("keeps only the filled criteria", () => {
    expect(toJournalFilter({ kind: "entry_created", from: "2026-12-01", to: "", query: "  acme " })).toEqual({ kinds: ["entry_created"], from: "2026-12-01", query: "acme" });
  });
});
