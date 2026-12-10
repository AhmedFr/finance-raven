import { useEffect, useState } from "react";
import { notificationsApi } from "../../notifications/client";

export function useNotificationsEnabled(active: boolean): boolean | null {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    notificationsApi.getNotificationSettings().then(
      ({ prefs }) => { if (!cancelled) setEnabled(prefs.channels.push || prefs.channels.email); },
      () => { if (!cancelled) setEnabled(null); },
    );
    return () => { cancelled = true; };
  }, [active]);
  return active ? enabled : null;
}
