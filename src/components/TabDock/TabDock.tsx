import { Link } from "react-router";
import { Ellipsis } from "lucide-react";
import { DOCK_TABS, NAV_SECTIONS, sectionBadgeTotal, useActiveNav, useNavSheet } from "../../app/navigation";
import { cx } from "../../lib/cx";
import { NavSheet } from "../NavSheet";
import type { TabDockProps } from "./TabDock.types";
import styles from "./TabDock.module.css";

export function TabDock({ badges }: TabDockProps) {
  const open = useNavSheet((s) => s.open);
  const setOpen = useNavSheet((s) => s.setOpen);
  const { page, area } = useActiveNav();
  const moreActive = area !== null && !DOCK_TABS.some((t) => t.sectionId === area);
  const totalOf = (ids: string[]) => NAV_SECTIONS.filter((s) => ids.includes(s.id)).reduce((sum, s) => sum + sectionBadgeTotal(s, badges), 0);
  const dockIds: string[] = DOCK_TABS.map((t) => t.sectionId);
  const moreTotal = totalOf(NAV_SECTIONS.map((s) => s.id).filter((id) => !dockIds.includes(id)));
  return (
    <>
      <nav className={styles.dock} aria-label="Navigation principale">
        {DOCK_TABS.map(({ to, label, sectionId, icon: Icon }) => {
          const current = page?.to === to ? "page" : sectionId === area ? "true" : undefined;
          return (
            <Link key={to} to={to} aria-current={current} data-tour={`dock-${sectionId}`} className={cx(styles.item, current && styles.active)}>
              <Icon size={20} aria-hidden="true" />
              <span className={styles.label}>{label}</span>
              {totalOf([sectionId]) > 0 && <span className={styles.dot} aria-hidden="true" />}
            </Link>
          );
        })}
        <button
          type="button" className={cx(styles.item, styles.more, moreActive && styles.active)} data-tour="dock-more"
          aria-haspopup="dialog" aria-expanded={open} aria-current={moreActive ? "true" : undefined}
          onClick={() => setOpen(true)}
        >
          <Ellipsis size={20} aria-hidden="true" />
          <span className={styles.label}>Plus</span>
          {moreTotal > 0 && <span className={styles.dot} aria-hidden="true" />}
        </button>
      </nav>
      <NavSheet open={open} onClose={() => setOpen(false)} badges={badges} />
    </>
  );
}
