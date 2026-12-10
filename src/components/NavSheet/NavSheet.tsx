import { Link } from "react-router";
import { NAV_SECTIONS, useActiveNav } from "../../app/navigation";
import { cx } from "../../lib/cx";
import { Drawer } from "../Drawer";
import type { NavSheetProps } from "./NavSheet.types";
import styles from "./NavSheet.module.css";

export function NavSheet({ open, onClose }: NavSheetProps) {
  const { page: current, sectionId } = useActiveNav();
  return (
    <Drawer open={open} title="Toutes les pages" onClose={onClose}>
      <nav className={styles.nav} aria-label="Toutes les pages">
        {NAV_SECTIONS.map((section) => {
          const labelId = `navsheet-section-${section.id}`;
          return (
            <div key={section.id} className={styles.group}>
              <p id={labelId} className={cx(styles.eyebrow, section.id === sectionId && styles.eyebrowActive)}>{section.label}</p>
              <ul className={styles.list} aria-labelledby={labelId}>
                {section.pages.map((page) => (
                  <li key={page.to}>
                    <Link to={page.to} onClick={onClose} className={cx(styles.link, page.to === current?.to && styles.active)} aria-current={page.to === current?.to ? "page" : undefined}>
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
    </Drawer>
  );
}
