import { Outlet } from "react-router";
import { Sidebar } from "../../components/Sidebar";
import { TabDock } from "../../components/TabDock";
import { ProposalHost } from "../../features/caisses/proposal";
import { GuideMenu } from "../../features/guide/GuideMenu";
import { TourHost } from "../../features/guide/tour";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { StorageBanner } from "../../pwa/StorageBanner";
import { cx } from "../../lib/cx";
import { DESKTOP_NAV_QUERY, useNavBadges } from "../navigation";
import styles from "./AppLayout.module.css";

export function AppLayout() {
  const desktop = useMediaQuery(DESKTOP_NAV_QUERY);
  const badges = useNavBadges();
  return (
    <div className={cx(styles.shell, desktop && styles.desktop)}>
      {desktop && <Sidebar badges={badges} />}
      <div className={styles.column}>
        <StorageBanner />
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
      {!desktop && <TabDock badges={badges} />}
      <ProposalHost />
      <GuideMenu />
      <TourHost />
    </div>
  );
}
