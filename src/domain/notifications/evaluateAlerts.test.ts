import { describe, expect, it } from "vitest";
import type { Check } from "../checks/checks.types";
import type { Deadline } from "../dashboard/dashboard.types";
import { formatEur } from "../format/format";
import { evaluateAlerts } from "./evaluateAlerts";
import { clockOf, emptySources, prefsAll } from "./notifications.fixtures";

const deadline = (over: Partial<Deadline>): Deadline => ({
  id: "urssaf-m1", kind: "urssaf", date: "2026-12-31", title: "URSSAF nov. 2026",
  detail: "Déclaration et paiement avant le 31 déc. 2026.", amount: 120, overdue: false, ...over,
});
const check = (over: Partial<Check>): Check => ({ id: "cap", tone: "warn", title: "Plafond micro à 82 %", body: "Corps.", ...over });

const sources = emptySources({
  deadlines: [
    deadline({}),
    deadline({ id: "ir-2025", kind: "ir", title: "Impôt sur le revenu 2025", date: "2026-09-15" }),
    deadline({ id: "cfe-cfe", kind: "cfe", title: "CFE 2026", date: "2026-12-15", amount: null }),
    deadline({ id: "bascule-x", kind: "bascule", title: "Seuil TVA", date: "2026-12-20", amount: null }),
  ],
  missingStatements: [{ accountId: "acc1", bank: "Wise", label: "Wise Pro", month: "2026-11" }],
  overdueEntries: [{ entryId: "p1", label: "Mission", client: "Acme", date: "2026-12-01", amountEur: 1500 }],
  reserve: { envelopeId: "r", balance: 100, due: 900, shortfall: 800, level: "low" },
  checks: [check({})],
});
const tuesday = clockOf("2026-12-15", 2);
const monday = clockOf("2026-12-14", 1);
const run = (clock = tuesday, prefs = prefsAll()) => evaluateAlerts({ clock, prefs, sources });

describe("evaluateAlerts", () => {
  it("builds stable keys", () => {
    expect(run().map((a) => a.key)).toEqual([
      "deadline:urssaf-m1", "deadline:ir-2025", "deadline:cfe-cfe", "deadline:bascule-x",
      "payment_overdue:p1:2026-12-01",
      "statement_missing:acc1:2026-11",
      "reserve_low:2026-W51",
      "threshold:cap:2026:warn",
    ]);
    expect(run().map((a) => a.key)).toEqual(run().map((a) => a.key));
  });

  it("sends weekly summary only on Monday", () => {
    expect(run(tuesday).some((a) => a.kind === "weekly_summary")).toBe(false);
    const weekly = run(monday).filter((a) => a.kind === "weekly_summary");
    expect(weekly).toHaveLength(1);
    expect(weekly[0].key).toBe("weekly_summary:2026-W51");
    expect(weekly[0].url).toBe("/");
  });

  it("filters kinds by prefs", () => {
    const prefs = prefsAll();
    prefs.alerts = { ...prefs.alerts, deadline: false, reserve_low: false, threshold: false, weekly_summary: false };
    expect(run(monday, prefs).map((a) => a.kind)).toEqual(["payment_overdue", "statement_missing"]);
  });

  it("returns nothing when every kind is off", () => {
    const prefs = prefsAll();
    prefs.alerts = {
      deadline: false, payment_overdue: false, statement_missing: false, reserve_low: false, threshold: false, weekly_summary: false,
    };
    expect(run(monday, prefs)).toEqual([]);
  });

  it("points each alert to its screen", () => {
    const urls = Object.fromEntries(run(monday).map((a) => [a.key.split(":")[0] + (a.key.includes("bascule") ? "_b" : ""), a.url]));
    expect(urls).toMatchObject({
      deadline: "/impots", deadline_b: "/bascule/calendrier", payment_overdue: "/encaissements",
      statement_missing: "/donnees/import", reserve_low: "/caisses", threshold: "/impots", weekly_summary: "/",
    });
  });

  it("writes French titles", () => {
    const titles = run().map((a) => a.title);
    expect(titles[0]).toBe("URSSAF : déclaration et paiement avant le 31 déc.");
    expect(titles).toContain("Relevé de novembre 2026 manquant : Wise Pro");
    expect(titles).toContain("Paiement attendu non reçu : Acme");
    expect(titles).toContain(`Réserve fiscale trop basse : il manque ${formatEur(800)}`);
  });

  it("changes the threshold key with the tone", () => {
    const crit = evaluateAlerts({
      clock: tuesday, prefs: prefsAll(), sources: emptySources({ checks: [check({ tone: "crit" })] }),
    });
    expect(crit[0].key).toBe("threshold:cap:2026:crit");
  });

  it("emits no reserve alert when the reserve is fine", () => {
    const ok = emptySources({ reserve: { envelopeId: "r", balance: 900, due: 900, shortfall: 0, level: "ok" } });
    expect(evaluateAlerts({ clock: tuesday, prefs: prefsAll(), sources: ok })).toEqual([]);
  });

  it("keys an overdue deadline apart from its upcoming alert", () => {
    const keys = (d: Deadline) => evaluateAlerts({ clock: tuesday, prefs: prefsAll(), sources: emptySources({ deadlines: [d] }) }).map((x) => x.key);
    expect(keys(deadline({}))).toEqual(["deadline:urssaf-m1"]);
    expect(keys(deadline({ overdue: true }))).toEqual(["deadline:urssaf-m1:overdue"]);
  });
});
