import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PREFS_FIXTURE, SETTINGS_FIXTURE } from "../testing/fixtures";
import { NotificationsSettings } from "./NotificationsSettings";

const api = vi.hoisted(() => ({
  getNotificationSettings: vi.fn(),
  saveNotificationPrefs: vi.fn(),
  listNotificationHistory: vi.fn(),
  sendTestNotification: vi.fn(),
}));
const push = vi.hoisted(() => ({ currentPushState: vi.fn(), subscribePush: vi.fn(), unsubscribePush: vi.fn() }));
vi.mock("../client", () => ({ notificationsApi: api }));
vi.mock("../push", () => ({ ...push, deviceLabel: () => "Mac" }));

const HISTORY = [{ key: "deadline:urssaf:2026-12-31", kind: "deadline", title: "Échéance URSSAF", sentAt: "2026-12-09T08:00:00.000Z", channels: [{ channel: "push", ok: true, detail: "ok" }] }];

beforeEach(() => {
  api.getNotificationSettings.mockReset().mockResolvedValue(SETTINGS_FIXTURE);
  api.saveNotificationPrefs.mockReset().mockImplementation(async (prefs) => ({ ...SETTINGS_FIXTURE, prefs }));
  api.listNotificationHistory.mockReset().mockResolvedValue([]);
  api.sendTestNotification.mockReset();
  push.currentPushState.mockReset().mockResolvedValue("unsubscribed");
  push.subscribePush.mockReset().mockResolvedValue("subscribed");
  push.unsubscribePush.mockReset().mockResolvedValue("unsubscribed");
});

async function ready() {
  render(<NotificationsSettings />);
  await screen.findByRole("switch", { name: "Notifications push" });
}

describe("NotificationsSettings loading", () => {
  it("shows the saved prefs", async () => {
    await ready();
    expect(screen.getByLabelText("Jours d'avance pour les échéances")).toHaveValue("7");
    expect(screen.getByLabelText("Relevé attendu à partir du")).toHaveValue("5");
    expect(screen.getByRole("switch", { name: "Échéances" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Résumé de la semaine" })).not.toBeChecked();
    expect(screen.getByLabelText("Début")).toHaveValue("21:00");
    expect(screen.getByLabelText("Fin")).toHaveValue("08:00");
  });

  it("offers a retry when the load fails", async () => {
    api.getNotificationSettings.mockRejectedValueOnce(new Error("x"));
    render(<NotificationsSettings />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger");
    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(await screen.findByRole("switch", { name: "Notifications push" })).toBeInTheDocument();
  });

  it("lists the history", async () => {
    api.listNotificationHistory.mockResolvedValue(HISTORY);
    await ready();
    const items = await screen.findAllByTestId("history-item");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent("Échéance URSSAF");
    expect(items[0]).toHaveTextContent("Push ok");
  });

  it("says when nothing was sent yet", async () => {
    await ready();
    expect(screen.getByText("Aucune notification envoyée pour l'instant.")).toBeInTheDocument();
  });
});

describe("NotificationsSettings saving", () => {
  it("keeps Enregistrer disabled until something changes", async () => {
    await ready();
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeDisabled();
  });

  it("saves the edited prefs and shows the toast", async () => {
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "Résumé de la semaine" }));
    await userEvent.click(screen.getByRole("switch", { name: "Heures calmes" }));
    const lead = screen.getByLabelText("Jours d'avance pour les échéances");
    await userEvent.clear(lead);
    await userEvent.type(lead, "14");
    await userEvent.tab();
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByText("Réglages enregistrés")).toBeInTheDocument();
    expect(api.saveNotificationPrefs).toHaveBeenCalledWith({
      ...DEFAULT_PREFS_FIXTURE,
      alerts: { ...DEFAULT_PREFS_FIXTURE.alerts, weekly_summary: true },
      leadDays: 14,
      quietHours: null,
    });
  });

  it("clamps the statement day to 28", async () => {
    await ready();
    const day = screen.getByLabelText("Relevé attendu à partir du");
    await userEvent.clear(day);
    await userEvent.type(day, "40");
    await userEvent.tab();
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(api.saveNotificationPrefs).toHaveBeenCalledWith(expect.objectContaining({ statementDay: 28 })));
  });

  it("shows an error when the save fails", async () => {
    api.saveNotificationPrefs.mockRejectedValue(new Error("x"));
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "Seuils" }));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enregistrement impossible");
  });

  it("stores an e-mail address, empty meaning the owner address", async () => {
    await ready();
    expect(screen.queryByLabelText("Adresse e-mail")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "E-mail" }));
    const field = screen.getByLabelText("Adresse e-mail");
    expect(field).toHaveAttribute("placeholder", "owner@example.test");
    await userEvent.type(field, "moi@example.test");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() =>
      expect(api.saveNotificationPrefs).toHaveBeenCalledWith(expect.objectContaining({ channels: { push: false, email: true }, email: "moi@example.test" })),
    );
  });

  it("disables the e-mail channel when the server has no SMTP", async () => {
    api.getNotificationSettings.mockResolvedValue({ ...SETTINGS_FIXTURE, server: { ...SETTINGS_FIXTURE.server, emailAvailable: false } });
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "E-mail" }));
    expect(screen.getByRole("switch", { name: "E-mail" })).not.toBeChecked();
    expect(screen.getByText(/SMTP/)).toBeInTheDocument();
  });
});

