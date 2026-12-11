import type { Category } from "../budget/budget.types";
import type { CaissesData } from "../caisses/caisses.types";
import type { ExpensesData } from "../expenses/expenses.types";
import { proExpensesForYear, subscriptionCostForYear, purchaseEur } from "../expenses";
import type { Ledger } from "../ledger/ledger.types";
import type { Profile } from "../model.types";
import type { Account, Transaction } from "../statements/statements.types";
import type { CashFlowGraph, CashFlowLink, CashFlowNode, CashFlowTone } from "./cashflow.types";

const MAX_SOURCES = 4;
const MAX_DETAILS = 5;
const MIN_DISPLAY_EUR = 1;

export interface BuildYearCashFlowInput {
  year: number;
  ledger: Ledger;
  profile: Profile;
  expenses: ExpensesData;
  caisses: CaissesData;
}

export interface BuildBankCashFlowInput {
  year: number;
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  fx: Profile["fxToEur"];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function groupTopBuckets(entries: { label: string; amount: number }[], max: number, otherLabel: string): { label: string; amount: number }[] {
  const sums = new Map<string, number>();
  for (const item of entries) {
    if (item.amount < MIN_DISPLAY_EUR) continue;
    const key = item.label.trim() || otherLabel;
    sums.set(key, (sums.get(key) ?? 0) + item.amount);
  }
  const sorted = [...sums.entries()]
    .map(([label, amount]) => ({ label, amount: round2(amount) }))
    .sort((a, b) => b.amount - a.amount);
  if (sorted.length <= max) return sorted;
  const top = sorted.slice(0, max - 1);
  const rest = round2(sorted.slice(max - 1).reduce((s, x) => s + x.amount, 0));
  return rest >= MIN_DISPLAY_EUR ? [...top, { label: otherLabel, amount: rest }] : top;
}

function sourceLabel(raw: string): string {
  const cleaned = raw.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s*[-–]\s*(janv|fev|fév|mars|avr|mai|juin|juil|aout|août|sept|oct|nov|dec|déc).*$/i, "").trim();
  const base = cleaned || raw.trim() || "Client";
  return base.length > 26 ? `${base.slice(0, 25)}…` : base;
}

function splitSavingEnvelopes(savingAmount: number, caisses: CaissesData): { label: string; amount: number }[] {
  if (savingAmount < MIN_DISPLAY_EUR) return [];
  const remainderStep = caisses.rule?.steps.find((step) => step.kind === "remainder");
  if (!remainderStep || remainderStep.kind !== "remainder") {
    return [{ label: "Disponible net", amount: savingAmount }];
  }
  const activeShares = remainderStep.shares.filter((share) => share.percent > 0);
  const totalPct = activeShares.reduce((s, sh) => s + sh.percent, 0);
  if (totalPct <= 0) return [{ label: "Disponible net", amount: savingAmount }];

  const envMap = new Map(caisses.envelopes.map((e) => [e.id, e.label]));
  const slices: { label: string; amount: number }[] = [];
  let allocated = 0;
  activeShares.forEach((share, index) => {
    const label = envMap.get(share.envelopeId) ?? "Épargne";
    const isLast = index === activeShares.length - 1;
    const amount = isLast ? round2(savingAmount - allocated) : round2((savingAmount * share.percent) / totalPct);
    allocated = round2(allocated + amount);
    if (amount >= MIN_DISPLAY_EUR) slices.push({ label, amount });
  });
  return slices.length > 0 ? slices : [{ label: "Disponible net", amount: savingAmount }];
}

function persoExpensesForYear(expenses: ExpensesData, year: number, fx: Profile["fxToEur"]): { subs: number; purchases: number } {
  let subs = 0;
  for (const s of expenses.subscriptions) {
    if (s.scope === "perso") subs += subscriptionCostForYear(s, year, fx);
  }
  let purchases = 0;
  for (const p of expenses.purchases) {
    if (p.scope === "perso" && p.date.startsWith(`${year}-`)) purchases += purchaseEur(p, fx);
  }
  return { subs: round2(subs), purchases: round2(purchases) };
}

