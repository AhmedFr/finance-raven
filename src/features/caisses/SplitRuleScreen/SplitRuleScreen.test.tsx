import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso } from "../../../domain/dates/dates";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { envelope, seedCaisses } from "../testing/caissesFixtures";
import { SplitRuleScreen } from "./SplitRuleScreen";

const envelopes = [
  envelope({ id: "r", label: "Réserve fiscale", kind: "reserve_fiscale", priority: 0 }),
  envelope({ id: "v", label: "Vie courante", kind: "vie_courante", priority: 1 }),
  envelope({ id: "p", label: "Précaution", goal: 500, priority: 2 }),
  envelope({ id: "j", label: "Projets", priority: 3 }),
];
const rule = {
  steps: [
    { kind: "percent_of_gross" as const, envelopeId: "r", percent: 25 },
    { kind: "fixed" as const, envelopeId: "v", amount: 1000 },
    { kind: "remainder" as const, shares: [{ envelopeId: "p", percent: 60, capAtGoal: true }, { envelopeId: "j", percent: 40, capAtGoal: false }] },
  ],
};

const renderScreen = (path = "/caisses/regle") => render(<MemoryRouter initialEntries={[path]}><SplitRuleScreen /></MemoryRouter>);

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  seedCaisses({ envelopes, rule });
});

describe("SplitRuleScreen", () => {
  it("asks to create the caisses first", () => {
    seedCaisses(null);
    renderScreen();
    expect(screen.getByRole("link", { name: "Aller aux caisses" })).toHaveAttribute("href", "/caisses");
    expect(screen.queryByRole("button", { name: "Enregistrer la règle" })).not.toBeInTheDocument();
  });

  it("shows the current rule in three sections", () => {
    renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Règle de répartition" })).toBeInTheDocument();
    for (const name of ["1. Réserve fiscale", "2. Vie courante", "3. Le reste"]) expect(screen.getByRole("region", { name })).toBeInTheDocument();
    expect(screen.getByLabelText("Pourcentage du brut")).toHaveValue("25");
    expect(screen.getByLabelText("Montant fixe")).toHaveValue("1000");
    expect(screen.getByLabelText("Pourcentage pour Précaution")).toHaveValue("60");
    expect(screen.getByTestId("remainder-total")).toHaveTextContent("Total : 100 %");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("updates the live example while typing", async () => {
    renderScreen();
    await userEvent.clear(screen.getByLabelText("Exemple sur un encaissement de"));
    await userEvent.type(screen.getByLabelText("Exemple sur un encaissement de"), "3000");
    const lines = screen.getAllByTestId("example-line").map((l) => l.textContent ?? "");
    expect(lines[0]).toMatch(/Réserve fiscale750,00\s€/);
    expect(lines[1]).toMatch(/Vie courante1\s000,00\s€/);
    expect(lines[2]).toMatch(/Précaution \(objectif atteint\)500,00\s€/);
    expect(lines[3]).toMatch(/Projets750,00\s€/);
    expect(screen.getByTestId("example-unallocated").textContent).toMatch(/0,00\s€/);
  });

  it("lists validation issues and disables saving", async () => {
    renderScreen();
    const pct = screen.getByLabelText("Pourcentage pour Précaution");
    await userEvent.clear(pct);
    await userEvent.type(pct, "80");
    expect(screen.getByRole("alert")).toHaveTextContent(/100/);
    expect(screen.getByRole("button", { name: "Enregistrer la règle" })).toBeDisabled();
    expect(screen.getByTestId("remainder-total")).toHaveTextContent("Total : 120 %");
  });

  it("saves the edited rule and confirms with a toast", async () => {
    renderScreen();
    const pct = screen.getByLabelText("Pourcentage du brut");
    await userEvent.clear(pct);
    await userEvent.type(pct, "30");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer la règle" }));
    expect(screen.getByText("Règle enregistrée")).toBeInTheDocument();
    expect(useAppStore.getState().caisses.rule.steps[0]).toEqual({ kind: "percent_of_gross", envelopeId: "r", percent: 30 });
  });

  it("fills the reserve step with the suggested percent and keeps the saved rule until saving", async () => {
    const source = useAppStore.getState().addSource({ name: "Client", currency: "EUR", zone: "FR" });
    useAppStore.getState().addEntry({ sourceId: source.id, date: todayIso(), amount: 10000, status: "recu", eurReceived: null, label: "Mission", currency: "EUR", zone: "FR" });
    seedCaisses({ envelopes, rule: { steps: rule.steps.slice(1) } });
    renderScreen();
    const card = within(screen.getByTestId("reserve-suggestion"));
    await userEvent.click(card.getByRole("button", { name: "Appliquer" }));
    const percent = (screen.getByLabelText("Pourcentage du brut") as HTMLInputElement).value;
    expect(Number(percent)).toBeGreaterThan(0);
    expect(card.getByRole("status")).toHaveTextContent("Enregistrer la règle");
    expect(useAppStore.getState().caisses.rule.steps).toEqual(rule.steps.slice(1));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer la règle" }));
    expect(useAppStore.getState().caisses.rule.steps[0]).toEqual({ kind: "percent_of_gross", envelopeId: "r", percent: Number(percent) });
    expect(card.getByRole("status")).toHaveTextContent(`Ta règle garde déjà ${percent} %.`);
  });

  it("suggests for the year asked in the address, without saving the rule", async () => {
    const next = Number(todayIso().slice(0, 4)) + 1;
    const source = useAppStore.getState().addSource({ name: "Client", currency: "EUR", zone: "FR" });
    useAppStore.getState().addEntry({ sourceId: source.id, date: `${next}-03-01`, amount: 10000, status: "prevu", eurReceived: null, label: "Mission", currency: "EUR", zone: "FR" });
    renderScreen(`/caisses/regle?annee=${next}`);
    const card = within(screen.getByTestId("reserve-suggestion"));
    expect(card.getByText(`Déjà reçu en ${next}`)).toBeInTheDocument();
    expect(card.getByText(`Ce pourcentage est pour ${next}. Applique-le quand les encaissements de ${next} commencent.`)).toBeInTheDocument();
    await userEvent.click(card.getByRole("button", { name: "Appliquer" }));
    expect(useAppStore.getState().caisses.rule).toEqual(rule);
  });

  it("says how to get a suggestion when no revenue is expected", () => {
    renderScreen();
    expect(screen.getByRole("link", { name: "Ajouter une projection" })).toHaveAttribute("href", "/bascule/calendrier");
    expect(screen.queryByRole("button", { name: "Appliquer" })).not.toBeInTheDocument();
  });

  it("removes and adds a share of the remainder", async () => {
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Retirer Projets" }));
    expect(screen.queryByLabelText("Pourcentage pour Projets")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une caisse au reste" }));
    expect(screen.getByLabelText("Pourcentage pour Projets")).toHaveValue("0");
    expect(screen.getByRole("checkbox", { name: "S'arrête à l'objectif pour Projets" })).toBeChecked();
  });

  it("stores the date from which receipts are split only when saving the rule", async () => {
    renderScreen();
    const field = screen.getByLabelText("Répartir les encaissements à partir du");
    expect(field).toHaveValue("2026-11-01");
    await userEvent.clear(field);
    await userEvent.type(field, "2026-11-15");
    expect(useAppStore.getState().caisses.trackFrom).toBe("2026-11-01");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer la règle" }));
    expect(useAppStore.getState().caisses.trackFrom).toBe("2026-11-15");
  });
});
