import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CategoryActions } from "./CategoryActions";

const cat = (id: string, label: string, archived = false) => ({ id, label, scope: "perso" as const, monthlyTarget: null, archived });
const unused = { purchases: 0, subscriptions: 0, rules: 0, transactions: 0 };
const props = { category: cat("a", "Courses"), others: [cat("b", "Loisirs")], usage: unused, error: null, onToggleArchive: vi.fn(), onMerge: vi.fn(), onDelete: vi.fn() };

describe("CategoryActions", () => {
  it("asks for confirmation before merging", async () => {
    const onMerge = vi.fn();
    render(<CategoryActions {...props} onMerge={onMerge} />);
    expect(screen.getByRole("button", { name: "Fusionner" })).toBeDisabled();
    await userEvent.selectOptions(screen.getByLabelText("Fusionner dans"), "Loisirs");
    await userEvent.click(screen.getByRole("button", { name: "Fusionner" }));
    expect(onMerge).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la fusion" }));
    expect(onMerge).toHaveBeenCalledWith("b");
  });

  it("deletes only an unused category and after confirmation", async () => {
    const onDelete = vi.fn();
    const { rerender } = render(<CategoryActions {...props} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    rerender(<CategoryActions {...props} usage={{ ...unused, rules: 1 }} />);
    expect(screen.queryByRole("button", { name: /Supprimer|Confirmer la suppression/ })).not.toBeInTheDocument();
  });

  it("archives or reactivates", async () => {
    const onToggleArchive = vi.fn();
    const { rerender } = render(<CategoryActions {...props} onToggleArchive={onToggleArchive} />);
    await userEvent.click(screen.getByRole("button", { name: "Archiver" }));
    expect(onToggleArchive).toHaveBeenCalled();
    rerender(<CategoryActions {...props} category={cat("a", "Courses", true)} />);
    expect(screen.getByRole("button", { name: "Réactiver" })).toBeInTheDocument();
  });
});
