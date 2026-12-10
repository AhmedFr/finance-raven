import { NavLink } from "react-router";
import { cx } from "../../../lib/cx";
import { NAV_ITEMS } from "./PatrimoineNav.constants";
import styles from "./PatrimoineNav.module.css";

export function PatrimoineNav() {
  return (
    <nav className={styles.nav} aria-label="Sections Patrimoine">
      {NAV_ITEMS.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>{label}</NavLink>
      ))}
    </nav>
  );
}
