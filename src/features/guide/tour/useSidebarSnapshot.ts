import { useEffect } from "react";
import { useSidebarPrefs } from "../../../app/navigation";

export function useSidebarSnapshot(active: boolean, desktop: boolean) {
  useEffect(() => {
    if (!active || !desktop) return undefined;
    const { collapsed, closedGroups } = useSidebarPrefs.getState();
    return () => {
      useSidebarPrefs.setState({ collapsed, closedGroups });
    };
  }, [active, desktop]);
}
