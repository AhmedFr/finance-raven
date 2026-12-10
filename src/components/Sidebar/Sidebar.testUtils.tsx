import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { DEFAULT_SIDEBAR_PREFS, useGuideRequest, useSidebarPrefs } from "../../app/navigation";
import type { NavBadges } from "../../app/navigation";
import { INITIAL_STATUS, instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { Sidebar } from "./Sidebar";

export const NO_BADGES: NavBadges = { deadlinesOverdue: 0, toClassify: 0, toDistribute: 0, controlTodo: 0 };

export const resetSidebarState = () => {
  localStorage.clear();
  useSidebarPrefs.setState({ ...DEFAULT_SIDEBAR_PREFS });
  useGuideRequest.setState({ requestedAt: null });
  instanceStatusStore.setState({ ...INITIAL_STATUS });
};

export const renderSidebar = (path = "/", badges: NavBadges = NO_BADGES) =>
  render(<MemoryRouter initialEntries={[path]}><Sidebar badges={badges} /></MemoryRouter>);
