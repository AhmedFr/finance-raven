import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useStatementsStore } from "../../../../data/statements";
import { account, transaction } from "../../../../data/statements/testing/statementsFixtures";
import type { Entry, Source } from "../../../../domain/model.types";
import { useAppStore } from "../../../../store/appStore";
import { initialState } from "../../../../store/defaults";
import { seedStatements } from "../../testing/seedStatements";
import { TransactionsScreen } from "./TransactionsScreen";

const applySuggestion = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const createEntry = vi.hoisted(() => vi.fn().mockResolvedValue({}));
const budgetMocks = vi.hoisted(() => ({
  setTransactionCategory: vi.fn().mockResolvedValue(undefined),
  createRuleFromTransaction: vi.fn().mockResolvedValue({}),
  unlinkExpense: vi.fn().mockResolvedValue(undefined),
  createPurchaseFromTransaction: vi.fn().mockResolvedValue({}),
}));
vi.mock("../../../../data/budget", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../data/budget")>()),
  ...budgetMocks,
}));
vi.mock("../../data", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../data")>()),
  applySuggestion,
  createEntryFromTransaction: createEntry,
}));

const nord: Source = { id: "s1", name: "Client Nord", currency: "EUR", zone: "FR" };
const prevu: Entry = { id: "e1", date: "2026-11-05", sourceId: "s1", label: "Mission novembre", amount: 3000, currency: "EUR", eurReceived: null, status: "prevu", zone: "FR" };
const accounts = [account(), account({ id: "a2", label: "LCL perso", bank: "LCL", scope: "perso" })];
const receipt = transaction({ id: "t-in", date: "2026-11-06", amount: 3000, rawLabel: "Received from Client Nord", counterparty: "Client Nord" });
const out = transaction({ id: "t-out", date: "2026-11-12", amount: -1500, rawLabel: "Sent money", counterparty: null });
const inn = transaction({ id: "t-lcl", accountId: "a2", date: "2026-11-13", amount: 1500, rawLabel: "VIR SEPA RECU" });

const renderScreen = () => render(<MemoryRouter><TransactionsScreen /></MemoryRouter>);

beforeEach(() => {
  applySuggestion.mockClear();
  createEntry.mockClear();
  Object.values(budgetMocks).forEach((m) => m.mockClear());
  useAppStore.setState({ ...initialState("2026-11-20"), onboarded: true, sources: [nord], entries: [prevu] });
  seedStatements({ accounts, transactions: [receipt, out, inn] });
});

