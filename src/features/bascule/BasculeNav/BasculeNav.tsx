import { NavLink } from "react-router";
import { cx } from "../../../lib/cx";
import { NAV_ITEMS } from "./BasculeNav.constants";
import styles from "./BasculeNav.module.css";

export function BasculeNav() {
  return (
    <nav className={styles.nav} aria-label="Sections Bascule" data-print-hide>
      {NAV_ITEMS.map(({ to, label }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>{label}</NavLink>
      ))}
    </nav>
  );
}
