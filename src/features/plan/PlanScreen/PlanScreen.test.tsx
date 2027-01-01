import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { PlanScreen } from "./PlanScreen";

const renderScreen = () => render(<MemoryRouter><PlanScreen /></MemoryRouter>);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T10:00:00"));
  useAppStore.setState(initialState("2026-12-15"));
  seedStatements();
});
afterEach(() => vi.useRealTimers());

describe("PlanScreen", () => {
  it("says what to do when the year has no receipt", () => {
    renderScreen();
    expect(screen.getByTestId("plan-empty")).toHaveTextContent("Aucun encaissement en 2026");
    expect(screen.getByRole("link", { name: "Ajouter un encaissement" })).toHaveAttribute("href", "/encaissements");
    expect(screen.getByRole("link", { name: "Projeter mes revenus" })).toHaveAttribute("href", "/bascule/calendrier");
    expect(screen.queryByTestId("plan-month-1")).not.toBeInTheDocument();
  });

  it("says the reserve is indicative from the micro exit on, and drops the rule warning", async () => {
    const entry = (year: number, status: "recu" | "prevu") => ({
      id: `e${year}`, date: `${year}-03-10`, sourceId: "s", label: "Mission", amount: 120_000, currency: "EUR" as const,
      eurReceived: null, status, zone: "FR" as const,
    });
    useAppStore.setState((s) => ({
      profile: { ...s.profile, creationDate: "2024-01-01" },
      entries: [entry(2025, "recu"), entry(2026, "recu"), entry(2027, "prevu")],
    }));
    useAppStore.getState().setupCaisses("2026-12-01");
    const { caisses } = useAppStore.getState();
    useAppStore.setState({
      caisses: { ...caisses, rule: { steps: [{ kind: "percent_of_gross", envelopeId: caisses.envelopes[0].id, percent: 5 }] } },
    });
    renderScreen();
    expect(screen.getByTestId("plan-reserve-warning")).toBeInTheDocument();
    expect(screen.queryByTestId("micro-exit-notice")).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Année" }), "2027");
    expect(screen.getByTestId("micro-exit-notice")).toHaveTextContent("À partir du 1er janvier 2027 tu ne seras plus en micro");
    expect(screen.getByRole("link", { name: "Comparer les statuts" })).toHaveAttribute("href", "/bascule/simulateur");
    expect(screen.queryByTestId("plan-reserve-warning")).not.toBeInTheDocument();
  });

  it("shows the twelve months of the chosen year with demo data", async () => {
    useAppStore.getState().loadDemo("2026-12-15");
    renderScreen();
    expect(screen.getByRole("combobox", { name: "Année" })).toHaveValue("2026");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Année" }), "2027");
    expect(screen.getByRole("heading", { level: 2, name: "Mois par mois en 2027" })).toBeInTheDocument();
    expect(screen.getAllByTestId(/^plan-month-/)).toHaveLength(12);
  });
});
