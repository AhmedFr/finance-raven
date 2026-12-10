import { Link } from "react-router";
import { NAV_SECTIONS, useActiveNav } from "../../app/navigation";
import { cx } from "../../lib/cx";
import styles from "./Sidebar.module.css";

export function Sidebar() {
  const { page: current, sectionId } = useActiveNav();
  return (
    <nav className={styles.sidebar} aria-label="Navigation principale">
      <p className={styles.brand}>finance-raven</p>
      {NAV_SECTIONS.map((section) => {
        const labelId = `sidebar-section-${section.id}`;
        const Icon = section.icon;
        return (
          <div key={section.id} className={styles.group} data-active={section.id === sectionId || undefined}>
            <p id={labelId} className={cx(styles.eyebrow, section.id === sectionId && styles.eyebrowActive)}>
              <Icon size={14} aria-hidden="true" />
              {section.label}
            </p>
            <ul className={styles.list} aria-labelledby={labelId}>
              {section.pages.map((page) => (
                <li key={page.to}>
                  <Link to={page.to} className={cx(styles.link, page.to === current?.to && styles.active)} aria-current={page.to === current?.to ? "page" : undefined}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
