import { describe, expect, it } from "vitest";
import { makeProfile } from "../testing/fixtures";
import { buildDossierCsvs } from "./buildDossierCsvs";
import type { DossierCsvInput } from "./dossier.types";
import { DEFAULT_CATEGORIES } from "../budget/budget.constants";
import type { StatusResult } from "../statuses/statuses.types";

const range = (n: number) => ({ low: n - 10, mid: n, high: n + 10 });

const result: StatusResult = {
  option: "sasu_is", label: "SASU", available: true, warnings: ["Peu de trimestres", "Autre alerte"],
  netInPocket: range(30000), leftInCompany: range(5000), remuneration: 20000, dividends: 8000, cotisations: 9000,
  incomeTax: 2000, corporateTax: 1500, dividendTax: 2400, fixedCosts: 1200, retirementQuarters: 4,
  assumptions: [{ id: "x", label: "Taux d'exemple; à vérifier", verified: false, sourceUrl: "https://example.org/regle" }],
};

const input: DossierCsvInput = {
  today: "2026-12-08",
  profile: makeProfile(),
  activities: [{ id: "1", label: "Formation", nature: "bnc", status: "a_declarer", sourceIds: [], invoiceMentions: [], insurance: null, notes: "" }],
  entries: [],
  caRows: [{ year: 2026, sourceId: "a", sourceName: "Acme Inc.", currency: "USD", kind: "real", amount: 1000.5, eur: 870 }],
  charges: [{ id: "c", year: 2026, label: "Logiciels; licences", amount: 600 }],
  expenses: {
    purchases: [
      { id: "p2", date: "2026-05-02", label: "Casque", amount: 100, currency: "USD", scope: "pro", categoryId: "materiel", notes: "" },
      { id: "p1", date: "2026-03-01", label: "Clavier", amount: 80, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
      { id: "p3", date: "2026-03-01", label: "Cinéma", amount: 20, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" },
    ],
    subscriptions: [
      { id: "s1", label: "Stockage", scope: "pro", categoryId: "logiciels-services", endDate: null, prices: [{ id: "x", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }] },
    ],
  },
  categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
  years: [2026],
  questions: [{ id: "q", text: "Une holding ?", answer: null }],
  goals: "Acheter un local",
  simulation: { input: { year: 2026, revenue: 50000, annualCharges: 0, salaryShare: 0.5, dividendShare: 0.5, fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "vfl", vflRate: 2.2 }, results: [result] },
};

const byName = (csvs: ReturnType<typeof buildDossierCsvs>) => Object.fromEntries(csvs.map((c) => [c.filename, c.content.slice(1)]));

describe("buildDossierCsvs", () => {
  it("returns one file per topic, each starting with a BOM", () => {
    const csvs = buildDossierCsvs(input);
    expect(csvs.map((c) => c.filename)).toEqual([
      "situation.csv", "ca-par-annee.csv", "charges.csv", "depenses-pro.csv", "simulateur.csv", "simulateur-hypotheses.csv", "questions.csv",
    ]);
    for (const c of csvs) expect(c.content.charCodeAt(0)).toBe(0xfeff);
  });

  it("writes the revenue rows with kind labels and decimal commas", () => {
    expect(byName(buildDossierCsvs(input))["ca-par-annee.csv"]).toBe(
      "Année;Client;Devise;Type;Montant en devise;Montant en EUR\r\n2026;Acme Inc.;USD;Réel;1000,5;870\r\n",
    );
  });

  it("states which micro income tax the simulation used", () => {
    const micro = { ...result, option: "micro" as const };
    const csv = byName(buildDossierCsvs({ ...input, simulation: { input: input.simulation!.input, results: [micro] } }))["simulateur.csv"];
    expect(csv).toMatch(/Impôt micro\r\n.*;Versement libératoire\r\n/);
  });

  it("quotes labels that contain the separator", () => {
    expect(byName(buildDossierCsvs(input))["charges.csv"]).toContain('2026;"Logiciels; licences";600');
  });

  it("lists pro purchases then pro subscriptions, ignoring perso ones", () => {
    expect(byName(buildDossierCsvs(input))["depenses-pro.csv"]).toBe(
      "Année;Type;Date;Libellé;Catégorie;Montant en devise;Devise;Montant en EUR\r\n" +
        "2026;Achat;2026-03-01;Clavier;Matériel;80;EUR;80\r\n" +
        "2026;Achat;2026-05-02;Casque;Matériel;100;USD;87\r\n" +
        "2026;Abonnement;;Stockage;Logiciels et services;;;120\r\n",
    );
  });

  it("labels subscription rows after the current year as projection", () => {
    const sub = { id: "s2", label: "Hébergement", scope: "pro" as const, categoryId: "logiciels-services", endDate: null, prices: [{ id: "y", from: "2026-01-01", amount: 10, currency: "EUR" as const, period: "mensuel" as const, planLabel: null }] };
    const csv = byName(buildDossierCsvs({ ...input, expenses: { purchases: [], subscriptions: [sub] }, years: [2026, 2027] }))["depenses-pro.csv"];
    expect(csv).toContain("2026;Abonnement;;Hébergement;");
    expect(csv).toContain("2027;Abonnement (projection);;Hébergement;");
  });

  it("lists the simulator results and their assumptions", () => {
    const files = byName(buildDossierCsvs(input));
    expect(files["simulateur.csv"]).toContain("2026;SASU à l'IS;Oui;29990;30000;30010;5000;20000;8000;9000;2000;1500;2400;1200;4;Peu de trimestres | Autre alerte");
    expect(files["simulateur-hypotheses.csv"]).toContain("SASU à l'IS;\"Taux d'exemple; à vérifier\";Non;https://example.org/regle");
  });

  it("keeps only the header when there is no simulation", () => {
    const files = byName(buildDossierCsvs({ ...input, simulation: null }));
    expect(files["simulateur.csv"].trim().split("\r\n")).toHaveLength(1);
  });

  it("describes the situation, activities and goals", () => {
    const text = byName(buildDossierCsvs(input))["situation.csv"];
    expect(text).toContain("Activité suivie;Formation (BNC prestation intellectuelle) : À déclarer");
    expect(text).toContain("Régime de TVA;Franchise en base de TVA");
    expect(text).toContain("Objectifs perso;Acheter un local");
  });

  it("lists questions with their answers", () => {
    expect(byName(buildDossierCsvs(input))["questions.csv"]).toBe("Question;Réponse\r\nUne holding ?;\r\n");
  });
});
