import { NavLink } from "react-router";
import { cx } from "../../../lib/cx";
import { NAV_ITEMS } from "./DonneesNav.constants";
import styles from "./DonneesNav.module.css";

export function DonneesNav() {
  return (
    <nav className={styles.nav} aria-label="Sections Données">
      {NAV_ITEMS.map(({ to, label }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>{label}</NavLink>
      ))}
    </nav>
  );
}
