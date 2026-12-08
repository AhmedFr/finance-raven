import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildDemoData } from "../../../../store/demo";
import { useAppStore } from "../../../../store/appStore";
import { initialState } from "../../../../store/defaults";
import { DossierSection } from "./DossierSection";

vi.mock("../../simulator/useStatusEngine", () => ({ useStatusEngine: () => null }));
vi.mock("../../simulator/simulationInput", () => ({ buildSimulationInput: vi.fn() }));

beforeEach(() => {
  const demo = buildDemoData("2026-12-08");
  useAppStore.setState({ ...initialState("2026-12-08"), ...demo, onboarded: true });
});

describe("DossierSection", () => {
  it("shows the six parts of the document", () => {
    render(<DossierSection />);
    expect(screen.getByRole("heading", { name: "Dossier pour le RDV comptable" })).toBeInTheDocument();
    for (const title of ["1. Situation", "2. CA par année, réel, prévu et projeté", "3. Charges connues", "4. Résultats du simulateur", "5. Ce qui change le choix", "6. Questions à poser"]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Imprimer ou enregistrer en PDF" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Télécharger les CSV (zip)" })).toBeInTheDocument();
  });

  it("prints through the browser", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    render(<DossierSection />);
    await userEvent.click(screen.getByRole("button", { name: "Imprimer ou enregistrer en PDF" }));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it("adds a charge and a question to the store", async () => {
    render(<DossierSection />);
    await userEvent.type(screen.getByLabelText("Libellé de la charge"), "Assurance");
    await userEvent.type(screen.getByLabelText("Montant de la charge (EUR)"), "300");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une charge" }));
    expect(useAppStore.getState().bascule.charges.some((c) => c.label === "Assurance" && c.amount === 300)).toBe(true);
    await userEvent.type(screen.getByLabelText("Nouvelle question"), "Quel capital ?");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une question" }));
    expect(useAppStore.getState().bascule.questions.at(-1)?.text).toBe("Quel capital ?");
  });

  it("stores the personal goals", async () => {
    render(<DossierSection />);
    await userEvent.type(screen.getByLabelText("Objectifs perso"), "Mariage");
    expect(useAppStore.getState().bascule.goals).toBe("Mariage");
  });

  it("lists the default questions", () => {
    render(<DossierSection />);
    expect(screen.getByDisplayValue(/Une holding a-t-elle du sens/)).toBeInTheDocument();
  });
});
