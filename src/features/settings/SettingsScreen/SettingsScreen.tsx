import { ScreenHeader } from "../../../components/ScreenHeader";
import { useInstanceStatus } from "../../../instance";
import { PageIntro } from "../../guide/PageIntro";
import { CaissesSection } from "../../caisses/CaissesSection";
import { AboutSection } from "../AboutSection";
import { BackupSection } from "../BackupSection";
import { BudgetSection } from "../BudgetSection";
import { ControlSection } from "../ControlSection";
import { DangerSection } from "../DangerSection";
import { DataSection } from "../DataSection";
import { GuideSection } from "../GuideSection";
import { InstanceSection } from "../InstanceSection";
import { ProfileSection } from "../ProfileSection";
import { RatesSection } from "../RatesSection";
import { ShareSection } from "../ShareSection";
import { SourcesSection } from "../SourcesSection";
import styles from "./SettingsScreen.module.css";

export function SettingsScreen() {
  const instance = useInstanceStatus((s) => s.mode === "instance");
  return (
    <>
      <ScreenHeader eyebrow={instance ? "Données sur ton instance" : "Tout reste sur cet appareil"} title="Réglages" intro={<PageIntro id="reglages" />} />
      <GuideSection />
      <InstanceSection />
      <DataSection />
      <CaissesSection />
      <BudgetSection />
      <ControlSection />
      <ProfileSection />
      <SourcesSection />
      <RatesSection />
      <div className={styles.grid}>
        <BackupSection />
        <ShareSection />
      </div>
      <DangerSection />
      <AboutSection />
    </>
  );
}
