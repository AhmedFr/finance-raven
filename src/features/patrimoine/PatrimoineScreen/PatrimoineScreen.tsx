import { Card } from "../../../components/Card";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { AccountsCard } from "../AccountsCard";
import { AssetsCard } from "../AssetsCard";
import { usePatrimoineModel } from "../model";
import { LoadError } from "../LoadError";
import { UNAVAILABLE_OFFLINE } from "../messages";
import { NetWorthChart } from "../NetWorthChart";
import { NetWorthSummary } from "../NetWorthSummary";
import { PatrimoineNav } from "../PatrimoineNav";
import styles from "./PatrimoineScreen.module.css";

export function PatrimoineScreen() {
  const { loaded, error, unavailable, retry, netWorth, curve } = usePatrimoineModel();
  return (
    <div className={styles.screen}>
      <div className={styles.head}>
        <ScreenHeader eyebrow="Patrimoine" title="Patrimoine net" intro={<PageIntro id="patrimoine" />} />
        <PatrimoineNav />
      </div>
      {loaded ? (
        <div className={styles.grid}>
          <div className={styles.wide}><NetWorthSummary netWorth={netWorth} /></div>
          <Card title="Évolution">
            <div data-testid="patrimoine-curve"><NetWorthChart points={curve} /></div>
          </Card>
          <AccountsCard lines={netWorth.accounts} />
          <AssetsCard lines={netWorth.assets} />
        </div>
      ) : unavailable ? (
        <p role="status" className={styles.loading}>{UNAVAILABLE_OFFLINE}</p>
      ) : error ? (
        <LoadError subject="le patrimoine" onRetry={retry} />
      ) : (
        <p role="status" className={styles.loading}>Chargement du patrimoine...</p>
      )}
    </div>
  );
}
