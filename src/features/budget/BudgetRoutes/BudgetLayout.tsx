import { Outlet } from "react-router";
import { BudgetNav } from "../BudgetNav";
import styles from "./BudgetRoutes.module.css";

export function BudgetLayout() {
  return (
    <div className={styles.screen}>
      <BudgetNav />
      <Outlet />
    </div>
  );
}
