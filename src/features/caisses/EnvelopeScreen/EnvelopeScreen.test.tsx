import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso } from "../../../domain/dates/dates";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { allocation, envelope, seedCaisses } from "../testing/caissesFixtures";
import { EnvelopeScreen } from "./EnvelopeScreen";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/caisses" element={<p>Liste des caisses</p>} />
        <Route path="/caisses/:envelopeId" element={<EnvelopeScreen />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  seedStatements();
  seedCaisses({
    envelopes: [envelope({ id: "p", label: "Précaution", goal: 1000 })],
    allocations: [
      allocation({ id: "a1", envelopeId: "p", date: "2026-11-01", amount: 300, origin: "opening" }),
      allocation({ id: "a2", envelopeId: "p", date: "2026-11-06", amount: 200, origin: "split" }),
      allocation({ id: "a3", envelopeId: "other", date: "2026-11-07", amount: 999 }),
    ],
  });
});

describe("EnvelopeScreen", () => {
  it("explains an unknown envelope and links back", () => {
    renderAt("/caisses/nope");
    expect(screen.getByText("Cette caisse n'existe plus.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Retour aux caisses" })).toHaveAttribute("href", "/caisses");
  });

  it("shows the header and only its own allocations, newest first", () => {
    renderAt("/caisses/p");
    expect(screen.getByRole("heading", { level: 1, name: "Précaution" })).toBeInTheDocument();
    expect(screen.getByTestId("envelope-amount").textContent).toMatch(/500,00\s€/);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
    const rows = screen.getAllByTestId("allocation-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Répartition");
    expect(rows[1]).toHaveTextContent("Montant de départ");
  });

  it("adds a movement, including a negative one", async () => {
    renderAt("/caisses/p");
    await userEvent.type(screen.getByLabelText("Montant"), "-50");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    const added = useAppStore.getState().caisses.allocations.find((a) => a.amount === -50);
    expect(added).toMatchObject({ envelopeId: "p", origin: "manual" });
    expect(screen.getAllByTestId("allocation-row")).toHaveLength(3);
    expect(screen.getByTestId("envelope-amount").textContent).toMatch(/450,00\s€/);
  });

  it("deletes a movement", async () => {
    renderAt("/caisses/p");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le mouvement du 6 nov. 2026" }));
    expect(useAppStore.getState().caisses.allocations.some((a) => a.id === "a2")).toBe(false);
  });

  it("edits the envelope in a drawer", async () => {
    renderAt("/caisses/p");
    await userEvent.click(screen.getByRole("button", { name: "Modifier" }));
    const dialog = screen.getByRole("dialog");
    const name = within(dialog).getByLabelText("Nom");
    await userEvent.clear(name);
    await userEvent.type(name, "Matelas");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().caisses.envelopes[0].label).toBe("Matelas");
    expect(screen.getByRole("heading", { level: 1, name: "Matelas" })).toBeInTheDocument();
  });

  it("deletes the envelope after a confirmation and goes back", async () => {
    renderAt("/caisses/p");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la caisse" }));
    expect(useAppStore.getState().caisses.envelopes).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(useAppStore.getState().caisses.envelopes).toHaveLength(0);
    expect(await screen.findByText("Liste des caisses")).toBeInTheDocument();
  });
});
