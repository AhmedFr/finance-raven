import { describe, expect, it } from "vitest";
import { balanceNote } from "./balanceNote";

describe("balanceNote", () => {
  it("omits the date when it is the last statement date", () => {
    expect(balanceNote({ amount: 10, date: "2026-11-25", source: "releve" }, "2026-11-25")).toBe("Solde du relevé");
  });

  it("gives the date of a computed balance", () => {
    expect(balanceNote({ amount: 10, date: "2026-11-28", source: "calcul" }, "2026-11-25")).toBe("Solde calculé au 28 nov. 2026");
  });
});
