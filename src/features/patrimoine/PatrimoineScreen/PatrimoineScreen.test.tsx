import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { instanceStatusStore } from "../../../instance/status/instanceStatus.store";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { useStatementsStore } from "../../../data/statements";
import { seedPatrimoine } from "../testing/seedPatrimoine";
import { PatrimoineScreen } from "./PatrimoineScreen";

const renderScreen = () => render(<MemoryRouter><PatrimoineScreen /></MemoryRouter>);
const text = (el: HTMLElement) => (el.textContent ?? "").replace(/\s/g, " ");

beforeEach(() => {
  useAppStore.setState(initialState("2026-12-15"));
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T10:00:00"));
});
afterEach(() => vi.useRealTimers());

describe("PatrimoineScreen", () => {
  it("shows the total and the breakdown from a seeded store", () => {
    seedPatrimoine();
    renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Patrimoine net" })).toBeInTheDocument();
    expect(text(screen.getByTestId("patrimoine-total"))).toBe("12 500,00 €");
    const breakdown = screen.getByTestId("patrimoine-breakdown");
    expect(text(within(breakdown).getByTestId("patrimoine-accounts"))).toContain("5 000,00 €");
    expect(text(within(breakdown).getByTestId("patrimoine-assets"))).toContain("7 500,00 €");
    expect(screen.getByRole("navigation", { name: "Sections Patrimoine" })).toBeInTheDocument();
  });

  it("subtracts the debts remaining stored in the budget", () => {
    seedPatrimoine();
    const debt = { id: "d1", creditor: "Ami", amount: 1000, startDate: "2026-01-01", schedule: null, repayments: [{ id: "r1", date: "2026-06-01", amount: 200, transactionId: null }] };
    useAppStore.setState((s) => ({ budget: { ...s.budget, debts: [debt] } }));
    renderScreen();
    expect(text(screen.getByTestId("patrimoine-total"))).toBe("11 700,00 €");
    expect(text(within(screen.getByTestId("patrimoine-breakdown")).getByTestId("patrimoine-debts"))).toContain("800,00 €");
  });

  it("notes the accounts without a balance", () => {
    seedPatrimoine({ withMissingAccount: true });
    renderScreen();
    expect(screen.getByText("1 compte sans solde")).toBeInTheDocument();
    expect(screen.getByText("Solde inconnu")).toBeInTheDocument();
  });

  it("shows the empty curve state without any data", () => {
    seedStatements();
    renderScreen();
    expect(screen.getByTestId("patrimoine-curve")).toHaveTextContent("Importe des relevés pour voir l'évolution.");
  });

  it("shows a loading state while statements load", () => {
    seedStatements();
    useStatementsStore.setState({ status: "loading" });
    renderScreen();
    expect(screen.getByRole("status")).toHaveTextContent("Chargement");
    expect(screen.queryByTestId("patrimoine-total")).not.toBeInTheDocument();
  });

  it("shows an error with a retry when statements fail to load", () => {
    seedStatements();
    const reload = vi.fn().mockResolvedValue(undefined);
    useStatementsStore.setState({ status: "error", error: "boom", reload });
    renderScreen();
    expect(screen.getByRole("alert")).toHaveTextContent("Impossible de charger le patrimoine.");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(reload).toHaveBeenCalled();
  });

  it("says balances are unavailable when offline in instance mode and statements are not loaded", () => {
    seedStatements();
    useStatementsStore.setState({ status: "idle" });
    instanceStatusStore.setState({ mode: "instance", sync: "offline" });
    renderScreen();
    expect(screen.getByRole("status")).toHaveTextContent("Soldes indisponibles hors ligne.");
    expect(screen.queryByTestId("patrimoine-total")).not.toBeInTheDocument();
    instanceStatusStore.setState({ mode: "local", sync: "idle" });
  });

  it("keeps the loading text offline in local mode", () => {
    seedStatements();
    useStatementsStore.setState({ status: "idle" });
    instanceStatusStore.setState({ mode: "local", sync: "offline" });
    renderScreen();
    expect(screen.getByRole("status")).toHaveTextContent("Chargement");
    instanceStatusStore.setState({ sync: "idle" });
  });
});
