import { Link } from "react-router";
import { formatBadge, NAV_BADGES } from "../../../app/navigation";
import { cx } from "../../../lib/cx";
import type { NavSheetRowProps } from "./NavSheetRow.types";
import styles from "./NavSheetRow.module.css";

export function NavSheetRow({ id, to, label, current, icon: Icon, badge, child, action, onNavigate }: NavSheetRowProps) {
  const text = badge ? formatBadge(badge.count) : null;
  const meta = badge ? NAV_BADGES[badge.id] : null;
  const badgeId = `navsheet-badge-${id}`;
  const content = (
    <>
      {Icon && <Icon size={18} strokeWidth={1.75} aria-hidden="true" className={styles.icon} />}
      <span className={styles.label}>{label}</span>
    </>
  );
  return (
    <li className={cx(styles.row, child && styles.child, current && styles.current)}>
      {action || !to ? (
        <button type="button" onClick={onNavigate} className={cx(styles.link, styles.button)}>{content}</button>
      ) : (
        <Link
          to={to} onClick={onNavigate} className={styles.link}
          aria-current={current ? "page" : undefined} aria-describedby={text ? badgeId : undefined}
        >
          {content}
        </Link>
      )}
      {text && meta && (
        <span className={cx(styles.badge, meta.tone === "crit" && styles.crit)}>
          <span aria-hidden="true">{text}</span>
          <span id={badgeId} className="visually-hidden">{meta.label(badge!.count)}</span>
        </span>
      )}
    </li>
  );
}
