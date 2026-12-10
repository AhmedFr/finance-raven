import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso, yearOf } from "../../../domain/dates/dates";
import { envelope, seedCaisses } from "../../caisses/testing/caissesFixtures";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { HomeScreen } from "./HomeScreen";

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  useAppStore.getState().loadDemo(todayIso());
});

describe("HomeScreen", () => {
  it("renders the hero, KPIs, chart and checks without NaN", () => {
    const { container } = render(<MemoryRouter><HomeScreen /></MemoryRouter>);
    const y = yearOf(todayIso());
    expect(screen.getByText("À garder sur ton compte")).toBeInTheDocument();
    expect(screen.getByText(`Encaissé ${y}`)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: new RegExp(`Encaissements ${y}`) })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "À vérifier" })).toBeInTheDocument();
    expect(screen.getByTestId("keep-total")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Budget" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir le budget" })).toHaveAttribute("href", "/budget");
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("shows the dashboard tiles and links them to their pages", () => {
    render(<MemoryRouter><HomeScreen /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "finance-raven" })).toBeInTheDocument();
    expect(screen.getByText("Tableau de bord")).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-networth")).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-available")).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-deadlines")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir le patrimoine" })).toHaveAttribute("href", "/patrimoine");
    expect(screen.getByRole("link", { name: "Toutes les échéances" })).toHaveAttribute("href", "/echeances");
  });

  it("switches year", async () => {
    render(<MemoryRouter><HomeScreen /></MemoryRouter>);
    const prev = yearOf(todayIso()) - 1;
    await userEvent.click(screen.getByRole("button", { name: String(prev) }));
    expect(screen.getByText(`Encaissé ${prev}`)).toBeInTheDocument();
  });

  it("invites to create the caisses while they are not set up", () => {
    render(<MemoryRouter><HomeScreen /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Créer mes caisses" })).toHaveAttribute("href", "/caisses");
    expect(screen.queryByText("Réserve fiscale trop basse")).not.toBeInTheDocument();
  });

  it("summarises the caisses and checks the reserve against what is due", () => {
    seedCaisses({ envelopes: [envelope({ id: "r", label: "Réserve fiscale", kind: "reserve_fiscale" })] });
    render(<MemoryRouter><HomeScreen /></MemoryRouter>);
    for (const link of screen.getAllByRole("link", { name: "Voir les caisses" })) expect(link).toHaveAttribute("href", "/caisses");
    expect(screen.getByText("Réserve fiscale trop basse")).toBeInTheDocument();
  });
});
