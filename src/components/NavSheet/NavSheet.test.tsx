import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { navEntries, NAV_FOOTER, NAV_SECTIONS, useGuideRequest } from "../../app/navigation";
import type { NavBadges } from "../../app/navigation";
import { NavSheet } from "./NavSheet";

const NO_BADGES: NavBadges = { deadlinesOverdue: 0, toClassify: 0, toDistribute: 0, controlTodo: 0 };

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}

const setup = (path = "/", open = true, badges: NavBadges = NO_BADGES) => {
  const onClose = vi.fn();
  render(<MemoryRouter initialEntries={[path]}><NavSheet open={open} onClose={onClose} badges={badges} /><Where /></MemoryRouter>);
  return onClose;
};

describe("NavSheet", () => {
  beforeEach(() => useGuideRequest.getState().clear());

  it("renders nothing when closed", () => {
    setup("/", false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("lists every destination as a link with its exact name", () => {
    setup();
    const nav = within(screen.getByRole("dialog", { name: "Toutes les pages" })).getByRole("navigation", { name: "Toutes les pages" });
    for (const { page } of navEntries()) expect(within(nav).getByRole("link", { name: page.label })).toHaveAttribute("href", page.to);
  });

  it("groups pages in named lists and ends with the Application group", () => {
    setup();
    for (const section of NAV_SECTIONS) {
      const list = screen.getByRole("list", { name: section.label });
      expect(list.closest("[data-tour]")).toHaveAttribute("data-tour", `sheet-group-${section.id}`);
    }
    const app = within(screen.getByRole("list", { name: "Application" }));
    expect(app.getAllByRole("link").map((l) => l.textContent)).toEqual(NAV_FOOTER.map((i) => i.label));
    expect(app.getByRole("button", { name: "Guide" })).toBeInTheDocument();
  });

  it("lists children under their parent", () => {
    setup();
    const pro = within(screen.getByRole("list", { name: "Pro" }));
    const labels = pro.getAllByRole("link").map((l) => l.textContent);
    expect(labels.slice(labels.indexOf("Bascule"), labels.indexOf("Bascule") + 5)).toEqual(["Bascule", "Calendrier", "Simulateur", "Activités", "Dossier"]);
  });

  it("marks only the current page", () => {
    setup("/caisses/regle");
    const current = screen.getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page");
    expect(current.map((l) => l.textContent)).toEqual(["Règle de répartition"]);
  });

  it("marks Calendrier, not its parent Bascule, on the shared route", () => {
    setup("/bascule/calendrier");
    const current = screen.getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page");
    expect(current.map((l) => l.textContent)).toEqual(["Calendrier"]);
  });

  it("marks Réglages on the settings page", () => {
    setup("/reglages");
    expect(screen.getByRole("link", { name: "Réglages", current: "page" })).toBeInTheDocument();
  });

  it("shows badges described by their meta label without changing the link name", () => {
    setup("/", true, { deadlinesOverdue: 3, toClassify: 120, toDistribute: 0, controlTodo: 0 });
    const link = screen.getByRole("link", { name: "Échéances" });
    expect(link).toHaveDescription("3 en retard");
    expect(screen.getByRole("link", { name: "Budget" })).toHaveDescription("120 à classer");
    expect(screen.getByRole("link", { name: "Caisses" })).not.toHaveAttribute("aria-describedby");
  });

  it("navigates and asks to close when a link is clicked", async () => {
    const onClose = setup();
    await userEvent.click(screen.getByRole("link", { name: "Biens" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/patrimoine/biens");
    expect(onClose).toHaveBeenCalled();
  });

  it("requests the guide and closes", async () => {
    const onClose = setup();
    await userEvent.click(screen.getByRole("button", { name: "Guide" }));
    expect(useGuideRequest.getState().requestedAt).not.toBeNull();
    expect(onClose).toHaveBeenCalled();
  });

  it("closes on Escape", async () => {
    const onClose = setup();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });
});