export function buildYearCashFlow(input: BuildYearCashFlowInput): CashFlowGraph {
  const { year, ledger, profile, expenses, caisses } = input;
  const stats = ledger.yearStats(year);
  const rawSources = stats.entries.map((entry) => ({
    label: sourceLabel(entry.label),
    amount: ledger.entryCalc(entry).eur,
  }));
  const sources = groupTopBuckets(rawSources, MAX_SOURCES, "Autres revenus");
  const total = round2(sources.reduce((s, x) => s + x.amount, 0));

  if (total < MIN_DISPLAY_EUR) {
    return { mode: "year", total: 0, subtitle: `Aucun encaissement sur ${year}.`, nodes: [], links: [] };
  }

  const urssaf = round2(stats.social + stats.cfp);
  const ir = round2(stats.ir);
  const cfe = round2(stats.cfe);
  const taxWanted = round2(urssaf + ir + cfe);
  const taxTotal = Math.min(total, taxWanted);

  const afterTax = round2(Math.max(0, total - taxTotal));
  const proWanted = round2(proExpensesForYear(expenses, year, profile.fxToEur).total);
  const proTotal = Math.min(afterTax, proWanted);

  const afterPro = round2(Math.max(0, afterTax - proTotal));
  const monthsWithEntries = new Set(stats.entries.map((e) => e.date.slice(0, 7))).size;
  const persoYear = persoExpensesForYear(expenses, year, profile.fxToEur);
  const trackedPerso = round2(persoYear.subs + persoYear.purchases);
  const budgetTarget = round2(profile.monthlyBudget * Math.max(monthsWithEntries, 1));
  const livingWanted = Math.max(budgetTarget, trackedPerso);
  const livingTotal = Math.min(afterPro, livingWanted);
  const savingTotal = round2(Math.max(0, afterPro - livingTotal));

  const nodes: CashFlowNode[] = [];
  const links: CashFlowLink[] = [];

  sources.forEach((src, i) => {
    nodes.push({ id: `src-${i}`, label: src.label, column: 0, amount: src.amount, tone: "income" });
  });

  const midBuckets: { id: string; label: string; amount: number; tone: CashFlowTone; children: { label: string; amount: number; tone: CashFlowTone }[] }[] = [];

  if (taxTotal >= MIN_DISPLAY_EUR) {
    const scale = taxWanted > 0 ? taxTotal / taxWanted : 0;
    const taxChildren: { label: string; amount: number; tone: CashFlowTone }[] = [];
    if (urssaf * scale >= MIN_DISPLAY_EUR) taxChildren.push({ label: "URSSAF & CFP", amount: round2(urssaf * scale), tone: "tax" });
    if (ir * scale >= MIN_DISPLAY_EUR) taxChildren.push({ label: "Impôt sur le revenu", amount: round2(ir * scale), tone: "tax" });
    if (cfe * scale >= MIN_DISPLAY_EUR) taxChildren.push({ label: "CFE", amount: round2(cfe * scale), tone: "tax" });
    midBuckets.push({ id: "mid-tax", label: "Impôts & URSSAF", amount: taxTotal, tone: "tax", children: taxChildren });
  }

  if (proTotal >= MIN_DISPLAY_EUR) {
    midBuckets.push({
      id: "mid-pro",
      label: "Charges pro",
      amount: proTotal,
      tone: "pro",
      children: [{ label: "Dépenses pro", amount: proTotal, tone: "pro" }],
    });
  }

  if (livingTotal >= MIN_DISPLAY_EUR) {
    const livingChildren: { label: string; amount: number; tone: CashFlowTone }[] = [];
    if (persoYear.subs >= MIN_DISPLAY_EUR && persoYear.subs < livingTotal) {
      livingChildren.push({ label: "Abonnements perso", amount: Math.min(livingTotal, persoYear.subs), tone: "living" });
      const otherLiving = round2(livingTotal - Math.min(livingTotal, persoYear.subs));
      if (otherLiving >= MIN_DISPLAY_EUR) livingChildren.push({ label: "Vie quotidienne", amount: otherLiving, tone: "living" });
    } else {
      livingChildren.push({ label: "Budget perso", amount: livingTotal, tone: "living" });
    }
    midBuckets.push({ id: "mid-living", label: "Vie courante", amount: livingTotal, tone: "living", children: livingChildren });
  }

  if (savingTotal >= MIN_DISPLAY_EUR) {
    const savingChildren = splitSavingEnvelopes(savingTotal, caisses).map((item) => ({
      label: item.label,
      amount: item.amount,
      tone: "saving" as const,
    }));
    midBuckets.push({ id: "mid-saving", label: "Épargne & disponible", amount: savingTotal, tone: "saving", children: savingChildren });
  }

  for (const mid of midBuckets) {
    nodes.push({ id: mid.id, label: mid.label, column: 1, amount: mid.amount, tone: mid.tone });
    sources.forEach((src, i) => {
      const share = round2((mid.amount * src.amount) / total);
      if (share >= 0.01) {
        links.push({ id: `src-${i}->${mid.id}`, source: `src-${i}`, target: mid.id, value: share, tone: mid.tone });
      }
    });
    mid.children.forEach((child, j) => {
      const childId = `${mid.id}-c${j}`;
      nodes.push({ id: childId, label: child.label, column: 2, amount: child.amount, tone: child.tone });
      links.push({ id: `${mid.id}->${childId}`, source: mid.id, target: childId, value: child.amount, tone: child.tone });
    });
  }

  return {
    mode: "year",
    total,
    subtitle: `Répartition fiscale et budgétaire sur ${year} (reçu + prévu).`,
    nodes,
    links,
  };
}

