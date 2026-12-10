import { useCallback, useEffect, useState } from "react";
import type { SendResult, SentNotification } from "../../../instance/api/notificationsContract";
import { notificationsApi } from "../client";
import { MESSAGES } from "./NotificationsSettings.constants";
import type { PrefsChange } from "./sectionProps.types";
import type { NotificationSettingsModel, SettingsData } from "./NotificationsSettings.types";

export function useNotificationSettings(): NotificationSettingsModel {
  const [status, setStatus] = useState<NotificationSettingsModel["status"]>("loading");
  const [data, setData] = useState<SettingsData | null>(null);
  const [history, setHistory] = useState<SentNotification[]>([]);
  const [testResult, setTestResult] = useState<SendResult | null>(null);
  const [busy, setBusy] = useState<NotificationSettingsModel["busy"]>("idle");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    Promise.all([notificationsApi.getNotificationSettings(), notificationsApi.listNotificationHistory().catch(() => [])]).then(
      ([settings, items]) => {
        if (!alive) return;
        setData({ server: settings.server, saved: settings.prefs, draft: settings.prefs });
        setHistory(items);
        setStatus("ready");
      },
      () => alive && setStatus("error"),
    );
    return () => { alive = false; };
  }, [attempt]);

  const patch = useCallback((change: PrefsChange) => {
    setData((current) => (current ? { ...current, draft: { ...current.draft, ...(typeof change === "function" ? change(current.draft) : change) } } : current));
  }, []);

  const save = useCallback(() => {
    if (!data) return;
    setBusy("saving");
    setError(null);
    notificationsApi.saveNotificationPrefs(data.draft).then(
      (settings) => {
        setData({ server: settings.server, saved: settings.prefs, draft: settings.prefs });
        setToast(MESSAGES.saved);
        setBusy("idle");
      },
      () => {
        setError(MESSAGES.saveFailed);
        setBusy("idle");
      },
    );
  }, [data]);

  const commit = useCallback(
    (change: PrefsChange) => {
      if (!data) return;
      const next = { ...data.saved, ...(typeof change === "function" ? change(data.saved) : change) };
      patch(change);
      setBusy("saving");
      setError(null);
      notificationsApi.saveNotificationPrefs(next).then(
        (settings) => {
          setData((current) =>
            current && {
              server: settings.server,
              saved: settings.prefs,
              draft: { ...current.draft, channels: { ...current.draft.channels, push: settings.prefs.channels.push } },
            },
          );
          setToast(MESSAGES.saved);
          setBusy("idle");
        },
        () => {
          setError(MESSAGES.saveFailed);
          setBusy("idle");
        },
      );
    },
    [data, patch],
  );

  const sendTest = useCallback(() => {
    setBusy("testing");
    setError(null);
    notificationsApi
      .sendTestNotification()
      .then(async (result) => {
        setTestResult(result);
        setHistory(await notificationsApi.listNotificationHistory().catch(() => history));
      }, () => setError(MESSAGES.testFailed))
      .finally(() => setBusy("idle"));
  }, [history]);

  const dirty = data ? JSON.stringify(data.draft) !== JSON.stringify(data.saved) : false;

  return {
    status, data, history, testResult, busy, error, toast, dirty, patch, commit,
    retry: () => {
      setStatus("loading");
      setAttempt((n) => n + 1);
    },
    save, sendTest,
    closeToast: () => setToast(null),
  };
}
