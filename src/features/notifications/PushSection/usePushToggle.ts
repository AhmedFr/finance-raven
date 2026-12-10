import { useCallback, useEffect, useState } from "react";
import type { ServerCapabilities } from "../../../instance/api/notificationsContract";
import { currentPushState, deviceLabel, subscribePush, unsubscribePush, type PushState } from "../push";
import { PUSH_ERROR } from "./PushSection.constants";

export function usePushToggle(server: ServerCapabilities, onActive: (active: boolean) => void) {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    currentPushState().then((next) => alive && setState(next));
    return () => { alive = false; };
  }, []);

  const toggle = useCallback(
    async (enable: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const next = enable && server.vapidPublicKey ? await subscribePush(server.vapidPublicKey, deviceLabel(navigator.userAgent)) : await unsubscribePush();
        setState(next);
        onActive(next === "subscribed");
      } catch {
        setError(PUSH_ERROR);
      } finally {
        setBusy(false);
      }
    },
    [server.vapidPublicKey, onActive],
  );

  const available = server.pushAvailable && server.vapidPublicKey !== null;
  return { state, busy, error, available, toggle };
}
