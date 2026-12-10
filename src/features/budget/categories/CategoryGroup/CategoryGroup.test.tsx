import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryGroup } from "./CategoryGroup";

const cat = (id: string, label: string) => ({ id, label, scope: "perso" as const, monthlyTarget: null, archived: false });

describe("CategoryGroup", () => {
  it("renders a labelled section with its rows", () => {
    render(<CategoryGroup title="Perso" categories={[cat("a", "Courses"), cat("b", "Loisirs")]} onOpen={() => {}} />);
    expect(screen.getByRole("region", { name: "Perso" })).toBeInTheDocument();
    expect(screen.getAllByTestId("category-row")).toHaveLength(2);
  });

  it("shows an empty hint", () => {
    render(<CategoryGroup title="Pro" categories={[]} onOpen={() => {}} />);
    expect(screen.getByText("Aucune catégorie.")).toBeInTheDocument();
  });
});
