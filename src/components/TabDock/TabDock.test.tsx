import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import type { NavBadges } from "../../app/navigation";
import { navEntries, useNavSheet } from "../../app/navigation";
import { TabDock } from "./TabDock";

const NO_BADGES: NavBadges = { deadlinesOverdue: 0, toClassify: 0, toDistribute: 0, controlTodo: 0 };

const renderAt = (path: string, badges: NavBadges = NO_BADGES) => render(<MemoryRouter initialEntries={[path]}><TabDock badges={badges} /></MemoryRouter>);

const dots = (el: HTMLElement) => el.querySelectorAll("[aria-hidden=\"true\"]:not(svg)").length;

beforeEach(() => useNavSheet.setState({ open: false }));

describe("TabDock", () => {
  it("renders 4 tab links and a Plus button in the main navigation", () => {
    renderAt("/");
    expect(screen.getByRole("navigation", { name: "Navigation principale" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual(["Accueil", "Pro", "Perso", "Caisses"]);
    expect(screen.getByRole("button", { name: "Plus" })).toBeInTheDocument();
  });

  it("marks the tab of the current page with aria-current page", () => {
    renderAt("/budget");
    expect(screen.getByRole("link", { name: "Perso" })).toHaveAttribute("href", "/budget");
    expect(screen.getByRole("link", { name: "Perso" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Accueil" })).not.toHaveAttribute("aria-current");
  });

  it("marks a tab whose section is active on another page with aria-current true", () => {
    renderAt("/bascule/simulateur");
    expect(screen.getByRole("link", { name: "Pro" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "Plus" })).not.toHaveAttribute("aria-current");
  });

  it("highlights Plus when the section is not in the dock", () => {
    renderAt("/patrimoine");
    expect(screen.getByRole("button", { name: "Plus" })).toHaveAttribute("aria-current", "true");
    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument();
  });

  it("opens the sheet on Plus, toggling aria-expanded", async () => {
    renderAt("/");
    const plus = screen.getByRole("button", { name: "Plus" });
    expect(plus).toHaveAttribute("aria-haspopup", "dialog");
    expect(plus).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(plus);
    expect(plus).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Toutes les pages" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Règle de répartition" })).toBeInTheDocument();
    expect(within(screen.getByRole("dialog")).getByRole("link", { name: "Accueil", current: "page" })).toBeInTheDocument();
  });

  it("highlights Plus on the settings page", () => {
    renderAt("/reglages");
    expect(screen.getByRole("button", { name: "Plus" })).toHaveAttribute("aria-current", "true");
  });

  it("tags the tabs and Plus for the tour", () => {
    renderAt("/");
    expect(screen.getByRole("link", { name: "Pro" })).toHaveAttribute("data-tour", "dock-pro");
    expect(screen.getByRole("button", { name: "Plus" })).toHaveAttribute("data-tour", "dock-more");
  });

  it("shows no dot without badges", () => {
    renderAt("/");
    expect(dots(screen.getByRole("link", { name: "Pro" }))).toBe(0);
    expect(dots(screen.getByRole("button", { name: "Plus" }))).toBe(0);
  });

  it("shows a dot only on the tabs whose section has badges", () => {
    renderAt("/", { deadlinesOverdue: 2, toClassify: 0, toDistribute: 0, controlTodo: 4 });
    expect(dots(screen.getByRole("link", { name: "Pro" }))).toBe(1);
    expect(dots(screen.getByRole("link", { name: "Accueil" }))).toBe(1);
    expect(dots(screen.getByRole("link", { name: "Perso" }))).toBe(0);
    expect(dots(screen.getByRole("button", { name: "Plus" }))).toBe(0);
  });

  it("lists every destination in the sheet", async () => {
    renderAt("/");
    await userEvent.click(screen.getByRole("button", { name: "Plus" }));
    const dialog = screen.getByRole("dialog");
    for (const { page } of navEntries()) expect(within(dialog).getByRole("link", { name: page.label })).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to Plus", async () => {
    renderAt("/");
    const plus = screen.getByRole("button", { name: "Plus" });
    await userEvent.click(plus);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(plus).toHaveAttribute("aria-expanded", "false");
    expect(plus).toHaveFocus();
  });

  it("navigates and closes the sheet when a link is clicked", async () => {
    renderAt("/");
    await userEvent.click(screen.getByRole("button", { name: "Plus" }));
    await userEvent.click(screen.getByRole("link", { name: "Biens" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plus" })).toHaveAttribute("aria-current", "true");
  });
});
