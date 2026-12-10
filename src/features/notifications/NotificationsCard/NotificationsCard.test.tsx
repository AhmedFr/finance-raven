import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { SETTINGS_FIXTURE } from "../testing/fixtures";
import { NotificationsCard } from "./NotificationsCard";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

const api = vi.hoisted(() => ({
  getNotificationSettings: vi.fn(),
  listNotificationHistory: vi.fn(),
}));
vi.mock("../client", () => ({ notificationsApi: api }));
vi.mock("../push", () => ({ currentPushState: vi.fn().mockResolvedValue("unsubscribed"), subscribePush: vi.fn(), unsubscribePush: vi.fn(), deviceLabel: () => "Mac" }));

beforeEach(() => {
  resetInstanceMock();
  api.getNotificationSettings.mockReset().mockResolvedValue(SETTINGS_FIXTURE);
  api.listNotificationHistory.mockReset().mockResolvedValue([]);
});

describe("NotificationsCard", () => {
  it("explains in local mode and loads nothing else", () => {
    setStatus({ mode: "local" });
    render(<NotificationsCard />);
    expect(screen.getByRole("heading", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByTestId("notifications-local-note")).toHaveTextContent("Les rappels par notification et par e-mail demandent le mode instance");
    expect(screen.getByTestId("notifications-local-note")).toHaveTextContent("En mode local, rien ne quitte cet appareil.");
    expect(api.getNotificationSettings).not.toHaveBeenCalled();
  });

  it("lazy loads the instance settings in instance mode", { timeout: 20_000 }, async () => {
    render(<NotificationsCard />);
    expect(await screen.findByRole("switch", { name: "Notifications push" }, { timeout: 15_000 })).toBeInTheDocument();
    expect(api.getNotificationSettings).toHaveBeenCalledOnce();
    expect(screen.queryByTestId("notifications-local-note")).not.toBeInTheDocument();
  });
});
