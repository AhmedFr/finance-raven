import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGuideRequest } from "../../app/navigation";
import { INITIAL_STATUS, instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { renderSidebar, resetSidebarState } from "./Sidebar.testUtils";

const { logout } = vi.hoisted(() => ({ logout: vi.fn() }));
vi.mock("../../instance", async (original) => ({ ...(await original<typeof import("../../instance")>()), logout }));

beforeEach(() => {
  resetSidebarState();
  logout.mockReset();
});

describe("Sidebar footer", () => {
  it("links Réglages and Notifications and marks the current one", () => {
    renderSidebar("/reglages/notifications");
    expect(screen.getByRole("link", { name: "Réglages" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Notifications" })).toHaveAttribute("aria-current", "page");
  });

  it("requests the guide", async () => {
    const user = userEvent.setup();
    renderSidebar();
    await user.click(screen.getByRole("button", { name: "Guide" }));
    expect(useGuideRequest.getState().requestedAt).not.toBeNull();
  });

  it("has no account or logout in local mode", () => {
    renderSidebar();
    expect(screen.queryByRole("button", { name: "Se déconnecter" })).not.toBeInTheDocument();
  });

  it("shows the account and logs out in instance mode", async () => {
    const user = userEvent.setup();
    logout.mockResolvedValue(undefined);
    instanceStatusStore.setState({ ...INITIAL_STATUS, mode: "instance", user: { email: "owner@example.test" } });
    renderSidebar();
    expect(screen.getByText("owner@example.test")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(logout).toHaveBeenCalledOnce();
  });

  it("shows the logout failure in a toast", async () => {
    const user = userEvent.setup();
    logout.mockRejectedValue(new Error("boom"));
    instanceStatusStore.setState({ ...INITIAL_STATUS, mode: "instance", user: { email: "owner@example.test" } });
    renderSidebar();
    await user.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Déconnexion impossible.");
  });
});
