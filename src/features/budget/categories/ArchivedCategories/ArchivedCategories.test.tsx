import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArchivedCategories } from "./ArchivedCategories";

describe("ArchivedCategories", () => {
  it("lists archived categories in a collapsed details", () => {
    const c = { id: "x", label: "Vieux", scope: "perso" as const, monthlyTarget: null, archived: true };
    const { container } = render(<ArchivedCategories categories={[c]} onOpen={() => {}} />);
    expect(screen.getByText("Catégories archivées")).toBeInTheDocument();
    expect(container.querySelector("details")).not.toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Modifier Vieux" })).toBeInTheDocument();
  });

  it("renders nothing without archived categories", () => {
    const { container } = render(<ArchivedCategories categories={[]} onOpen={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
