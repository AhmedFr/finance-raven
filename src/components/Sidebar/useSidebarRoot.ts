import { useEffect, useLayoutEffect } from "react";
import { useSidebarPrefs, useSidebarShortcut } from "../../app/navigation";

export function useSidebarRoot() {
  const collapsed = useSidebarPrefs((s) => s.collapsed);
  const toggleCollapsed = useSidebarPrefs((s) => s.toggleCollapsed);
  useSidebarShortcut(toggleCollapsed);
  useLayoutEffect(() => {
    document.documentElement.dataset.sidebar = collapsed ? "collapsed" : "expanded";
  }, [collapsed]);
  useEffect(() => () => { delete document.documentElement.dataset.sidebar; }, []);
  return { collapsed, toggleCollapsed };
}
