import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { UnlinkedExpensesInfo } from "./UnlinkedExpensesInfo";

describe("UnlinkedExpensesInfo", () => {
  it("counts the expenses and links to Dépenses", () => {
    render(<MemoryRouter><UnlinkedExpensesInfo count={3} /></MemoryRouter>);
    expect(screen.getByTestId("unlinked-expenses")).toHaveTextContent("3 dépenses perso de ce mois sans transaction");
    expect(screen.getByRole("link", { name: "Voir les dépenses" })).toHaveAttribute("href", "/depenses");
  });

  it("renders nothing without any", () => {
    render(<MemoryRouter><UnlinkedExpensesInfo count={0} /></MemoryRouter>);
    expect(screen.queryByTestId("unlinked-expenses")).not.toBeInTheDocument();
  });
});
