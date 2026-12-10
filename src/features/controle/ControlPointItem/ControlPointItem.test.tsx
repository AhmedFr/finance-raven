import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { ControlPoint, ControlStatus } from "../../../domain/control/control.types";
import { ControlPointItem } from "./ControlPointItem";

const point = (status: ControlStatus): ControlPoint => ({
  id: "reconciled", status, title: "Rapprochement", detail: "3 encaissements sans ligne bancaire.", fixPath: "/donnees/transactions", fixLabel: "Rapprocher",
});

const BADGES: [ControlStatus, string][] = [["ok", "OK"], ["warn", "À vérifier"], ["todo", "À faire"], ["na", "Non applicable"]];

describe("ControlPointItem", () => {
  it.each(BADGES)("shows the badge for %s", (status, label) => {
    render(<MemoryRouter><ul><ControlPointItem point={point(status)} /></ul></MemoryRouter>);
    expect(screen.getByTestId("control-point-reconciled")).toHaveTextContent(label);
  });

  it("links to the fix path with the fix label", () => {
    render(<MemoryRouter><ul><ControlPointItem point={point("warn")} /></ul></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Rapprocher" })).toHaveAttribute("href", "/donnees/transactions");
    expect(screen.getByText("3 encaissements sans ligne bancaire.")).toBeInTheDocument();
  });
});
