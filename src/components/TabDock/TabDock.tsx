import { useState } from "react";
import { Link } from "react-router";
import { Ellipsis } from "lucide-react";
import { DOCK_TABS, useActiveNav } from "../../app/navigation";
import { cx } from "../../lib/cx";
import { NavSheet } from "../NavSheet";
import styles from "./TabDock.module.css";

export function TabDock() {
  const [open, setOpen] = useState(false);
  const { page, sectionId } = useActiveNav();
  const moreActive = sectionId !== null && !DOCK_TABS.some((t) => t.sectionId === sectionId);
  return (
    <>
      <nav className={styles.dock} aria-label="Navigation principale">
        {DOCK_TABS.map(({ to, label, sectionId: tabSection, icon: Icon }) => {
          const current = page?.to === to ? "page" : tabSection === sectionId ? "true" : undefined;
          return (
            <Link key={to} to={to} aria-current={current} className={cx(styles.item, current && styles.active)}>
              <Icon size={20} aria-hidden="true" />
              <span className={styles.label}>{label}</span>
            </Link>
          );
        })}
        <button
          type="button" className={cx(styles.item, styles.more, moreActive && styles.active)}
          aria-haspopup="dialog" aria-expanded={open} aria-current={moreActive ? "true" : undefined}
          onClick={() => setOpen(true)}
        >
          <Ellipsis size={20} aria-hidden="true" />
          <span className={styles.label}>Plus</span>
        </button>
      </nav>
      <NavSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
