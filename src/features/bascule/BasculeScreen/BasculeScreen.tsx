import { Outlet } from "react-router";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { BasculeNav } from "../BasculeNav";
import styles from "./BasculeScreen.module.css";

export function BasculeScreen() {
  return (
    <div className={styles.screen}>
      <div className={styles.head} data-print-hide>
        <ScreenHeader eyebrow="Passer au réel sans surprise" title="Bascule" intro={<PageIntro id="bascule" />} />
        <BasculeNav />
      </div>
      <Outlet />
    </div>
  );
}
