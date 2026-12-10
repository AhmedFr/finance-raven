import { NAV_BADGE_MAX, NAV_FOOTER, NAV_SECTIONS, PATH_ALIASES } from "./navigation.constants";
import type { ActiveNav, NavArea, NavBadges, NavEntry, NavItem, NavPage, NavSection, NavSectionId } from "./navigation.types";

const NONE: ActiveNav = { page: null, item: null, area: null };

const normalize = (pathname: string): string => {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PATH_ALIASES[path] ?? path;
};

const matches = (page: NavPage, path: string): boolean =>
  page.match === "exact" ? path === page.to : path === page.to || path.startsWith(`${page.to}/`);

export function navEntries(): NavEntry[] {
  const groups: Array<[NavArea, NavItem[]]> = [
    ...NAV_SECTIONS.map((s): [NavArea, NavItem[]] => [s.id, s.items]),
    ["footer", NAV_FOOTER],
  ];
  return groups.flatMap(([area, items]) =>
    items.flatMap((item) => [
      { area, item, page: item as NavPage },
      ...(item.children ?? []).map((page) => ({ area, item, page })),
    ]),
  );
}

export function activeNav(pathname: string): ActiveNav {
  const path = normalize(pathname);
  let best: ActiveNav = NONE;
  for (const { area, item, page } of navEntries()) {
    if (!matches(page, path)) continue;
    const longer = !best.page || page.to.length > best.page.to.length;
    const childTie = best.page?.to === page.to && page !== item;
    if (longer || childTie) best = { page, item, area };
  }
  return best;
}

export const activePage = (pathname: string): NavPage | null => activeNav(pathname).page;

export const activeArea = (pathname: string): NavArea | null => activeNav(pathname).area;

export const isGroupOpen = (sectionId: NavSectionId, closedGroups: NavSectionId[], active: NavArea | null): boolean =>
  active === sectionId || !closedGroups.includes(sectionId);

export const isItemOpen = (item: NavItem, openItems: string[], activeItem: NavItem | null): boolean =>
  Boolean(item.children?.length) && (activeItem?.id === item.id || openItems.includes(item.id));

export function formatBadge(n: number): string | null {
  if (n <= 0) return null;
  return n > NAV_BADGE_MAX ? `${NAV_BADGE_MAX}+` : String(n);
}

export const sectionBadgeTotal = (section: NavSection, badges: NavBadges): number =>
  section.items.reduce((sum, item) => sum + (item.badge ? badges[item.badge] : 0), 0);
