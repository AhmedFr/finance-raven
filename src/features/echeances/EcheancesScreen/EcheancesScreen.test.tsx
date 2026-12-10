import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Deadline } from "../../../domain/dashboard";
import { deadline } from "../../home/testing";
import { EcheancesScreen } from "./EcheancesScreen";

let current: Deadline[] = [];
vi.mock("../useDeadlines", () => ({ useDeadlines: () => ({ today: "2026-12-10", deadlines: current }) }));

const renderScreen = () => render(<MemoryRouter><EcheancesScreen /></MemoryRouter>);

beforeEach(() => { current = []; });

describe("EcheancesScreen", () => {
  it("shows the empty state", () => {
    renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Échéances" })).toBeInTheDocument();
    expect(screen.getByText("Aucune échéance prévue.")).toBeInTheDocument();
  });

  it("groups by month, overdue first, and links each item", () => {
    current = [
      deadline({ id: "a", date: "2026-11-30", overdue: true }),
      deadline({ id: "b", kind: "ir", date: "2027-09-01", title: "Impôt sur le revenu 2026", amount: null }),
      deadline({ id: "c", kind: "subscription", date: "2027-09-15", title: "Salle : nouveau tarif" }),
    ];
    renderScreen();
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(["En retard", "septembre 2027"]);
    const items = screen.getAllByTestId("deadline-item");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveAttribute("href", "/impots");
    expect(items[2]).toHaveAttribute("href", "/depenses");
    expect(screen.getByText("En retard", { selector: "span" })).toBeInTheDocument();
  });
});