export function buildBankCashFlow(input: BuildBankCashFlowInput): CashFlowGraph {
  const { year, accounts, transactions, categories, fx } = input;
  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  const catMap = new Map(categories.map((c) => [c.id, c.label]));
  const toEur = (amount: number, currency: Transaction["currency"]) =>
    currency === "EUR" ? amount : amount * fx[currency];

  const yearTx = transactions.filter((tx) => tx.date.startsWith(`${year}-`) && tx.transferPairId === null);
  if (yearTx.length === 0) {
    return { mode: "bank", total: 0, subtitle: `Aucune transaction bancaire importée sur ${year}.`, nodes: [], links: [] };
  }

  const inflows: { label: string; amount: number }[] = [];
  const proOut: { label: string; amount: number }[] = [];
  const persoOut: { label: string; amount: number }[] = [];
  let taxPaid = 0;

  for (const tx of yearTx) {
    const acc = accountMap.get(tx.accountId);
    const eur = toEur(tx.amount, tx.currency);
    if (eur > 0) {
      inflows.push({ label: acc ? acc.label : "Compte", amount: eur });
    } else if (eur < 0) {
      const abs = -eur;
      if (tx.taxPaymentRef || /urssaf|dgfip|impots/i.test(tx.rawLabel)) {
        taxPaid += abs;
      } else if (acc?.scope === "pro") {
        proOut.push({ label: tx.categoryId ? (catMap.get(tx.categoryId) ?? "Dépenses pro") : "Dépenses pro", amount: abs });
      } else {
        persoOut.push({ label: tx.categoryId ? (catMap.get(tx.categoryId) ?? "Vie courante") : "Non classé", amount: abs });
      }
    }
  }

  const inflowGroups = groupTopBuckets(inflows, MAX_SOURCES, "Autres entrées");
  const totalIn = round2(inflowGroups.reduce((s, x) => s + x.amount, 0));
  const proTotal = round2(proOut.reduce((s, x) => s + x.amount, 0));
  const persoTotal = round2(persoOut.reduce((s, x) => s + x.amount, 0));
  const taxTotal = round2(taxPaid);
  const totalOut = round2(proTotal + persoTotal + taxTotal);
  const total = Math.max(totalIn, totalOut);

  if (total < MIN_DISPLAY_EUR) {
    return { mode: "bank", total: 0, subtitle: `Aucun flux bancaire net sur ${year}.`, nodes: [], links: [] };
  }

  const sources = [...inflowGroups];
  if (totalOut > totalIn + MIN_DISPLAY_EUR) {
    sources.push({ label: "Puisé sur soldes", amount: round2(totalOut - totalIn) });
  }
  const netSaving = totalIn > totalOut + MIN_DISPLAY_EUR ? round2(totalIn - totalOut) : 0;

  const nodes: CashFlowNode[] = [];
  const links: CashFlowLink[] = [];

  sources.forEach((src, i) => {
    nodes.push({ id: `src-${i}`, label: src.label, column: 0, amount: src.amount, tone: src.label === "Puisé sur soldes" ? "neutral" : "income" });
  });

  const midBuckets: { id: string; label: string; amount: number; tone: CashFlowTone; children: { label: string; amount: number; tone: CashFlowTone }[] }[] = [];

  if (taxTotal >= MIN_DISPLAY_EUR) {
    midBuckets.push({ id: "mid-tax", label: "Impôts payés", amount: taxTotal, tone: "tax", children: [{ label: "URSSAF / Impôts", amount: taxTotal, tone: "tax" }] });
  }
  if (proTotal >= MIN_DISPLAY_EUR) {
    const proChildren = groupTopBuckets(proOut, 3, "Autres pro").map((c) => ({ ...c, tone: "pro" as const }));
    midBuckets.push({ id: "mid-pro", label: "Sorties pro", amount: proTotal, tone: "pro", children: proChildren });
  }
  if (persoTotal >= MIN_DISPLAY_EUR) {
    const persoChildren = groupTopBuckets(persoOut, MAX_DETAILS, "Autres perso").map((c) => ({ ...c, tone: "living" as const }));
    midBuckets.push({ id: "mid-living", label: "Sorties perso", amount: persoTotal, tone: "living", children: persoChildren });
  }
  if (netSaving >= MIN_DISPLAY_EUR) {
    midBuckets.push({ id: "mid-saving", label: "Épargne nette", amount: netSaving, tone: "saving", children: [{ label: "Resté sur comptes", amount: netSaving, tone: "saving" }] });
  }

  for (const mid of midBuckets) {
    nodes.push({ id: mid.id, label: mid.label, column: 1, amount: mid.amount, tone: mid.tone });
    sources.forEach((src, i) => {
      const share = round2((mid.amount * src.amount) / total);
      if (share >= 0.01) {
        links.push({ id: `src-${i}->${mid.id}`, source: `src-${i}`, target: mid.id, value: share, tone: mid.tone });
      }
    });
    mid.children.forEach((child, j) => {
      const childId = `${mid.id}-c${j}`;
      nodes.push({ id: childId, label: child.label, column: 2, amount: child.amount, tone: child.tone });
      links.push({ id: `${mid.id}->${childId}`, source: mid.id, target: childId, value: child.amount, tone: child.tone });
    });
  }

  return {
    mode: "bank",
    total,
    subtitle: `Flux réels de tes relevés ${year} (virements internes exclus).`,
    nodes,
    links,
  };
}
