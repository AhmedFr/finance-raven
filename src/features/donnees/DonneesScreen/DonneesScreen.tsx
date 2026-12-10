import { Outlet, useLocation } from "react-router";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { DonneesNav } from "../DonneesNav";
import { DEFAULT_TITLE, INTRO_IDS, TITLES } from "./DonneesScreen.constants";
import styles from "./DonneesScreen.module.css";

export function DonneesScreen() {
  const section = useLocation().pathname.split("/")[2] ?? "";
  return (
    <div className={styles.screen}>
      <div className={styles.head}>
        <ScreenHeader eyebrow="Données" title={TITLES[section] ?? DEFAULT_TITLE} intro={<PageIntro id={INTRO_IDS[section] ?? "comptes"} />} />
        <DonneesNav />
      </div>
      <Outlet />
    </div>
  );
}
