import { useLocation } from "react-router";
import type { ActiveNav } from "./navigation.types";
import { activeNav } from "./navigation.utils";

export const useActiveNav = (): ActiveNav => activeNav(useLocation().pathname);
