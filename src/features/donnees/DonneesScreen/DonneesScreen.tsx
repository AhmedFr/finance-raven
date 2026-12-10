import { Outlet, useLocation } from "react-router";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { DonneesNav } from "../DonneesNav";
import { DEFAULT_TITLE, TITLES } from "./DonneesScreen.constants";
import styles from "./DonneesScreen.module.css";

export function DonneesScreen() {
  const section = useLocation().pathname.split("/")[2] ?? "";
  return (
    <div className={styles.screen}>
      <div className={styles.head}>
        <ScreenHeader eyebrow="Données" title={TITLES[section] ?? DEFAULT_TITLE} />
        <DonneesNav />
      </div>
      <Outlet />
    </div>
  );
}
