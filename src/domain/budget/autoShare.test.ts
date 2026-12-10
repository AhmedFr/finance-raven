import { describe, expect, it } from "vitest";
import { makeAccount, makeTransaction } from "../statements/statements.fixtures";
import { AUTO_SHARE_TARGET } from "./budget.constants";
import { autoCategorizedShare } from "./autoShare";

const perso = makeAccount({ id: "perso", scope: "perso" });
const pro = makeAccount({ id: "pro", scope: "pro" });
const t = (o: Parameters<typeof makeTransaction>[0]) => makeTransaction({ accountId: "perso", date: "2026-12-04", ...o });

describe("autoCategorizedShare", () => {
  it("splits auto, manual and uncategorised on personal transactions of the month", () => {
    const res = autoCategorizedShare(
      [
        t({ categoryId: "a", categoryRuleId: "r" }),
        t({ categoryId: "a", categoryRuleId: "r" }),
        t({ categoryId: "b" }),
        t({}),
        t({ categoryId: "a", categoryRuleId: "r", accountId: "pro" }),
        t({ categoryId: "a", categoryRuleId: "r", transferPairId: "x" }),
        t({ categoryId: "a", categoryRuleId: "r", date: "2026-11-30" }),
      ],
      [perso, pro],
      "2026-12",
    );
    expect(res).toEqual({ month: "2026-12", total: 4, auto: 2, manual: 1, uncategorized: 1, share: 0.5 });
  });

  it("returns a null share without transactions", () => {
    expect(autoCategorizedShare([], [perso], "2026-12").share).toBeNull();
  });

  it("exposes the 90 percent target", () => {
    expect(AUTO_SHARE_TARGET).toBe(0.9);
  });
});

describe("autoCategorizedShare rule id without category", () => {
  it("counts a transaction with a rule id but no category only as uncategorised", () => {
    const res = autoCategorizedShare([t({ categoryId: null, categoryRuleId: "r" })], [perso], "2026-12");
    expect(res).toMatchObject({ total: 1, auto: 0, manual: 0, uncategorized: 1, share: 0 });
  });
});
