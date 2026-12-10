import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { NAV_SECTIONS } from "../../app/navigation";
import { NavSheet } from "./NavSheet";

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}

const setup = (path = "/", open = true, onClose = vi.fn()) => {
  render(<MemoryRouter initialEntries={[path]}><NavSheet open={open} onClose={onClose} /><Where /></MemoryRouter>);
  return onClose;
};

describe("NavSheet", () => {
  it("renders nothing when closed", () => {
    setup("/", false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is a dialog listing every section and page", () => {
    setup();
    const dialog = screen.getByRole("dialog", { name: "Toutes les pages" });
    const nav = within(dialog).getByRole("navigation", { name: "Toutes les pages" });
    const expected = NAV_SECTIONS.flatMap((s) => s.pages.map((p) => p.label));
    expect(within(nav).getAllByRole("link").map((l) => l.textContent)).toEqual(expected);
    for (const section of NAV_SECTIONS) expect(within(nav).getByRole("list", { name: section.label })).toBeInTheDocument();
  });

  it("marks the current page", () => {
    setup("/caisses/regle");
    const current = screen.getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page");
    expect(current.map((l) => l.textContent)).toEqual(["Règle de répartition"]);
  });

  it("navigates and asks to close when a link is clicked", async () => {
    const onClose = setup();
    await userEvent.click(screen.getByRole("link", { name: "Biens" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/patrimoine/biens");
    expect(onClose).toHaveBeenCalled();
  });

  it("closes on Escape", async () => {
    const onClose = setup();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });
});
