import { describe, expect, it } from "vitest";
import type { OverdueEntry } from "../notifications/notifications.types";
import { createLedger } from "../ledger/ledger";
import { makeProfile } from "../testing/fixtures";
import { buildChecks } from "./checks";

const ledger = createLedger(makeProfile({ creationDate: "2025-01-10" }), []);
const run = (overdueEntries?: OverdueEntry[]) =>
  buildChecks({ ledger, year: 2026, today: "2026-12-10", lastExportAt: null, overdueEntries }).filter((c) => c.id === "payment");

const od = (n: number, client = "Acme"): OverdueEntry => ({
  entryId: `e${n}`, label: `Mission ${n}`, client, date: "2026-11-0" + n, amountEur: 1000 * n,
});

describe("paymentCheck", () => {
  it("is absent without overdue entries", () => {
    expect(run()).toEqual([]);
    expect(run([])).toEqual([]);
  });

  it("names the client for a single one", () => {
    const [check] = run([od(1)]);
    expect(check.tone).toBe("warn");
    expect(check.title).toBe("Paiement attendu non reçu : Acme");
    expect(check.body).toMatch(/^Mission 1 \(.*1\s?000.*\) prévu le .*\.$/);
  });

  it("counts several and lists up to three", () => {
    const [check] = run([od(1), od(2), od(3)]);
    expect(check.title).toBe("3 paiements attendus non reçus");
    expect(check.body.split(", Mission")).toHaveLength(3);
    expect(check.body).not.toContain("autres");
  });

  it("summarises the rest after three", () => {
    const [check] = run([od(1), od(2), od(3), od(4), od(5)]);
    expect(check.title).toBe("5 paiements attendus non reçus");
    expect(check.body).toMatch(/ et 2 autres\.$/);
    expect(check.body).not.toContain("Mission 4");
  });
});
