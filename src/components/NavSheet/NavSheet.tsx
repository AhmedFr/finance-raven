import { BookOpen } from "lucide-react";
import { NAV_FOOTER, NAV_SECTIONS, useActiveNav, useGuideRequest } from "../../app/navigation";
import type { NavItem } from "../../app/navigation";
import { Drawer } from "../Drawer";
import type { NavSheetProps } from "./NavSheet.types";
import { NavSheetGroup } from "./NavSheetGroup";
import { NavSheetRow } from "./NavSheetRow";
import styles from "./NavSheet.module.css";

export function NavSheet({ open, onClose, badges }: NavSheetProps) {
  const { page, area } = useActiveNav();
  const isCurrent = (to: string) => page?.to === to;
  const isItemCurrent = (item: NavItem) => isCurrent(item.to) && !item.children?.some((child) => isCurrent(child.to));
  const askGuide = () => {
    useGuideRequest.getState().request();
    onClose();
  };
  return (
    <Drawer open={open} title="Toutes les pages" onClose={onClose}>
      <nav className={styles.nav} aria-label="Toutes les pages">
        {NAV_SECTIONS.map((section) => (
          <NavSheetGroup key={section.id} id={section.id} label={section.label} active={section.id === area}>
            {section.items.flatMap((item) => [
              <NavSheetRow
                key={item.id} id={item.id} to={item.to} label={item.label} icon={item.icon} current={isItemCurrent(item)}
                badge={item.badge ? { id: item.badge, count: badges[item.badge] } : undefined} onNavigate={onClose}
              />,
              ...(item.children ?? []).map((child) => (
                <NavSheetRow key={child.to} id={`${item.id}-${child.to}`} to={child.to} label={child.label} current={isCurrent(child.to)} child onNavigate={onClose} />
              )),
            ])}
          </NavSheetGroup>
        ))}
        <NavSheetGroup id="application" label="Application" active={area === "footer"}>
          {NAV_FOOTER.map((item) => (
            <NavSheetRow key={item.id} id={item.id} to={item.to} label={item.label} icon={item.icon} current={isCurrent(item.to)} onNavigate={onClose} />
          ))}
          <NavSheetRow id="guide" label="Guide" icon={BookOpen} current={false} action onNavigate={askGuide} />
        </NavSheetGroup>
      </nav>
    </Drawer>
  );
}
