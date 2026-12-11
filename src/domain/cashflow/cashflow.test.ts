import { describe, expect, it } from "vitest";
import { createLedger } from "../ledger/ledger";
import { DEFAULT_FX_TO_EUR } from "../rules/rules.constants";
import type { Entry, Profile } from "../model.types";
import type { CaissesData } from "../caisses/caisses.types";
import type { ExpensesData } from "../expenses/expenses.types";
import type { Account, Transaction } from "../statements/statements.types";
import { buildBankCashFlow, buildYearCashFlow, computeSankeyLayout } from "./index";

const profile: Profile = {
  activity: "bnc_ssi",
  creationDate: "2025-10-24",
  urssafFrequency: "mensuelle",
  acre: false,
  versementLiberatoire: false,
  fiscalParts: 1,
  cfePerYear: 500,
  monthlyBudget: 1700,
  fxToEur: DEFAULT_FX_TO_EUR,
  rateOverrides: {},
  otherIncomeByYear: {},
};

const entries: Entry[] = [
  { id: "e1", date: "2027-01-09", label: "Client Alpha", amount: 5000, currency: "EUR", status: "prevu", sourceId: "s1", eurReceived: null, zone: "FR" },
  { id: "e2", date: "2027-02-09", label: "Client Alpha", amount: 5000, currency: "EUR", status: "prevu", sourceId: "s1", eurReceived: null, zone: "FR" },
  { id: "e3", date: "2027-03-09", label: "Formation Beta", amount: 2000, currency: "EUR", status: "prevu", sourceId: "s2", eurReceived: null, zone: "FR" },
];

const expenses: ExpensesData = {
  purchases: [],
  subscriptions: [
    { id: "s1", label: "Railway", scope: "pro", categoryId: "logiciels", prices: [{ id: "p1", from: "2026-06-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
    { id: "s2", label: "YouTube Premium", scope: "perso", categoryId: "abonnements", prices: [{ id: "p2", from: "2026-06-01", amount: 15, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
  ],
};

const caisses: CaissesData = {
  setupAt: "2026-12-11",
  trackFrom: "2026-12-11",
  envelopes: [
    { id: "r", label: "Réserve fiscale", kind: "reserve_fiscale", accountId: null, goal: null, targetDate: null, priority: 0 },
    { id: "v", label: "Vie courante", kind: "vie_courante", accountId: null, goal: null, targetDate: null, priority: 1 },
    { id: "p", label: "Précaution", kind: "epargne", accountId: null, goal: 10000, targetDate: null, priority: 2 },
    { id: "m", label: "Maison", kind: "epargne", accountId: null, goal: null, targetDate: null, priority: 3 },
  ],
  rule: {
    steps: [
      { kind: "percent_of_gross", envelopeId: "r", percent: 38 },
      { kind: "fixed", envelopeId: "v", amount: 1700 },
      { kind: "remainder", shares: [{ envelopeId: "p", percent: 60, capAtGoal: true }, { envelopeId: "m", percent: 40, capAtGoal: false }] },
    ],
  },
  allocations: [],
  dismissed: [],
};

describe("cashflow", () => {
  it("builds a balanced 3-column year cash flow graph and valid SVG layout", () => {
    const ledger = createLedger(profile, entries);
    const graph = buildYearCashFlow({ year: 2027, ledger, profile, expenses, caisses });
    expect(graph.total).toBe(12000);
    const col0 = graph.nodes.filter((n) => n.column === 0).reduce((s, n) => s + n.amount, 0);
    const col1 = graph.nodes.filter((n) => n.column === 1).reduce((s, n) => s + n.amount, 0);
    expect(col0).toBeCloseTo(12000, 1);
    expect(col1).toBeCloseTo(12000, 1);
    expect(graph.nodes.some((n) => n.label === "Précaution")).toBe(true);
    expect(graph.nodes.some((n) => n.label === "Maison")).toBe(true);

    const layout = computeSankeyLayout(graph);
    expect(layout.nodes).toHaveLength(graph.nodes.length);
    expect(layout.links).toHaveLength(graph.links.length);
    for (const link of layout.links) {
      expect(link.path).toMatch(/^M /);
      expect(link.path).not.toContain("NaN");
    }
  });

  it("builds a real bank cash flow graph excluding internal transfers", () => {
    const accounts: Account[] = [
      { id: "a1", bank: "Wise", label: "Wise Pro", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null },
      { id: "a2", bank: "LCL", label: "LCL Perso", currency: "EUR", scope: "perso", kind: "courant", openingBalance: null },
    ];
    const transactions: Transaction[] = [
      { id: "t1", accountId: "a1", statementId: "st1", date: "2026-11-05", amount: 3000, currency: "EUR", rawLabel: "Client Alpha", counterparty: null, fingerprint: "f1", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null },
      { id: "t2", accountId: "a1", statementId: "st1", date: "2026-11-06", amount: -1500, currency: "EUR", rawLabel: "Virement interne", counterparty: null, fingerprint: "f2", categoryId: null, categoryRuleId: null, transferPairId: "pair-1", entryId: null, taxPaymentRef: null, expenseRef: null },
      { id: "t3", accountId: "a2", statementId: "st2", date: "2026-11-06", amount: 1500, currency: "EUR", rawLabel: "Virement interne", counterparty: null, fingerprint: "f3", categoryId: null, categoryRuleId: null, transferPairId: "pair-1", entryId: null, taxPaymentRef: null, expenseRef: null },
      { id: "t4", accountId: "a2", statementId: "st2", date: "2026-11-10", amount: -700, currency: "EUR", rawLabel: "Loyer", counterparty: null, fingerprint: "f4", categoryId: "logement", categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null },
      { id: "t5", accountId: "a1", statementId: "st1", date: "2026-11-15", amount: -500, currency: "EUR", rawLabel: "PRLV URSSAF", counterparty: null, fingerprint: "f5", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: "2026-10", expenseRef: null },
    ];
    const graph = buildBankCashFlow({
      year: 2026,
      accounts,
      transactions,
      categories: [{ id: "logement", label: "Logement", scope: "perso", monthlyTarget: 700, archived: false }],
      fx: DEFAULT_FX_TO_EUR,
    });
    expect(graph.total).toBe(3000);
    expect(graph.nodes.find((n) => n.id === "mid-tax")?.amount).toBe(500);
    expect(graph.nodes.find((n) => n.id === "mid-living")?.amount).toBe(700);
    expect(graph.nodes.find((n) => n.id === "mid-saving")?.amount).toBe(1800);
  });
});
