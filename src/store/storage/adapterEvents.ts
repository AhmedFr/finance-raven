export interface AdapterEventHandlers {
  onLeave: () => void;
  onReturn: () => void;
}

export function listenToBrowser({ onLeave, onReturn }: AdapterEventHandlers): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onVisibility = () => {
    if (document.visibilityState === "hidden") onLeave();
    else onReturn();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onLeave);
  window.addEventListener("online", onReturn);
  window.addEventListener("focus", onReturn);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onLeave);
    window.removeEventListener("online", onReturn);
    window.removeEventListener("focus", onReturn);
  };
}
