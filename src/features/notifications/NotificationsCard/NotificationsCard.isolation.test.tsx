import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("../client/notificationsClient");
  vi.doUnmock("../../../instance");
  vi.resetModules();
});

async function renderCard(mode: "local" | "instance") {
  vi.resetModules();
  const clientLoaded = vi.fn();
  vi.doMock("../client/notificationsClient", () => {
    clientLoaded();
    return {
      notificationsApi: {
        getNotificationSettings: vi.fn().mockReturnValue(new Promise(() => undefined)),
        listNotificationHistory: vi.fn().mockReturnValue(new Promise(() => undefined)),
      },
    };
  });
  vi.doMock("../../../instance", () => ({ useInstanceStatus: (selector: (s: { mode: string }) => unknown) => selector({ mode }) }));
  const { NotificationsCard } = await import("./NotificationsCard");
  render(<NotificationsCard />);
  return clientLoaded;
}

describe("notifications local mode isolation", () => {
  it("never loads the instance client or the settings UI in local mode", async () => {
    const clientLoaded = await renderCard("local");
    expect(screen.getByTestId("notifications-local-note")).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(clientLoaded).not.toHaveBeenCalled();
  });

  it("loads the instance client on demand in instance mode", { timeout: 20_000 }, async () => {
    const clientLoaded = await renderCard("instance");
    await vi.waitFor(() => expect(clientLoaded).toHaveBeenCalled(), { timeout: 15_000 });
  });
});
