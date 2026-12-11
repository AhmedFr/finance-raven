import { ScreenHeader } from "../../../components/ScreenHeader";
import { YearSwitch } from "../../../components/YearSwitch";
import { PageIntro } from "../../guide/PageIntro";
import { StartChecklist } from "../../guide/checklist";
import { TourOffer } from "../../guide/TourOffer";
import { CaissesCard } from "../../caisses/CaissesCard";
import { AvailableTile } from "../AvailableTile";
import { BudgetSlot } from "../BudgetSlot";
import { CashFlowSankeyCard } from "../CashFlowSankeyCard";
import { ChecksCard } from "../ChecksCard";
import { DeadlinesTile } from "../DeadlinesTile";
import { InstallHint } from "../InstallHint";
import { KeepAsideHero } from "../KeepAsideHero";
import { KpiRow } from "../KpiRow";
import { MonthlyChartCard } from "../MonthlyChartCard";
import { NetWorthTile } from "../NetWorthTile";
import { useDashboardModel } from "../useDashboardModel";
import styles from "./HomeScreen.module.css";

export function HomeScreen() {
  const d = useDashboardModel();
  return (
    <>
      <ScreenHeader eyebrow="Tableau de bord" title="finance-raven" intro={<PageIntro id="accueil" />}>
        <YearSwitch years={d.years} value={d.year} onChange={d.setYear} />
      </ScreenHeader>
      <TourOffer />
      <StartChecklist />
      <InstallHint />
      <KeepAsideHero keep={d.keep} vfl={d.profile.versementLiberatoire} nextDueStatus={d.nextDueStatus} />
      <div className={styles.grid}>
        <NetWorthTile netWorth={d.netWorth} loaded={d.loaded} error={d.error} unavailable={d.unavailable} onRetry={d.retry} />
        <AvailableTile available={d.available} loaded={d.loaded} error={d.error} unavailable={d.unavailable} hasAccounts={d.netWorth.accounts.length > 0} onRetry={d.retry} />
        <BudgetSlot />
        <CaissesCard />
        <DeadlinesTile deadlines={d.deadlines} />
        <ChecksCard year={d.year} checks={d.checks} />
        <div className={styles.wide}>
          <KpiRow year={d.year} stats={d.stats} netReceived={d.netReceived} monthlyBudget={d.profile.monthlyBudget} cap={d.cap} isCreationYear={d.isCreationYear} />
        </div>
        <div className={styles.wide}>
          <CashFlowSankeyCard year={d.year} ledger={d.ledger} />
        </div>
        <div className={styles.wide}>
          <MonthlyChartCard year={d.year} series={d.series} />
        </div>
      </div>
    </>
  );
}
