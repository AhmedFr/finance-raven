import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { NO_BADGES, renderSidebar, resetSidebarState } from "./Sidebar.testUtils";

beforeEach(resetSidebarState);

describe("Sidebar badges", () => {
  it("hides zero counts", () => {
    renderSidebar();
    expect(document.querySelector("[id^='sidebar-badge-']")).toBeNull();
    expect(screen.getByRole("link", { name: "Échéances" })).not.toHaveAttribute("aria-describedby");
  });

  it("shows the count with a description linked by aria-describedby and keeps the link name", () => {
    renderSidebar("/", { ...NO_BADGES, deadlinesOverdue: 3, toDistribute: 120 });
    const link = screen.getByRole("link", { name: "Échéances" });
    const description = document.getElementById(link.getAttribute("aria-describedby") ?? "");
    expect(description).toHaveTextContent("3");
    expect(description).toHaveTextContent("3 en retard");
    expect(description).toHaveAttribute("data-tone", "crit");
    const caisses = screen.getByRole("link", { name: "Caisses" });
    expect(document.getElementById(caisses.getAttribute("aria-describedby") ?? "")).toHaveTextContent("99+");
  });
});
