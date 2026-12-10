import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const start = vi.fn();
vi.mock("../../guide/tour/tourStore", () => ({ useTourStore: (select: (s: { start: () => void }) => unknown) => select({ start }) }));
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { GuideSection } from "./GuideSection";

const renderIt = () => render(
  <MemoryRouter initialEntries={["/reglages"]}>
    <Routes>
      <Route path="/reglages" element={<GuideSection />} />
      <Route path="/" element={<p>Tableau</p>} />
    </Routes>
  </MemoryRouter>,
);

beforeEach(() => {
  start.mockReset();
  useAppStore.setState(initialState("2026-10-09"));
});

describe("GuideSection", () => {
  it("shows three buttons and starts the tour", async () => {
    renderIt();
    expect(screen.getByRole("region", { name: "Guide" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(3);
    await userEvent.click(screen.getByRole("button", { name: "Faire le tour" }));
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("shows the checklist again and goes to the dashboard", async () => {
    useAppStore.getState().hideChecklist();
    renderIt();
    await userEvent.click(screen.getByRole("button", { name: "Afficher « Bien démarrer »" }));
    expect(useAppStore.getState().guide.checklistHidden).toBe(false);
    expect(screen.getByText("Tableau")).toBeInTheDocument();
  });

  it("enables the intros button only when some are hidden", async () => {
    renderIt();
    const button = screen.getByRole("button", { name: "Réafficher les explications des pages" });
    expect(button).toBeDisabled();
    useAppStore.getState().hideIntro("accueil");
    expect(await screen.findByRole("button", { name: "Réafficher les explications des pages" })).toBeEnabled();
    await userEvent.click(screen.getByRole("button", { name: "Réafficher les explications des pages" }));
    expect(useAppStore.getState().guide.hiddenIntros).toEqual([]);
  });
});
