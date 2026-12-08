import { Outlet } from "react-router";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { BasculeNav } from "../BasculeNav";
import styles from "./BasculeScreen.module.css";

export function BasculeScreen() {
  return (
    <div className={styles.screen}>
      <div className={styles.head} data-print-hide>
        <ScreenHeader eyebrow="Passer au réel sans surprise" title="Bascule" />
        <BasculeNav />
      </div>
      <Outlet />
    </div>
  );
}
