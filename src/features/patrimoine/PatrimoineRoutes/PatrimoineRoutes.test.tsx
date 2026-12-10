import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { PatrimoineRoutes } from "./PatrimoineRoutes";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes><Route path="patrimoine/*" element={<PatrimoineRoutes />} /></Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  useAppStore.setState(initialState("2026-12-15"));
  seedStatements();
});

describe("PatrimoineRoutes", () => {
  it("mounts the overview", () => {
    renderAt("/patrimoine");
    expect(screen.getByRole("heading", { level: 1, name: "Patrimoine net" })).toBeInTheDocument();
  });

  it("mounts the assets screen", () => {
    renderAt("/patrimoine/biens");
    expect(screen.getByRole("heading", { level: 1, name: "Biens" })).toBeInTheDocument();
  });

  it("redirects unknown paths to the overview", () => {
    renderAt("/patrimoine/autre");
    expect(screen.getByRole("heading", { level: 1, name: "Patrimoine net" })).toBeInTheDocument();
  });
});
