import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeProfile } from "../../../domain/testing/fixtures";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
const paidIds = vi.hoisted(() => ({ value: new Set<string>() }));
const linkedIds = vi.hoisted(() => ({ value: new Set<string>() }));
vi.mock("../../../data/budget", () => ({
  usePaidSubscriptionIds: () => paidIds.value,
  useLinkedPurchaseIds: () => linkedIds.value,
}));

import { ExpensesScreen } from "./ExpensesScreen";

beforeEach(() => {
  paidIds.value = new Set();
  linkedIds.value = new Set();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-06-15T10:00:00Z"));
  useAppStore.setState({
    ...initialState("2026-06-15"),
    onboarded: true,
    profile: makeProfile({ creationDate: "2026-01-01" }),
    expenses: {
      purchases: [
        { id: "p1", date: "2026-06-10", label: "Casque", amount: 100, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
        { id: "p2", date: "2026-05-02", label: "Livre", amount: 20, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" },
      ],
      subscriptions: [{
        id: "s1", label: "Stockage", scope: "pro", categoryId: "logiciels-services", endDate: null,
        prices: [
          { id: "a", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
          { id: "b", from: "2026-07-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
        ],
      }],
    },
  });
});
afterEach(() => vi.useRealTimers());

const renderScreen = () => render(<MemoryRouter><ExpensesScreen /></MemoryRouter>);

describe("ExpensesScreen", () => {
  it("shows the title, the KPIs, the upcoming change and purchases newest month first", () => {
    const { container } = renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Dépenses" })).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-spent-month")).getByText(/110\s€/)).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-subs-next")).getByText(/20\s€/)).toBeInTheDocument();
    expect(screen.getAllByTestId("upcoming-change")).toHaveLength(1);
    const months = [...container.querySelectorAll("section[aria-label]")].map((s) => s.getAttribute("aria-label"));
    expect(months).toEqual(["juin 2026", "mai 2026"]);
  });

  it("filters by scope", async () => {
    renderScreen();
    await userEvent.click(screen.getByRole("radio", { name: "Perso" }));
    expect(screen.getAllByTestId("purchase-row")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Modifier l'achat Livre" })).toBeInTheDocument();
    expect(screen.queryByTestId("upcoming-change")).toBeNull();
    expect(screen.getByText("Aucun changement prévu.")).toBeInTheDocument();
  });

  it("adds a purchase from the sheet", async () => {
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter un achat" }));
    expect(screen.getByRole("dialog", { name: "Nouvel achat" })).toBeInTheDocument();
    expect(screen.getByLabelText("Date d'achat")).toHaveValue("2026-06-15");
    await userEvent.type(screen.getByLabelText("Libellé"), "Clavier");
    await userEvent.type(screen.getByLabelText("Montant"), "50");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(screen.getByRole("button", { name: "Modifier l'achat Clavier" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("links to the category management", () => {
    renderScreen();
    expect(screen.getByRole("link", { name: "Gérer les catégories" })).toHaveAttribute("href", "/budget/categories");
  });

  it("flags a paid subscription and a linked purchase", () => {
    paidIds.value = new Set(["s1"]);
    linkedIds.value = new Set(["p1"]);
    renderScreen();
    expect(within(screen.getByTestId("subscription-row")).getByTestId("subscription-paid")).toHaveTextContent("Payé ce mois-ci");
    const rows = screen.getAllByTestId("purchase-row");
    expect(within(rows[0]).getByTestId("purchase-linked")).toHaveTextContent("Rapproché");
    expect(within(rows[1]).queryByTestId("purchase-linked")).toBeNull();
  });

  it("offers the store categories in the purchase form", async () => {
    const budget = useAppStore.getState().budget;
    useAppStore.setState({ budget: { ...budget, categories: [{ id: "x", label: "Animaux", scope: "perso", monthlyTarget: null, archived: false }] } });
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter un achat" }));
    expect(within(screen.getByLabelText("Catégorie")).getAllByRole("option").map((o) => o.textContent)).toEqual(["Animaux"]);
  });

  it("opens an existing purchase for edit", async () => {
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Modifier l'achat Casque" }));
    expect(screen.getByRole("dialog", { name: "Modifier l'achat" })).toBeInTheDocument();
    expect(screen.getByLabelText("Libellé")).toHaveValue("Casque");
  });
});
