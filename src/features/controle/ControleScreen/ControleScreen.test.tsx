import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONTROLE_NOW, PRO_ACCOUNT, STATEMENT, seedControle } from "../testing/controleFixtures";
import { ControleScreen } from "./ControleScreen";

vi.mock("../DossierSection", () => ({ DossierSection: () => <button type="button">Télécharger le dossier zip</button> }));

const renderScreen = () => render(<MemoryRouter><ControleScreen /></MemoryRouter>);
const badge = (id: string) => within(screen.getByTestId(`control-point-${id}`));

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: CONTROLE_NOW }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("ControleScreen", () => {
  it("shows the eight points in order with the Contrôle header", () => {
    seedControle();
    renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Contrôle" })).toBeInTheDocument();
    const ids = within(screen.getByTestId("control-points")).getAllByRole("listitem").map((li) => li.getAttribute("data-testid"));
    expect(ids).toEqual([
      "control-point-ledger", "control-point-reconciled", "control-point-pro_account", "control-point-declarations",
      "control-point-declared_vs_calculated", "control-point-documents", "control-point-journal", "control-point-dossier",
    ]);
  });

  it("flags what is missing without accounts, statements or declarations", () => {
    seedControle();
    renderScreen();
    expect(badge("ledger").getByText("OK")).toBeInTheDocument();
    expect(badge("pro_account").getByText("À faire")).toBeInTheDocument();
    expect(badge("declarations").getByText("À faire")).toBeInTheDocument();
    expect(badge("declared_vs_calculated").getByText("Non applicable")).toBeInTheDocument();
    expect(badge("journal").getByText("OK")).toBeInTheDocument();
  });

  it("marks the pro account point ok once a pro account exists and links each fix", () => {
    seedControle({ accounts: [PRO_ACCOUNT], statements: [STATEMENT] });
    renderScreen();
    expect(badge("pro_account").getByText("OK")).toBeInTheDocument();
    expect(badge("declarations").getByRole("link")).toHaveAttribute("href", "/controle/declarations");
    expect(badge("journal").getByRole("link")).toHaveAttribute("href", "/controle/journal");
    expect(badge("reconciled").getByRole("link")).toHaveAttribute("href", "/donnees/transactions");
    expect(badge("documents").getByRole("link")).toHaveAttribute("href", "/donnees/import");
  });

  it("offers the ledger download, the unreconciled list and the zip", () => {
    seedControle({ accounts: [PRO_ACCOUNT], statements: [STATEMENT] });
    renderScreen();
    expect(screen.getByRole("button", { name: "Télécharger le livre des recettes" })).toBeInTheDocument();
    expect(within(screen.getByTestId("unreconciled-list")).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Télécharger le dossier zip" })).toBeInTheDocument();
  });
});
