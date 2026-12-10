import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SIDEBAR_PREFS, useNavSheet, useSidebarPrefs } from "../../../../app/navigation";
import { useAppStore } from "../../../../store/appStore";
import { initialState } from "../../../../store/defaults";
import { TOUR_STEPS } from "../tour.constants";
import { useTourStore } from "../tourStore";
import { TourHost } from "./TourHost";

const original = window.matchMedia;
const listeners = new Set<() => void>();
const mockDesktop = (matches: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches, media: query,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  })) as unknown as typeof window.matchMedia;
};

const anchors = () => {
  const ids = ["nav-group-overview", "nav-group-pro", "nav-group-perso", "nav-group-caisses", "nav-group-patrimoine", "nav-group-donnees", "nav-guide", "dock-overview", "dock-more", "sheet-group-patrimoine"];
  return ids.map((id) => `<div data-tour="${id}"></div>`).join("");
};

const renderHost = (desktop: boolean) => {
  mockDesktop(desktop);
  document.body.insertAdjacentHTML("afterbegin", `<main><h1 tabindex="-1">Page</h1></main><div id="fixtures">${anchors()}</div>`);
  return render(<><button>Ouvrir</button><TourHost /></>);
};

const start = () => act(() => useTourStore.getState().start());
const frame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true });
  useTourStore.setState({ active: false, index: 0 });
  useNavSheet.setState({ open: false });
  useSidebarPrefs.setState({ ...DEFAULT_SIDEBAR_PREFS });
});

afterEach(() => {
  window.matchMedia = original;
  document.body.innerHTML = "";
});

describe("TourHost", () => {
  it("renders nothing until the tour starts", () => {
    renderHost(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens on the first step with its counter, and marks the tour done", async () => {
    renderHost(true);
    start();
    expect(await screen.findByRole("dialog", { name: TOUR_STEPS[0].title })).toBeInTheDocument();
    expect(screen.getByText("Étape 1 sur 8")).toBeInTheDocument();
    expect(useAppStore.getState().guide.tour).toBe("done");
    await frame();
    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  it("walks through Suivant, Précédent and Terminer", async () => {
    renderHost(true);
    start();
    await userEvent.click(await screen.findByRole("button", { name: "Suivant" }));
    expect(await screen.findByRole("dialog", { name: "Vue d'ensemble" })).toBeInTheDocument();
    expect(screen.getByText("Étape 2 sur 8")).toBeInTheDocument();
    await userEvent.click(await screen.findByRole("button", { name: "Précédent" }));
    expect(screen.getByText("Étape 1 sur 8")).toBeInTheDocument();
    act(() => useTourStore.setState({ index: 7 }));
    await userEvent.click(await screen.findByRole("button", { name: "Terminer" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("handles ArrowRight, ArrowLeft and Escape on the window", () => {
    renderHost(true);
    start();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("Étape 2 sur 8")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("Étape 1 sur 8")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stops the keys before the document so a drawer below does not react", () => {
    renderHost(true);
    let reached = false;
    const spy = () => { reached = true; };
    document.addEventListener("keydown", spy);
    start();
    fireEvent.keyDown(document.body, { key: "Escape" });
    document.removeEventListener("keydown", spy);
    expect(reached).toBe(false);
  });

  it("keeps Tab inside the dialog", async () => {
    renderHost(true);
    start();
    await frame();
    const next = screen.getByRole("button", { name: "Suivant" });
    next.focus();
    fireEvent.keyDown(next, { key: "Tab" });
    expect(screen.getByRole("button", { name: "Fermer la visite" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(next).toHaveFocus();
  });

  it("returns focus to the element focused before the start", async () => {
    renderHost(true);
    const opener = screen.getByRole("button", { name: "Ouvrir" });
    opener.focus();
    start();
    await frame();
    expect(opener).not.toHaveFocus();
    act(() => useTourStore.getState().stop());
    expect(opener).toHaveFocus();
  });

  it("has 9 steps on mobile including Plus and 8 on desktop", async () => {
    renderHost(false);
    start();
    expect(screen.getByText("Étape 1 sur 9")).toBeInTheDocument();
    for (let i = 0; i < 5; i += 1) fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(await screen.findByRole("dialog", { name: "Plus" })).toBeInTheDocument();
  });

  it("expands a collapsed sidebar and opens a closed group on desktop", async () => {
    useSidebarPrefs.setState({ collapsed: true, closedGroups: ["pro"] });
    renderHost(true);
    start();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    await frame();
    expect(screen.getByRole("dialog", { name: "Pro" })).toBeInTheDocument();
    expect(useSidebarPrefs.getState().collapsed).toBe(false);
    expect(useSidebarPrefs.getState().closedGroups).not.toContain("pro");
  });

  it("opens the sheet on a sheet step on mobile and closes it after", async () => {
    renderHost(false);
    start();
    for (let i = 0; i < 6; i += 1) fireEvent.keyDown(window, { key: "ArrowRight" });
    await frame();
    expect(screen.getByRole("dialog", { name: "Patrimoine et Impôts" })).toBeInTheDocument();
    expect(useNavSheet.getState().open).toBe(true);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(useNavSheet.getState().open).toBe(false);
  });

  it("moves Tab normally in the middle of the dialog and wraps at the first", async () => {
    renderHost(true);
    start();
    await frame();
    const close = screen.getByRole("button", { name: "Fermer la visite" });
    close.focus();
    const middle = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
    close.dispatchEvent(middle);
    expect(middle.defaultPrevented).toBe(false);
    const buttons = Array.from(screen.getByRole("dialog").querySelectorAll("button"));
    const wrap = new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true });
    buttons[0].focus();
    buttons[0].dispatchEvent(wrap);
    expect(wrap.defaultPrevented).toBe(true);
    expect(buttons[buttons.length - 1]).toHaveFocus();
  });

  it("restores the sidebar prefs when the tour stops", async () => {
    useSidebarPrefs.setState({ collapsed: true, closedGroups: ["pro"] });
    renderHost(true);
    start();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    await frame();
    expect(useSidebarPrefs.getState().collapsed).toBe(false);
    act(() => useTourStore.getState().stop());
    expect(useSidebarPrefs.getState().collapsed).toBe(true);
    expect(useSidebarPrefs.getState().closedGroups).toEqual(["pro"]);
  });

  it("ignores the arrows while typing in a field", () => {
    renderHost(true);
    document.body.insertAdjacentHTML("beforeend", '<input id="field">');
    start();
    fireEvent.keyDown(document.getElementById("field")!, { key: "ArrowRight" });
    expect(screen.getByText("Étape 1 sur 8")).toBeInTheDocument();
  });

  it("keeps the patrimoine step when the layout flips", async () => {
    renderHost(false);
    start();
    for (let i = 0; i < 6; i += 1) fireEvent.keyDown(window, { key: "ArrowRight" });
    await frame();
    expect(screen.getByRole("dialog", { name: "Patrimoine et Impôts" })).toBeInTheDocument();
    mockDesktop(true);
    act(() => listeners.forEach((fn) => fn()));
    await frame();
    expect(screen.getByText("Étape 6 sur 8")).toBeInTheDocument();
    expect(useTourStore.getState().index).toBe(5);
  });

  it("updates the spotlight on scroll and removes the listener on stop", () => {
    renderHost(true);
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    start();
    expect(add).toHaveBeenCalledWith("scroll", expect.any(Function), true);
    act(() => useTourStore.getState().stop());
    expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function), true);
  });
});
