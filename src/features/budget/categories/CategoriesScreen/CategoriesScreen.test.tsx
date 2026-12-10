import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyRulesToPast, useRulesPreview } from "../../../../data/budget";
import { defaultBudget } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { seedStatements } from "../../../donnees/testing/seedStatements";
import { CategoriesScreen } from "./CategoriesScreen";

vi.mock("../../../../data/budget", () => ({
  useCategoryUsage: () => ({ purchases: 0, subscriptions: 0, rules: 0, transactions: 0 }),
  mergeCategories: vi.fn(),
  removeCategoryIfUnused: vi.fn(),
  useRulesPreview: vi.fn(),
  applyRulesToPast: vi.fn(),
}));

const renderScreen = () => render(<MemoryRouter><CategoriesScreen /></MemoryRouter>);

beforeEach(() => {
  seedStatements();
  vi.mocked(useRulesPreview).mockReturnValue({ patches: [], byCategory: {} });
  const budget = defaultBudget();
  budget.categories = budget.categories.map((c) => (c.id === "courses" ? { ...c, monthlyTarget: 300 } : c.id === "loisirs" ? { ...c, archived: true } : c));
  useAppStore.setState({ budget, setTotalTarget: vi.fn(), updateCategory: vi.fn(), addCategory: vi.fn() });
});

describe("CategoriesScreen", () => {
  it("renders the header, the groups and the archived details", () => {
    renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Catégories et règles" })).toBeInTheDocument();
    const perso = screen.getByRole("region", { name: "Perso" });
    const pro = screen.getByRole("region", { name: "Pro" });
    expect(within(perso).getByRole("button", { name: "Modifier Courses" }).closest("[data-testid=category-row]")?.textContent).toMatch(/Objectif 300,00\s€/);
    expect(within(pro).getByRole("button", { name: "Modifier Matériel" })).toBeInTheDocument();
    expect(within(perso).queryByRole("button", { name: "Modifier Loisirs" })).not.toBeInTheDocument();
    expect(screen.getByText("Catégories archivées")).toBeInTheDocument();
  });

  it("sets the total target on Enter", async () => {
    renderScreen();
    await userEvent.type(screen.getByLabelText("Objectif total du mois (€)"), "1800{Enter}");
    expect(useAppStore.getState().setTotalTarget).toHaveBeenCalledWith(1800);
  });

  it("edits the target of a category from the drawer", async () => {
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Modifier Courses" }));
    const dialog = screen.getByRole("dialog", { name: "Catégorie" });
    const target = within(dialog).getByLabelText("Objectif mensuel (€)");
    await userEvent.clear(target);
    await userEvent.type(target, "350");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().updateCategory).toHaveBeenCalledWith("courses", { label: "Courses", scope: "perso", monthlyTarget: 350 });
  });

  it("adds a category and announces the applied rules", async () => {
    vi.mocked(useRulesPreview).mockReturnValue({ patches: [{ id: "t" }], byCategory: {} } as never);
    vi.mocked(applyRulesToPast).mockResolvedValue(1);
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une catégorie" }));
    expect(screen.getByRole("dialog", { name: "Nouvelle catégorie" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    await userEvent.click(screen.getByRole("button", { name: "Appliquer les règles" }));
    expect(await screen.findByRole("status")).toHaveTextContent("1 transaction classée");
  });
});
