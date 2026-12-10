import type { ActiveNav, NavItem } from "../../app/navigation";

const childIsPage = (item: NavItem, active: ActiveNav) => Boolean(item.children?.some((child) => child.to === active.page?.to));

export const isItemTrail = (item: NavItem, active: ActiveNav) =>
  active.item?.id === item.id && childIsPage(item, active);

export const isItemCurrent = (item: NavItem, active: ActiveNav) =>
  active.item?.id === item.id && active.page?.to === item.to && !childIsPage(item, active);
