import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AssumptionsList } from "./AssumptionsList";

describe("AssumptionsList", () => {
  it("flags verified and to-confirm assumptions with source links opening in a new tab", () => {
    render(
      <AssumptionsList assumptions={[
        { id: "a", label: "Taux de cotisations", verified: true, sourceUrl: "https://example.org/a" },
        { id: "b", label: "Capital de la société", verified: false, sourceUrl: null },
      ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("vérifié")).toBeInTheDocument();
    expect(screen.getByText("à confirmer")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Source : Taux de cotisations" });
    expect(link).toHaveAttribute("href", "https://example.org/a");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
  it("shows a message when there is nothing to list", () => {
    render(<AssumptionsList assumptions={[]} />);
    expect(screen.getByText("Aucune hypothèse listée.")).toBeInTheDocument();
  });
});
