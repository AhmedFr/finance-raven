import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso } from "../../../domain/dates/dates";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { seedCaisses } from "../testing/caissesFixtures";
import { CaissesRoutes } from "./CaissesRoutes";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes><Route path="caisses/*" element={<CaissesRoutes />} /></Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  seedStatements();
  seedCaisses(null);
});

describe("CaissesRoutes", () => {
  it("mounts the list, the rule and the detail", () => {
    renderAt("/caisses");
    expect(screen.getByRole("heading", { level: 1, name: "Caisses" })).toBeInTheDocument();
  });

  it("mounts the rule screen", () => {
    renderAt("/caisses/regle");
    expect(screen.getByRole("heading", { level: 1, name: "Règle de répartition" })).toBeInTheDocument();
  });

  it("mounts the envelope detail", () => {
    renderAt("/caisses/abc");
    expect(screen.getByText("Cette caisse n'existe plus.")).toBeInTheDocument();
  });

  it("redirects deeper unknown paths to the list", () => {
    renderAt("/caisses/a/b/c");
    expect(screen.getByRole("heading", { level: 1, name: "Caisses" })).toBeInTheDocument();
  });
});
