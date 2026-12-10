import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useSidebarPrefs } from "../../app/navigation";
import { NO_BADGES, renderSidebar, resetSidebarState } from "./Sidebar.testUtils";

beforeEach(resetSidebarState);

const control = (name: string, rail = false) => screen.getAllByRole("button", { name }).filter((b) => (b.tabIndex === -1) === rail)[0];
const nav = () => screen.getByRole("navigation", { name: "Navigation principale" });

describe("Sidebar collapse", () => {
  it("collapses and expands with the header trigger and persists", async () => {
    const user = userEvent.setup();
    renderSidebar();
    await user.click(control("Replier la navigation"));
    expect(nav()).toHaveAttribute("data-collapsed", "true");
    expect(document.documentElement.dataset.sidebar).toBe("collapsed");
    expect(localStorage.getItem("finance-raven:sidebar")).toContain('"collapsed":true');
    await user.click(control("Déplier la navigation"));
    expect(nav()).toHaveAttribute("data-collapsed", "false");
    expect(document.documentElement.dataset.sidebar).toBe("expanded");
  });

  it("collapses with the rail", async () => {
    const user = userEvent.setup();
    renderSidebar();
    await user.click(control("Replier la navigation", true));
    expect(useSidebarPrefs.getState().collapsed).toBe(true);
  });

  it("toggles with Ctrl+B", () => {
    renderSidebar();
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(nav()).toHaveAttribute("data-collapsed", "true");
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(nav()).toHaveAttribute("data-collapsed", "false");
  });

  it("removes the sidebar data attribute on unmount", () => {
    const { unmount } = renderSidebar();
    expect(document.documentElement.dataset.sidebar).toBe("expanded");
    unmount();
    expect(document.documentElement.dataset.sidebar).toBeUndefined();
  });

  it("starts collapsed from the stored preference, without labels, groups or sub-menus", () => {
    act(() => useSidebarPrefs.setState({ collapsed: true }));
    renderSidebar("/bascule/simulateur", { ...NO_BADGES, deadlinesOverdue: 2 });
    expect(nav()).toHaveAttribute("data-collapsed", "true");
    expect(screen.queryByRole("button", { name: "Pro" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Sous-pages/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Simulateur" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Échéances" })).toHaveAttribute("href", "/echeances");
    expect(screen.getByRole("link", { name: "Réglages" })).toBeInTheDocument();
  });

  it("shows a tooltip on keyboard focus of an icon", () => {
    act(() => useSidebarPrefs.setState({ collapsed: true }));
    renderSidebar();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    act(() => screen.getByRole("link", { name: "Accueil" }).focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Accueil");
  });
});
