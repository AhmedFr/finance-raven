import { NavLink } from "react-router";
import { cx } from "../../../lib/cx";
import { NAV_ITEMS } from "./BudgetNav.constants";
import styles from "./BudgetNav.module.css";

export function BudgetNav() {
  return (
    <nav className={styles.nav} aria-label="Sections Budget">
      {NAV_ITEMS.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>{label}</NavLink>
      ))}
    </nav>
  );
}
