import { describe, expect, it } from "vitest";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { filterQueueItems } from "./filterQueueItems";

const out = { transaction: makeTransaction({ id: "o", amount: -10 }), eur: -10 };
const inn = { transaction: makeTransaction({ id: "i", amount: 25 }), eur: 25 };

describe("filterQueueItems", () => {
  it("keeps outflows only by default", () => {
    expect(filterQueueItems([out, inn], false)).toEqual([out]);
  });

  it("keeps everything when inflows are included", () => {
    expect(filterQueueItems([out, inn], true)).toEqual([out, inn]);
  });

  it("returns an empty list when only inflows exist and they are excluded", () => {
    expect(filterQueueItems([inn], false)).toEqual([]);
  });
});
