import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { NotificationsScreen } from "./NotificationsScreen";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

const api = vi.hoisted(() => ({
  getNotificationSettings: vi.fn(),
  listNotificationHistory: vi.fn(),
}));
vi.mock("../client", () => ({ notificationsApi: api }));

beforeEach(() => {
  resetInstanceMock();
  api.getNotificationSettings.mockReset();
  api.listNotificationHistory.mockReset();
});

describe("NotificationsScreen", () => {
  it("shows the page header and the local explanation without loading instance code", () => {
    setStatus({ mode: "local" });
    render(<NotificationsScreen />);
    expect(screen.getByText("Données")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Notifications" }).length).toBeGreaterThan(0);
    expect(screen.getByTestId("notifications-local-note")).toBeInTheDocument();
    expect(api.getNotificationSettings).not.toHaveBeenCalled();
  });
});
