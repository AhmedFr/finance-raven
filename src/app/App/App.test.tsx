import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { seedStatements } from "../../features/donnees/testing/seedStatements";
import { App } from "./App";

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

beforeEach(() => useAppStore.setState(initialState("2026-10-09")));

describe("App routing", () => {
  it("sends new users to the landing page", async () => {
    renderAt("/impots");
    expect(await screen.findByRole("heading", { level: 1, name: "Chaque euro encaissé, déjà trié." })).toBeInTheDocument();
  });
  it("keeps the setup form one step away", () => {
    renderAt("/bienvenue");
    expect(screen.getByRole("heading", { level: 1, name: "Bienvenue" })).toBeInTheDocument();
  });
  it("shows screens and the tab dock once onboarded", () => {
    useAppStore.setState({ onboarded: true });
    renderAt("/impots");
    expect(screen.getByRole("heading", { level: 1, name: "Impôts" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navigation principale" })).toBeInTheDocument();
  });
  it("redirects /bascule to the exit calendar and lazy-loads the screen", async () => {
    useAppStore.setState({ onboarded: true });
    renderAt("/bascule");
    expect(await screen.findByRole("heading", { level: 1, name: "Bascule" }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Bascule" })).toBeInTheDocument();
    expect(await screen.findByTestId("exit-summary", {}, { timeout: 8000 })).toBeInTheDocument();
  }, 15000);
  it("shows the expenses screen on /depenses", () => {
    useAppStore.setState({ onboarded: true });
    renderAt("/depenses");
    expect(screen.getByRole("heading", { level: 1, name: "Dépenses" })).toBeInTheDocument();
  });
  it("redirects /donnees to the accounts screen and lazy-loads the Données section", async () => {
    useAppStore.setState({ onboarded: true });
    seedStatements();
    renderAt("/donnees");
    expect(await screen.findByRole("heading", { level: 1, name: "Comptes" }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Données" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Ajouter un compte" })).toBeInTheDocument();
  }, 15000);
  it("lazy-loads the Budget section on /budget", async () => {
    useAppStore.setState({ onboarded: true });
    seedStatements();
    renderAt("/budget");
    expect(await screen.findByRole("heading", { level: 1, name: "Budget du mois" }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Budget" })).toBeInTheDocument();
  }, 15000);
  it("lazy-loads the Contrôle section on /controle", async () => {
    useAppStore.setState({ onboarded: true });
    seedStatements();
    renderAt("/controle");
    expect(await screen.findByRole("heading", { level: 1, name: "Contrôle" }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Contrôle" })).toBeInTheDocument();
    expect(await screen.findByTestId("control-points")).toBeInTheDocument();
  }, 15000);
  it("shows the import screen on /donnees/import", async () => {
    useAppStore.setState({ onboarded: true });
    seedStatements();
    renderAt("/donnees/import");
    expect(await screen.findByRole("heading", { level: 1, name: "Importer un relevé" }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByTestId("statement-file-input")).toBeInTheDocument();
  }, 15000);
  it("lazy-loads the year plan on /plan", async () => {
    useAppStore.setState({ onboarded: true });
    seedStatements();
    renderAt("/plan");
    expect(await screen.findByRole("heading", { level: 1, name: "Plan de l'année" }, { timeout: 8000 })).toBeInTheDocument();
  }, 15000);
  it("keeps the main navigation landmark on every onboarded screen", () => {
    useAppStore.setState({ onboarded: true });
    renderAt("/depenses");
    expect(screen.getAllByRole("navigation", { name: "Navigation principale" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Plus" })).toBeInTheDocument();
  });
  it("redirects unknown paths home", () => {
    useAppStore.setState({ onboarded: true });
    renderAt("/nope");
    expect(screen.getByRole("heading", { level: 1, name: "finance-raven" })).toBeInTheDocument();
  });
});