describe("NotificationsSettings push toggle", () => {
  it("subscribes with the server key and marks the channel", async () => {
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    await waitFor(() => expect(screen.getByRole("switch", { name: "Notifications push" })).toBeChecked());
    expect(push.subscribePush).toHaveBeenCalledWith("BPublicKeyExample", "Mac");
    await waitFor(() => expect(api.saveNotificationPrefs).toHaveBeenCalledWith(expect.objectContaining({ channels: { push: true, email: false } })));
    expect(await screen.findByText("Réglages enregistrés")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeDisabled();
  });

  it("keeps other unsaved edits when the subscription saves the account flag", async () => {
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "E-mail" }));
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    await waitFor(() => expect(api.saveNotificationPrefs).toHaveBeenCalledWith(expect.objectContaining({ channels: { push: true, email: false } })));
    await waitFor(() => expect(screen.getByRole("button", { name: "Enregistrer" })).toBeEnabled());
    expect(screen.getByRole("switch", { name: "E-mail" })).toBeChecked();
  });

  it("explains a subscribed device whose account channel is off", async () => {
    push.currentPushState.mockResolvedValue("subscribed");
    await ready();
    await waitFor(() => expect(screen.getByRole("switch", { name: "Notifications push" })).toBeChecked());
    expect(screen.getByText(/coupées pour ton compte/)).toBeInTheDocument();
  });

  it("unsubscribes when switched off", async () => {
    push.currentPushState.mockResolvedValue("subscribed");
    await ready();
    await waitFor(() => expect(screen.getByRole("switch", { name: "Notifications push" })).toBeChecked());
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    await waitFor(() => expect(push.unsubscribePush).toHaveBeenCalledOnce());
  });

  it("explains an unsupported browser and does not subscribe", async () => {
    push.currentPushState.mockResolvedValue("unsupported");
    await ready();
    expect(await screen.findByText(/ne gère pas les notifications push/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    expect(push.subscribePush).not.toHaveBeenCalled();
  });

  it("explains a refused permission", async () => {
    push.currentPushState.mockResolvedValue("denied");
    await ready();
    expect(await screen.findByText(/sont refusées pour ce site/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    expect(push.subscribePush).not.toHaveBeenCalled();
  });

  it("explains a server without VAPID keys", async () => {
    api.getNotificationSettings.mockResolvedValue({ ...SETTINGS_FIXTURE, server: { ...SETTINGS_FIXTURE.server, pushAvailable: false, vapidPublicKey: null } });
    await ready();
    expect(screen.getByText(/pas de clés push/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    expect(push.subscribePush).not.toHaveBeenCalled();
  });

  it("shows an error when the subscription fails", async () => {
    push.subscribePush.mockRejectedValue(new Error("x"));
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "Notifications push" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de modifier les notifications push");
  });
});

describe("NotificationsSettings test send", () => {
  it("shows one line per channel and refreshes the history", async () => {
    api.sendTestNotification.mockResolvedValue({ results: [{ channel: "push", ok: true, detail: "1 appareil" }, { channel: "email", ok: false, detail: "SMTP injoignable" }] });
    api.listNotificationHistory.mockResolvedValueOnce([]).mockResolvedValueOnce(HISTORY);
    await ready();
    await userEvent.click(screen.getByRole("button", { name: "Envoyer une notification de test" }));
    const lines = await screen.findAllByTestId("test-result");
    expect(lines[0]).toHaveTextContent("Push : envoyé (1 appareil)");
    expect(lines[1]).toHaveTextContent("E-mail : échec (SMTP injoignable)");
    expect(await screen.findByTestId("history-item")).toBeInTheDocument();
  });

  it("explains when no channel is enabled", async () => {
    api.sendTestNotification.mockResolvedValue({ results: [] });
    await ready();
    await userEvent.click(screen.getByRole("button", { name: "Envoyer une notification de test" }));
    expect(await screen.findByText(/Aucun canal activé/)).toBeInTheDocument();
  });

  it("shows an error when the send fails", async () => {
    api.sendTestNotification.mockRejectedValue(new Error("x"));
    await ready();
    await userEvent.click(screen.getByRole("button", { name: "Envoyer une notification de test" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Envoi du test impossible.");
  });

  it("warns that the test uses the saved prefs when there are unsaved changes", async () => {
    await ready();
    await userEvent.click(screen.getByRole("switch", { name: "Seuils" }));
    expect(within(screen.getByRole("region", { name: "Test" })).getByText(/enregistre d'abord/)).toBeInTheDocument();
  });
});
