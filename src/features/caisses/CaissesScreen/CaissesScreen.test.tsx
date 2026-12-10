import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { account, balance } from "../../../data/statements/testing/statementsFixtures";
import { todayIso } from "../../../domain/dates/dates";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { useProposalStore } from "../proposal";
import { allocation, envelope, seedCaisses } from "../testing/caissesFixtures";
import { CaissesScreen } from "./CaissesScreen";

const renderScreen = () =>
  render(
    <MemoryRouter initialEntries={["/caisses"]}>
      <Routes>
        <Route path="/caisses" element={<CaissesScreen />} />
        <Route path="/caisses/regle" element={<p>Écran de la règle</p>} />
      </Routes>
    </MemoryRouter>,
  );

const envelopes = [
  envelope({ id: "r", label: "Réserve fiscale", kind: "reserve_fiscale", priority: 0 }),
  envelope({ id: "p", label: "Précaution", goal: 1000, priority: 1 }),
];

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  useProposalStore.setState({ request: null });
  seedStatements({ accounts: [account()], balances: [balance({ amount: 5000, date: "2026-11-30" })] });
});

describe("CaissesScreen", () => {
  it("offers to create the caisses and goes to the rule once created", async () => {
    seedCaisses(null);
    renderScreen();
    expect(screen.getByText("Une caisse est une affectation, pas un compte")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Créer tes caisses" })).toBeInTheDocument();
    expect(screen.queryByTestId("unallocated")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Créer mes caisses" }));
    expect(useAppStore.getState().caisses.setupAt).not.toBeNull();
    expect(await screen.findByText("Écran de la règle")).toBeInTheDocument();
  });

  it("shows the unallocated card, the envelopes and their amounts", () => {
    seedCaisses({ envelopes, allocations: [allocation({ id: "1", envelopeId: "r", amount: 1750 }), allocation({ id: "2", envelopeId: "p", amount: 500 })] });
    renderScreen();
    const card = screen.getByTestId("unallocated");
    expect(within(card).getByTestId("unallocated-amount").textContent).toMatch(/2\s750,00\s€/);
    expect(within(card).getByTestId("accounts-total").textContent).toMatch(/5\s000,00\s€/);
    const amounts = screen.getAllByTestId("envelope-amount").map((n) => n.textContent);
    expect(amounts[0]).toMatch(/1\s750,00\s€/);
    expect(amounts[1]).toMatch(/500,00\s€/);
    expect(screen.getAllByTestId("envelope-row")[0]).toHaveTextContent("Réserve fiscale");
    expect(screen.getByRole("link", { name: "Règle de répartition" })).toHaveAttribute("href", "/caisses/regle");
  });

  it("shows a negative unallocated amount with its hint", () => {
    seedCaisses({ envelopes, allocations: [allocation({ envelopeId: "p", amount: 6000 })] });
    renderScreen();
    expect(screen.getByTestId("unallocated-amount").textContent).toMatch(/1\s000,00\s€/);
    expect(screen.getByTestId("unallocated-amount").textContent?.startsWith("-")).toBe(true);
    expect(screen.getByText("Tu as affecté plus que ce que tes comptes contiennent.")).toBeInTheDocument();
  });

  it("alerts when the reserve does not cover what is due", () => {
    useAppStore.getState().loadDemo(todayIso());
    seedCaisses({ envelopes });
    renderScreen();
    expect(screen.getByTestId("reserve-alert")).toBeInTheDocument();
  });

  it("has no reserve card without a reserve envelope", () => {
    seedCaisses({ envelopes: [envelope({ id: "p" })] });
    renderScreen();
    expect(screen.queryByTestId("reserve-alert")).not.toBeInTheDocument();
    expect(screen.queryByTestId("reserve-balance")).not.toBeInTheDocument();
  });

  it("lists receipts to split, opens the proposal and dismisses", async () => {
    seedCaisses({ envelopes, rule: { steps: [{ kind: "percent_of_gross", envelopeId: "r", percent: 25 }] } });
    useAppStore.setState({ entries: [{ id: "e1", date: "2026-11-06", sourceId: "s", label: "Mission novembre", amount: 3000, currency: "EUR", eurReceived: null, status: "recu", zone: "FR" }] });
    renderScreen();
    const row = screen.getByTestId("pending-proposal");
    expect(row).toHaveTextContent("Mission novembre");
    await userEvent.click(within(row).getByRole("button", { name: "Répartir" }));
    expect(useProposalStore.getState().request).toEqual({ kind: "receipt", entryId: "e1", transactionId: null });
    await userEvent.click(within(row).getByRole("button", { name: "Ignorer" }));
    expect(useAppStore.getState().caisses.dismissed).toContain("receipt:entry:e1");
    expect(screen.queryByTestId("pending-proposal")).not.toBeInTheDocument();
  });

  it("calls moveEnvelope from the reorder buttons", async () => {
    const moveEnvelope = vi.fn();
    useAppStore.setState({ moveEnvelope });
    seedCaisses({ envelopes });
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Descendre Réserve fiscale" }));
    await userEvent.click(screen.getByRole("button", { name: "Monter Précaution" }));
    expect(moveEnvelope).toHaveBeenNthCalledWith(1, "r", 1);
    expect(moveEnvelope).toHaveBeenNthCalledWith(2, "p", -1);
    expect(screen.getByRole("button", { name: "Monter Réserve fiscale" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Descendre Précaution" })).toBeDisabled();
  });

  it("adds an envelope from the drawer", async () => {
    seedCaisses({ envelopes });
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une caisse" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Nom"), "Vacances");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(useAppStore.getState().caisses.envelopes.map((e) => e.label)).toContain("Vacances");
    expect(screen.getAllByTestId("envelope-row")).toHaveLength(3);
  });
});
