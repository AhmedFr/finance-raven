import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { DASHBOARD_DEADLINE_COUNT } from "../../../domain/dashboard";
import { deadline } from "../testing";
import { DeadlinesTile } from "./DeadlinesTile";

const renderTile = (deadlines: ReturnType<typeof deadline>[]) =>
  render(<MemoryRouter><DeadlinesTile deadlines={deadlines} /></MemoryRouter>);

describe("DeadlinesTile", () => {
  it("lists the deadlines with date, title, amount and link", () => {
    renderTile([deadline()]);
    const item = screen.getByTestId("deadline-item");
    expect(item).toHaveTextContent("31 déc. 2026");
    expect(item).toHaveTextContent("URSSAF 4e trimestre");
    expect((item.textContent ?? "").replace(/\s/g, " ")).toContain("1 250,50 €");
    expect(item).toHaveAttribute("href", "/impots");
    expect(screen.getByRole("link", { name: "Toutes les échéances" })).toHaveAttribute("href", "/echeances");
  });

  it("flags an overdue deadline", () => {
    renderTile([deadline({ overdue: true, date: "2026-11-30" })]);
    expect(screen.getByText("En retard")).toBeInTheDocument();
  });

  it("caps the list", () => {
    renderTile(Array.from({ length: 7 }, (_, i) => deadline({ id: `d${i}`, kind: "bascule", amount: null })));
    expect(screen.getAllByTestId("deadline-item")).toHaveLength(DASHBOARD_DEADLINE_COUNT);
    expect(screen.getAllByTestId("deadline-item")[0]).toHaveAttribute("href", "/bascule/calendrier");
  });

  it("shows the empty state", () => {
    renderTile([]);
    expect(screen.getByText("Aucune échéance dans les 60 prochains jours.")).toBeInTheDocument();
    expect(screen.queryByTestId("deadline-item")).not.toBeInTheDocument();
  });
});
