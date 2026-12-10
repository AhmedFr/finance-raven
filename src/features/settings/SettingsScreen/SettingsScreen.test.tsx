import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { todayIso } from "../../../domain/dates/dates";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { SettingsScreen } from "./SettingsScreen";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

beforeEach(() => {
  resetInstanceMock();
  setStatus({ mode: "local" });
  useAppStore.setState(initialState(todayIso()));
  useAppStore.getState().loadDemo(todayIso());
});

describe("SettingsScreen", () => {
  it("renders every section", () => {
    render(<MemoryRouter><SettingsScreen /></MemoryRouter>);
    for (const name of ["Données", "Caisses", "Budget", "Contrôle", "Notifications", "Profil", "Sources", "Sauvegarde", "Partager l'app", "Zone sensible", "À propos"]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
    expect(screen.getByText("Taux avancés")).toBeInTheDocument();
  });

  it("keeps the local eyebrow and hides the instance card in local mode", () => {
    render(<MemoryRouter><SettingsScreen /></MemoryRouter>);
    expect(screen.getByText("Tout reste sur cet appareil")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Instance" })).not.toBeInTheDocument();
  });

  it("shows the instance eyebrow and card in instance mode", () => {
    setStatus({ mode: "instance" });
    render(<MemoryRouter><SettingsScreen /></MemoryRouter>);
    expect(screen.getByText("Données sur ton instance")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Instance" })).toBeInTheDocument();
  });
});
