import { Outlet } from "react-router";
import { ControleNav } from "../ControleNav";
import styles from "./ControleRoutes.module.css";

export function ControleLayout() {
  return (
    <div className={styles.screen}>
      <ControleNav />
      <Outlet />
    </div>
  );
}
