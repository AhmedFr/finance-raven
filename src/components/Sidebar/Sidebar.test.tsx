import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { NAV_SECTIONS } from "../../app/navigation";
import { INITIAL_STATUS, instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { Sidebar } from "./Sidebar";
import { NO_BADGES, renderSidebar, resetSidebarState } from "./Sidebar.testUtils";

beforeEach(resetSidebarState);

const group = (id: string) => document.querySelector(`[data-tour="nav-group-${id}"]`) as HTMLElement;

describe("Sidebar anatomy", () => {
  it("is the main navigation landmark with the app name and local mode line", () => {
    renderSidebar();
    expect(screen.getByRole("navigation", { name: "Navigation principale" })).toHaveAttribute("data-collapsed", "false");
    expect(screen.getByText("finance-raven")).toBeInTheDocument();
    expect(screen.getByText("Local")).toBeInTheDocument();
    expect(screen.getByText("Sur cet appareil")).toBeInTheDocument();
  });

  it("shows the instance mode line with the sync label", () => {
    instanceStatusStore.setState({ ...INITIAL_STATUS, mode: "instance", sync: "saved" });
    renderSidebar();
    expect(screen.getByText("Instance")).toBeInTheDocument();
    expect(screen.getByText("Enregistré")).toBeInTheDocument();
    act(() => instanceStatusStore.setState({ sync: "offline" }));
    expect(screen.getByText("Hors ligne")).toBeInTheDocument();
  });

  it("lists every section as a collapsible group with its items", () => {
    renderSidebar();
    for (const section of NAV_SECTIONS) {
      const label = screen.getByRole("button", { name: section.label });
      expect(label).toHaveAttribute("aria-expanded", "true");
      const list = within(group(section.id)).getByRole("list", { name: section.label });
      const names = section.items.map((i) => i.label);
      for (const name of names) expect(within(list).getByRole("link", { name })).toBeInTheDocument();
    }
  });

  it("marks the current page with aria-current and keeps its group open and locked", () => {
    renderSidebar("/budget/dettes");
    const current = screen.getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page");
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Dettes");
    const label = screen.getByRole("button", { name: "Perso" });
    expect(label).toHaveAttribute("aria-disabled", "true");
    expect(label).toHaveAttribute("aria-expanded", "true");
  });

  it("marks nothing on unknown paths", () => {
    renderSidebar("/nope");
    expect(screen.getAllByRole("link").some((l) => l.hasAttribute("aria-current"))).toBe(false);
  });

  it("expands a parent on its own route and flags the trail", () => {
    renderSidebar("/bascule/simulateur");
    const sub = screen.getByRole("list", { name: "Bascule" });
    expect(within(sub).getByRole("link", { name: "Simulateur" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Bascule" })).toHaveAttribute("data-active-trail");
    expect(screen.getByRole("button", { name: "Sous-pages de Bascule" })).toHaveAttribute("aria-disabled", "true");
  });

  it("opens a closed parent with its sub toggle and closes it again", async () => {
    const user = userEvent.setup();
    renderSidebar("/");
    expect(screen.queryByRole("link", { name: "Dettes" })).not.toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Sous-pages de Budget" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(screen.getByRole("link", { name: "Dettes" })).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(toggle);
    expect(screen.queryByRole("link", { name: "Dettes" })).not.toBeInTheDocument();
  });

  it("closes a group, hides its list and keeps it closed after a remount", async () => {
    const user = userEvent.setup();
    const first = renderSidebar("/");
    await user.click(screen.getByRole("button", { name: "Pro" }));
    expect(screen.getByRole("button", { name: "Pro" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Encaissements" })).not.toBeInTheDocument();
    expect(localStorage.getItem("finance-raven:sidebar")).toContain("pro");
    first.unmount();
    render(<MemoryRouter><Sidebar badges={NO_BADGES} /></MemoryRouter>);
    expect(screen.queryByRole("link", { name: "Encaissements" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pro" }));
    expect(screen.getByRole("link", { name: "Encaissements" })).toBeInTheDocument();
  });
});
