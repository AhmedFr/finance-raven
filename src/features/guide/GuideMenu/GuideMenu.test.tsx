import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { useGuideRequest } from "../../../app/navigation";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { useTourStore } from "../tour/tourStore";
import { GuideMenu } from "./GuideMenu";

const renderMenu = () => render(
  <MemoryRouter initialEntries={["/reglages"]}>
    <GuideMenu />
    <Routes><Route path="/" element={<h1>Accueil</h1>} /><Route path="/reglages" element={<h1>Réglages</h1>} /></Routes>
  </MemoryRouter>,
);

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true });
  useAppStore.getState().hideChecklist();
  useGuideRequest.setState({ requestedAt: null });
  useTourStore.setState({ active: false, index: 0 });
});

describe("GuideMenu", () => {
  it("renders nothing until the guide is requested", () => {
    renderMenu();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens a Guide drawer on request", () => {
    renderMenu();
    act(() => useGuideRequest.getState().request());
    expect(screen.getByRole("dialog", { name: "Guide" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Faire le tour/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Bien démarrer/ })).toBeInTheDocument();
  });

  it("starts the tour and clears the request", async () => {
    renderMenu();
    act(() => useGuideRequest.getState().request());
    await userEvent.click(screen.getByRole("button", { name: /Faire le tour/ }));
    expect(useTourStore.getState().active).toBe(true);
    expect(useGuideRequest.getState().requestedAt).toBeNull();
    expect(screen.queryByRole("dialog", { name: "Guide" })).not.toBeInTheDocument();
  });

  it("shows the checklist and goes to the dashboard", async () => {
    renderMenu();
    act(() => useGuideRequest.getState().request());
    await userEvent.click(screen.getByRole("button", { name: /Bien démarrer/ }));
    expect(useAppStore.getState().guide.checklistHidden).toBe(false);
    expect(screen.getByRole("heading", { name: "Accueil" })).toBeInTheDocument();
    expect(useGuideRequest.getState().requestedAt).toBeNull();
  });

  it("clears the request when the drawer is closed", async () => {
    renderMenu();
    act(() => useGuideRequest.getState().request());
    await userEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(useGuideRequest.getState().requestedAt).toBeNull();
    expect(useTourStore.getState().active).toBe(false);
  });
});
