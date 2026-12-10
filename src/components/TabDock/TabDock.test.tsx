import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { TabDock } from "./TabDock";

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><TabDock /></MemoryRouter>);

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
