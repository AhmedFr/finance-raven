import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { useAppStore } from "../../../../store/appStore";
import { CATEGORIES, makeAutoShare, makeBudgetMonth, makeLine } from "../budgetMonth.fixtures";

const tx = makeTransaction({ id: "t1", rawLabel: "BOULANGERIE PAUL", counterparty: "Boulangerie Paul", amount: -4.8, date: "2026-12-03" });
const spotify = makeTransaction({ id: "t2", rawLabel: "SPOTIFY", counterparty: "Spotify", amount: -11.99, date: "2026-12-04" });
const suggestion = { id: "subscription:t2:s1", kind: "subscription" as const, transactionId: "t2", targetId: "s1", targetLabel: "Spotify", month: "2026-12", score: 2 };
const otherMonth = { ...suggestion, id: "subscription:t2:s2", targetId: "s2", targetLabel: "Autre", month: "2026-11" };

const state = vi.hoisted(() => ({ view: null as unknown, suggestions: [] as unknown[] }));
const actions = vi.hoisted(() => ({
  setTransactionCategory: vi.fn(async () => {}),
  createRuleFromTransaction: vi.fn(async () => ({ id: "r1" })),
  applyRulesToPast: vi.fn(async () => 0),
  confirmExpenseLink: vi.fn(async () => {}),
}));

vi.mock("../../../../data/budget", () => ({
  ...actions,
  useBudgetView: () => state.view,
  useExpenseLinkSuggestions: () => state.suggestions,
  useRulesPreview: () => ({ patches: [], byCategory: {} }),
}));
vi.mock("../../../donnees/data", () => ({ useStatementsData: () => ({ accounts: [{ id: "acc1", label: "Revolut" }], transactions: [tx, spotify] }) }));

import { BudgetMonthScreen } from "./BudgetMonthScreen";

function Probe() {
  return <span data-testid="search">{useLocation().search}</span>;
}

function renderAt(url: string) {
  return render(<MemoryRouter initialEntries={[url]}><BudgetMonthScreen /><Probe /></MemoryRouter>);
}

function readyView(patch: Record<string, unknown> = {}) {
  return {
    status: "ready", hasAccounts: true, unlinked: [], autoShare: makeAutoShare(),
    budget: makeBudgetMonth({ total: 60.8, totalTarget: 300, lines: [makeLine()], uncategorized: [{ transaction: tx, eur: -4.8 }] }),
    ...patch,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  state.view = readyView();
  state.suggestions = [suggestion, otherMonth];
  useAppStore.setState((s) => ({ budget: { ...s.budget, categories: CATEGORIES } }));
});

describe("BudgetMonthScreen", () => {
  it("shows the month from the URL, summary, share and lines", () => {
    renderAt("/?mois=2026-12");
    expect(screen.getByRole("heading", { name: "Budget du mois" })).toBeInTheDocument();
    expect(screen.getByTestId("budget-month-label")).toHaveTextContent("décembre 2026");
    expect(screen.getByTestId("budget-total")).toBeInTheDocument();
    expect(screen.getByTestId("auto-share")).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Courses" })).toBeInTheDocument();
  });

  it("moves the month through the URL", async () => {
    renderAt("/?mois=2026-12");
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    expect(screen.getByTestId("search")).toHaveTextContent("?mois=2026-11");
    expect(screen.getByTestId("budget-month-label")).toHaveTextContent("novembre 2026");
    await userEvent.click(screen.getByRole("button", { name: "Mois suivant" }));
    await userEvent.click(screen.getByRole("button", { name: "Mois suivant" }));
    expect(screen.getByTestId("search")).toHaveTextContent("?mois=2027-01");
  });

  it("classifies the current queue item and toasts", async () => {
    renderAt("/?mois=2026-12");
    await userEvent.click(screen.getByRole("button", { name: "Courses" }));
    expect(actions.setTransactionCategory).toHaveBeenCalledWith("t1", "courses");
    expect(await screen.findByRole("status")).toHaveTextContent("Transaction classée");
  });

  it("creates a rule with the checkbox", async () => {
    renderAt("/?mois=2026-12");
    await userEvent.click(screen.getByRole("checkbox", { name: "Toujours classer ainsi" }));
    expect(screen.getByRole("textbox", { name: "Le libellé contient" })).toHaveValue("BOULANGERIE PAUL");
    await userEvent.click(screen.getByRole("button", { name: "Courses" }));
    expect(actions.createRuleFromTransaction).toHaveBeenCalledWith("t1", expect.objectContaining({ match: "BOULANGERIE PAUL", categoryId: "courses" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Règle créée");
  });

  it("lists only the suggestions of the month and confirms", async () => {
    renderAt("/?mois=2026-12");
    expect(screen.getAllByTestId("expense-link-suggestion")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer le rapprochement avec Spotify" }));
    expect(actions.confirmExpenseLink).toHaveBeenCalledWith(suggestion);
    expect(await screen.findByRole("status")).toHaveTextContent("Rapprochement enregistré");
  });

  it("shows the unlinked expenses information", () => {
    state.view = readyView({ unlinked: [{ kind: "purchase", targetId: "p", label: "x", scope: "perso", eur: 5 }] });
    renderAt("/?mois=2026-12");
    expect(screen.getByTestId("unlinked-expenses")).toHaveTextContent("1 dépense perso de ce mois sans transaction");
  });

  it("shows the empty state without any account", () => {
    state.view = readyView({ hasAccounts: false });
    renderAt("/?mois=2026-12");
    expect(screen.getByText("Importe un relevé pour suivre ton budget.")).toBeInTheDocument();
    expect(screen.queryByTestId("budget-total")).not.toBeInTheDocument();
  });

  it("surfaces a load error", () => {
    state.view = readyView({ status: "error" });
    renderAt("/?mois=2026-12");
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
