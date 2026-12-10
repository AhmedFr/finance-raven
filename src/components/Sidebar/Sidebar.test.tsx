import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { NAV_SECTIONS } from "../../app/navigation";
import { Sidebar } from "./Sidebar";

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><Sidebar /></MemoryRouter>);

describe("Sidebar", () => {
  it("is the main navigation landmark with the app name", () => {
    renderAt("/");
    expect(screen.getByRole("navigation", { name: "Navigation principale" })).toBeInTheDocument();
    expect(screen.getByText("finance-raven")).toBeInTheDocument();
  });

  it("lists every section as a labelled list and every page as a link", () => {
    renderAt("/");
    for (const section of NAV_SECTIONS) {
      const list = screen.getByRole("list", { name: section.label });
      expect(within(list).getAllByRole("link").map((l) => l.textContent)).toEqual(section.pages.map((p) => p.label));
    }
  });

  it("marks the current page and its section", () => {
    renderAt("/budget/dettes");
    const current = screen.getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page");
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Dettes");
    expect(screen.getByRole("list", { name: "Perso" }).parentElement).toHaveAttribute("data-active", "true");
    expect(screen.getByRole("list", { name: "Pro" }).parentElement).not.toHaveAttribute("data-active");
  });

  it("marks Comptes on /donnees and nothing on unknown paths", () => {
    const { unmount } = renderAt("/donnees");
    expect(screen.getByRole("link", { name: "Comptes" })).toHaveAttribute("aria-current", "page");
    unmount();
    renderAt("/nope");
    expect(screen.getAllByRole("link").some((l) => l.hasAttribute("aria-current"))).toBe(false);
  });
});
