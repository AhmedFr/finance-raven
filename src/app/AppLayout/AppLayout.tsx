import { Outlet } from "react-router";
import { Sidebar } from "../../components/Sidebar";
import { TabDock } from "../../components/TabDock";
import { ProposalHost } from "../../features/caisses/proposal";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { StorageBanner } from "../../pwa/StorageBanner";
import { cx } from "../../lib/cx";
import { DESKTOP_NAV_QUERY } from "../navigation";
import styles from "./AppLayout.module.css";

export function AppLayout() {
  const desktop = useMediaQuery(DESKTOP_NAV_QUERY);
  return (
    <div className={cx(styles.shell, desktop && styles.desktop)}>
      {desktop && <Sidebar />}
      <div className={styles.column}>
        <StorageBanner />
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
      {!desktop && <TabDock />}
      <ProposalHost />
    </div>
  );
}
