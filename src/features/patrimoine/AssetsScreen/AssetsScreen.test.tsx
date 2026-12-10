import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetsScreen } from "./AssetsScreen";

const renderScreen = () => render(<MemoryRouter><AssetsScreen /></MemoryRouter>);

beforeEach(() => {
  useAppStore.setState(initialState("2026-12-15"));
});

describe("AssetsScreen", () => {
  it("shows the empty state", () => {
    renderScreen();
    expect(screen.getByRole("heading", { level: 1, name: "Biens" })).toBeInTheDocument();
    expect(screen.getByText("Aucun bien enregistré.")).toBeInTheDocument();
  });

  it("adds an asset through the drawer", () => {
    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Ajouter un bien" }));
    const dialog = screen.getByRole("dialog", { name: "Bien" });
    fireEvent.change(within(dialog).getByLabelText("Nom"), { target: { value: "Voiture test" } });
    fireEvent.change(within(dialog).getByLabelText("Type"), { target: { value: "vehicule" } });
    fireEvent.change(within(dialog).getByLabelText("Valeur (€)"), { target: { value: "8000" } });
    fireEvent.change(within(dialog).getByLabelText("Date de la valeur"), { target: { value: "2026-12-01" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByText("Bien ajouté")).toBeInTheDocument();
    expect(screen.getByTestId("asset-card")).toHaveAttribute("aria-label", "Voiture test");
    expect(screen.getByTestId("asset-value").textContent).toMatch(/8\s000,00\s€/);
  });

  it("opens an asset to edit, adds a value and shows the new latest", () => {
    useAppStore.setState({ patrimoine: { assets: [ASSET_FIXTURE] } });
    renderScreen();
    fireEvent.click(screen.getByTestId("asset-card"));
    const dialog = screen.getByRole("dialog", { name: "Bien" });
    fireEvent.change(within(dialog).getByLabelText("Date"), { target: { value: "2026-12-12" } });
    fireEvent.change(within(dialog).getByLabelText("Montant (€)"), { target: { value: "7000" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Ajouter" }));
    expect(screen.getByText("Valeur enregistrée")).toBeInTheDocument();
    expect(screen.getByTestId("asset-value").textContent).toMatch(/7\s000,00\s€/);
  });

  it("deletes the asset and closes the drawer", () => {
    useAppStore.setState({ patrimoine: { assets: [ASSET_FIXTURE] } });
    renderScreen();
    fireEvent.click(screen.getByTestId("asset-card"));
    fireEvent.click(screen.getByRole("button", { name: "Supprimer le bien" }));
    expect(screen.getByText("Bien supprimé")).toBeInTheDocument();
    expect(screen.queryByTestId("asset-card")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
