import { NAV_SECTIONS, PATH_ALIASES } from "./navigation.constants";
import type { ActiveNav, NavPage, NavSectionId } from "./navigation.types";

const normalize = (pathname: string): string => {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PATH_ALIASES[path] ?? path;
};

const matches = (page: NavPage, path: string): boolean =>
  page.match === "exact" ? path === page.to : path === page.to || path.startsWith(`${page.to}/`);

export function activeNav(pathname: string): ActiveNav {
  const path = normalize(pathname);
  let best: ActiveNav = { page: null, sectionId: null };
  for (const section of NAV_SECTIONS) {
    for (const page of section.pages) {
      if (!matches(page, path)) continue;
      if (!best.page || page.to.length > best.page.to.length) best = { page, sectionId: section.id };
    }
  }
  return best;
}

export const activePage = (pathname: string): NavPage | null => activeNav(pathname).page;

export const activeSection = (pathname: string): NavSectionId | null => activeNav(pathname).sectionId;