describe("TransactionsScreen", () => {
  it("counts and lists transactions, newest first", () => {
    renderScreen();
    expect(screen.getByTestId("transactions-count")).toHaveTextContent("3 transactions");
    const rows = screen.getAllByTestId("transaction-row");
    expect(rows[0].textContent).toContain("VIR SEPA RECU");
    expect(rows[1].textContent).toContain("Sent money");
    expect(rows[2].textContent).toContain("Client Nord");
  });

  it("filters by account, usage, month and the two checkboxes", async () => {
    renderScreen();
    await userEvent.selectOptions(screen.getByLabelText("Compte"), "a2");
    expect(screen.getByTestId("transactions-count")).toHaveTextContent("1 transactions");
    await userEvent.selectOptions(screen.getByLabelText("Compte"), "");
    await userEvent.selectOptions(screen.getByLabelText("Usage"), "Pro");
    expect(screen.getByTestId("transactions-count")).toHaveTextContent("2 transactions");
    await userEvent.click(screen.getByLabelText("À rapprocher"));
    expect(screen.getByTestId("transactions-count")).toHaveTextContent("1 transactions");
    await userEvent.click(screen.getByLabelText("À rapprocher"));
    await userEvent.type(screen.getByLabelText("Mois"), "2026-12");
    expect(screen.getByTestId("transactions-count")).toHaveTextContent("0 transactions");
  });

  it("proposes a receipt reconciliation and confirms it with a toast", async () => {
    renderScreen();
    const card = await screen.findByTestId("suggestion");
    expect(card.textContent).toContain("Mission novembre");
    expect(screen.getByRole("region", { name: "Rapprochements proposés" })).toBeInTheDocument();
    await userEvent.click(within(card).getByRole("button", { name: "Confirmer" }));
    await waitFor(() => expect(applySuggestion).toHaveBeenCalledWith(expect.objectContaining({ kind: "receipt", transactionId: "t-in", entryId: "e1" })));
    expect(await screen.findByRole("status")).toHaveTextContent("Rapprochement enregistré");
  });

  it("shows the badges of linked transactions", () => {
    seedStatements({
      accounts,
      transactions: [{ ...out, transferPairId: "p" }, { ...inn, transferPairId: "p" }, { ...receipt, entryId: "e1" }, transaction({ id: "t-tax", amount: -100, taxPaymentRef: "cfe:2026" })],
    });
    renderScreen();
    expect(screen.getAllByTestId("transfer-badge")).toHaveLength(2);
    expect(screen.getByText("Encaissement rapproché")).toBeInTheDocument();
    expect(screen.getByText("CFE 2026")).toBeInTheDocument();
    expect(screen.queryByTestId("suggestion")).not.toBeInTheDocument();
  });

  it("unpairs a transfer from the sheet", async () => {
    seedStatements({ accounts, transactions: [{ ...out, transferPairId: "p" }, { ...inn, transferPairId: "p" }] });
    renderScreen();
    await userEvent.click(screen.getAllByTestId("transaction-row")[0]);
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Dissocier le virement" }));
    expect(useStatementsStore.getState().unpairTransfer).toHaveBeenCalledWith("p");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("pairs a transfer manually with a candidate", async () => {
    useAppStore.setState({ entries: [] });
    seedStatements({ accounts, transactions: [out, inn] });
    renderScreen();
    await userEvent.click(screen.getByText("Sent money"));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Associer" }));
    expect(useStatementsStore.getState().pairTransfer).toHaveBeenCalledWith("t-out", "t-lcl");
  });

  it("creates an entry from an unmatched inflow", async () => {
    useAppStore.setState({ entries: [] });
    seedStatements({ accounts, transactions: [receipt] });
    renderScreen();
    await userEvent.click(screen.getByTestId("transaction-row"));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Source")).toHaveValue("s1");
    await userEvent.clear(within(dialog).getByLabelText("Libellé"));
    await userEvent.type(within(dialog).getByLabelText("Libellé"), "Facture 12");
    await userEvent.click(within(dialog).getByRole("button", { name: "Créer l'encaissement" }));
    expect(createEntry).toHaveBeenCalledWith("t-in", expect.objectContaining({ sourceId: "s1", label: "Facture 12", amount: 3000, status: "recu" }));
  });

  it("renders at most 200 rows and reveals more on demand", async () => {
    useAppStore.setState({ entries: [] });
    const many = Array.from({ length: 230 }, (_, i) => transaction({ id: `t${i}`, accountId: "a2", date: "2026-10-01", amount: -1, rawLabel: `Ligne ${i}` }));
    seedStatements({ accounts, transactions: many });
    renderScreen();
    expect(screen.getByTestId("transactions-count")).toHaveTextContent("230 transactions");
    expect(screen.getAllByTestId("transaction-row")).toHaveLength(200);
    await userEvent.click(screen.getByRole("button", { name: "Afficher plus" }));
    expect(screen.getAllByTestId("transaction-row")).toHaveLength(230);
    expect(screen.queryByRole("button", { name: "Afficher plus" })).not.toBeInTheDocument();
  });

  it("links to the budget", () => {
    renderScreen();
    expect(screen.getByRole("link", { name: "Voir le budget" })).toHaveAttribute("href", "/budget");
  });

  it("shows the category badge of a categorised transaction", () => {
    seedStatements({ accounts, transactions: [{ ...out, categoryId: "courses" }, inn] });
    renderScreen();
    expect(screen.getAllByTestId("category-badge")).toHaveLength(1);
    expect(screen.getByTestId("category-badge")).toHaveTextContent("Courses");
  });

  it("sets a manual category from the sheet and keeps it open", async () => {
    renderScreen();
    await userEvent.click(screen.getByText("Sent money"));
    const dialog = screen.getByRole("dialog");
    await userEvent.selectOptions(within(dialog).getByRole("combobox", { name: "Catégorie" }), "courses");
    expect(budgetMocks.setTransactionCategory).toHaveBeenCalledWith("t-out", "courses");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("creates a rule from the sheet", async () => {
    seedStatements({ accounts, transactions: [{ ...out, rawLabel: "Supermarché Casino", categoryId: "courses" }] });
    renderScreen();
    await userEvent.click(screen.getByText("Supermarché Casino"));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("textbox", { name: "Le libellé contient" })).toHaveValue("SUPERMARCHE CASINO");
    await userEvent.click(within(dialog).getByRole("button", { name: "Toujours classer ici" }));
    expect(budgetMocks.createRuleFromTransaction).toHaveBeenCalledWith("t-out", expect.objectContaining({ match: "SUPERMARCHE CASINO", categoryId: "courses" }));
  });

  it("creates a purchase from an outflow and hides the Dépenses section for an inflow", async () => {
    renderScreen();
    await userEvent.click(screen.getByText("Sent money"));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Créer un achat" }));
    expect(budgetMocks.createPurchaseFromTransaction).toHaveBeenCalledWith("t-out", null);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await userEvent.click(screen.getByText("VIR SEPA RECU"));
    expect(within(screen.getByRole("dialog")).queryByRole("region", { name: "Dépenses" })).toBeNull();
  });

  it("hides the Dépenses actions for a transfer, entry or tax outflow", async () => {
    seedStatements({ accounts, transactions: [{ ...out, transferPairId: "pair-1" }] });
    renderScreen();
    await userEvent.click(screen.getByText("Sent money"));
    expect(within(screen.getByRole("dialog")).queryByRole("region", { name: "Dépenses" })).toBeNull();
  });

  it("shows a deleted expense label with Dissocier when the target is gone", async () => {
    seedStatements({ accounts, transactions: [{ ...out, expenseRef: "purchase:gone" }] });
    renderScreen();
    await userEvent.click(screen.getByText("Sent money"));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Rapprochée d'une dépense supprimée")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Dissocier" })).toBeInTheDocument();
  });

  it("unlinks a linked expense", async () => {
    useAppStore.setState({
      expenses: { subscriptions: [], purchases: [{ id: "p1", date: "2026-11-12", label: "Casque", amount: 15, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" }] },
    });
    seedStatements({ accounts, transactions: [{ ...out, expenseRef: "purchase:p1" }] });
    renderScreen();
    await userEvent.click(screen.getByText("Sent money"));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Rapprochée de Casque")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Dissocier" }));
    expect(budgetMocks.unlinkExpense).toHaveBeenCalledWith("t-out");
  });
});
