import { describe, expect, it } from "vitest";
import { makeProfile } from "../testing/fixtures";
import { createLedger } from "../ledger/ledger";
import { buildChecks } from "./checks";
import type { MissingStatement } from "./missingStatements";
import { monthName } from "./statementCheck";

const ledger = createLedger(makeProfile({ creationDate: "2025-01-10" }), []);
const run = (missing?: MissingStatement[]) =>
  buildChecks({ ledger, year: 2026, today: "2026-12-10", lastExportAt: null, missingStatements: missing }).filter((c) => c.id === "statement");

const ms = (accountId: string, label: string, month = "2026-11"): MissingStatement => ({ accountId, bank: "Banque Test", label, month });

describe("statementCheck", () => {
  it("is absent without missing statements", () => {
    expect(run()).toEqual([]);
    expect(run([])).toEqual([]);
  });

  it("names the month and the account for a single one", () => {
    expect(run([ms("a", "Compte pro")])).toEqual([{
      id: "statement", tone: "warn", title: "Relevé de novembre 2026 manquant",
      body: "Banque Test Compte pro : importe ce relevé depuis Données.",
    }]);
  });

  it("counts several and lists them all", () => {
    const [check] = run([ms("a", "Compte pro"), ms("b", "Compte perso")]);
    expect(check.title).toBe("2 relevés de novembre 2026 manquants");
    expect(check.body).toBe("Banque Test Compte pro, Banque Test Compte perso : importe ces relevés depuis Données.");
  });

  it("writes French month names with the year", () => {
    expect(monthName("2026-12")).toBe("décembre 2026");
    expect(monthName("2027-01")).toBe("janvier 2027");
    expect(monthName("2026-02")).toBe("février 2026");
    expect(monthName("2026-08")).toBe("août 2026");
  });
});
