import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useStatementsData } from "../../../../data/statements";
import { mergeCategories, removeCategoryIfUnused, useCategoryUsage } from "../../../../data/budget";
import { defaultBudget } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { CategorySheet } from "./CategorySheet";

vi.mock("../../../../data/budget", () => ({
  useCategoryUsage: vi.fn(),
  mergeCategories: vi.fn(),
  removeCategoryIfUnused: vi.fn(),
}));

vi.mock("../../../../data/statements", () => ({ useStatementsData: vi.fn() }));

const unused = { purchases: 0, subscriptions: 0, rules: 0, transactions: 0 };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(useCategoryUsage).mockReturnValue(unused);
  vi.mocked(useStatementsData).mockReturnValue({ status: "ready" } as ReturnType<typeof useStatementsData>);
  useAppStore.setState({ budget: defaultBudget(), addCategory: vi.fn(), updateCategory: vi.fn(), setCategoryArchived: vi.fn() });
});

describe("CategorySheet", () => {
  it("hides Supprimer until the statements are loaded", () => {
    vi.mocked(useStatementsData).mockReturnValue({ status: "loading" } as ReturnType<typeof useStatementsData>);
    render(<CategorySheet state={{ mode: "edit", id: "courses" }} onClose={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Supprimer" })).not.toBeInTheDocument();
  });

  it("creates a category", async () => {
    const onClose = vi.fn();
    render(<CategorySheet state={{ mode: "new" }} onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: "Nouvelle catégorie" });
    await userEvent.type(within(dialog).getByLabelText("Nom"), "Sport");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().addCategory).toHaveBeenCalledWith({ label: "Sport", scope: "perso", monthlyTarget: null });
    expect(onClose).toHaveBeenCalled();
    expect(within(dialog).queryByRole("button", { name: "Archiver" })).not.toBeInTheDocument();
  });

  it("edits, archives, merges and deletes an existing category", async () => {
    vi.mocked(mergeCategories).mockResolvedValue(true);
    vi.mocked(removeCategoryIfUnused).mockReturnValueOnce(false).mockReturnValueOnce(true);
    const onClose = vi.fn();
    render(<CategorySheet state={{ mode: "edit", id: "courses" }} onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: "Catégorie" });
    expect(within(dialog).getByLabelText("Nom")).toHaveValue("Courses");
    await userEvent.click(within(dialog).getByRole("button", { name: "Archiver" }));
    expect(useAppStore.getState().setCategoryArchived).toHaveBeenCalledWith("courses", true);

    await userEvent.selectOptions(within(dialog).getByLabelText("Fusionner dans"), "Restaurants");
    await userEvent.click(within(dialog).getByRole("button", { name: "Fusionner" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmer la fusion" }));
    expect(mergeCategories).toHaveBeenCalledWith("courses", "restaurants");

    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmer la suppression" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("utilisée");
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmer la suppression" }));
    expect(removeCategoryIfUnused).toHaveBeenCalledTimes(2);
  });

  it("hides delete for a category in use", () => {
    vi.mocked(useCategoryUsage).mockReturnValue({ ...unused, transactions: 3 });
    render(<CategorySheet state={{ mode: "edit", id: "courses" }} onClose={() => {}} />);
    expect(screen.queryByRole("button", { name: "Supprimer" })).not.toBeInTheDocument();
  });
});
