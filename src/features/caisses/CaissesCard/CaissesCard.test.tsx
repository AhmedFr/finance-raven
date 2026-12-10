import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { useStatementsStore } from "../../../data/statements";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { allocation, envelope, seedCaisses } from "../testing/caissesFixtures";
import { CaissesCard } from "./CaissesCard";

const renderCard = () => render(<MemoryRouter><CaissesCard /></MemoryRouter>);

beforeEach(() => {
  useAppStore.setState(initialState("2026-12-10"));
  seedStatements();
});

describe("CaissesCard", () => {
  it("invites to create the caisses and does not load statements", () => {
    seedCaisses(null);
    renderCard();
    expect(screen.getByRole("region", { name: "Caisses" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Créer mes caisses" })).toHaveAttribute("href", "/caisses");
    expect(useStatementsStore.getState().ensureLoaded).not.toHaveBeenCalled();
  });

  it("shows the total in the caisses and a link", () => {
    seedCaisses({
      envelopes: [envelope({ id: "a" }), envelope({ id: "b", priority: 1 })],
      allocations: [allocation({ id: "1", envelopeId: "a", amount: 1000 }), allocation({ id: "2", envelopeId: "b", amount: 234.5 })],
    });
    renderCard();
    expect(screen.getByTestId("caisses-total").textContent).toMatch(/1\s234,50\s€ dans tes caisses/);
    expect(screen.getByRole("link", { name: "Voir les caisses" })).toHaveAttribute("href", "/caisses");
    expect(screen.queryByTestId("caisses-pending")).not.toBeInTheDocument();
  });

  it("counts what is left to split", () => {
    seedCaisses({
      envelopes: [envelope({ id: "a" })],
      rule: { steps: [{ kind: "percent_of_gross", envelopeId: "a", percent: 10 }] },
    });
    useAppStore.setState({ entries: [{ id: "e1", date: "2026-11-06", sourceId: "s", label: "Mission", amount: 3000, currency: "EUR", eurReceived: null, status: "recu", zone: "FR" }] });
    renderCard();
    expect(screen.getByTestId("caisses-pending")).toHaveTextContent("1 à répartir");
  });
});
