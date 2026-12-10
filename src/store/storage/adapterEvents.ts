export interface AdapterEventHandlers {
  onLeave: () => void;
  onOnline: () => void;
}

export function listenToBrowser({ onLeave, onOnline }: AdapterEventHandlers): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onVisibility = () => {
    if (document.visibilityState === "hidden") onLeave();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onLeave);
  window.addEventListener("online", onOnline);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onLeave);
    window.removeEventListener("online", onOnline);
  };
}
