import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CategorySection } from "./CategorySection";
import type { CategorySectionProps } from "./CategorySection.types";

const categories = [
  { id: "courses", label: "Courses", scope: "perso" as const, monthlyTarget: null, archived: false },
  { id: "loisirs", label: "Loisirs", scope: "perso" as const, monthlyTarget: null, archived: false },
];
const base: CategorySectionProps = { categories, categoryId: null, ruled: false, suggestedMatch: "SUPERMARCHE CASINO", onChange: vi.fn(), onCreateRule: vi.fn() };

describe("CategorySection", () => {
  it("offers a none option and the categories", () => {
    render(<CategorySection {...base} />);
    expect(screen.getByRole("region", { name: "Catégorie" })).toBeInTheDocument();
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Non classée", "Courses", "Loisirs"]);
  });
  it("sets a manual category", async () => {
    const onChange = vi.fn();
    render(<CategorySection {...base} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Catégorie" }), "courses");
    expect(onChange).toHaveBeenCalledWith("courses");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Catégorie" }), "");
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
  it("notes a rule classification", () => {
    render(<CategorySection {...base} categoryId="courses" ruled />);
    expect(screen.getByText("Classée par une règle")).toBeInTheDocument();
  });
  it("disables the rule button without a category", () => {
    render(<CategorySection {...base} />);
    expect(screen.getByRole("button", { name: "Toujours classer ici" })).toBeDisabled();
  });
  it("creates a rule with the edited match", async () => {
    const onCreateRule = vi.fn();
    render(<CategorySection {...base} categoryId="courses" onCreateRule={onCreateRule} />);
    const input = screen.getByRole("textbox", { name: "Le libellé contient" });
    expect(input).toHaveValue("SUPERMARCHE CASINO");
    await userEvent.clear(input);
    await userEvent.type(input, "CASINO");
    await userEvent.click(screen.getByRole("button", { name: "Toujours classer ici" }));
    expect(onCreateRule).toHaveBeenCalledWith("CASINO");
  });
});
