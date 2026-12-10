import { NavLink } from "react-router";
import { cx } from "../../../lib/cx";
import { NAV_ITEMS } from "./ControleNav.constants";
import styles from "./ControleNav.module.css";

export function ControleNav() {
  return (
    <nav className={styles.nav} aria-label="Sections Contrôle">
      {NAV_ITEMS.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>{label}</NavLink>
      ))}
    </nav>
  );
}
