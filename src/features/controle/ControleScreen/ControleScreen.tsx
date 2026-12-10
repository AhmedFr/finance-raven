import { Card } from "../../../components/Card";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { ControlPointItem } from "../ControlPointItem";
import { DossierSection } from "../DossierSection";
import { LedgerSection } from "../LedgerSection";
import { ReconciliationBlock } from "../ReconciliationBlock";
import { useControlData } from "../useControlData";
import { useScrollToHash } from "./useScrollToHash";
import styles from "./ControleScreen.module.css";

export function ControleScreen() {
  const m = useControlData();
  useScrollToHash();
  return (
    <section className={styles.screen}>
      <ScreenHeader eyebrow="Pro" title="Contrôle" intro={<PageIntro id="controle" />} />
      <Card title="Points de contrôle">
        <ul className={styles.points} data-testid="control-points">
          {m.points.map((p) => <ControlPointItem key={p.id} point={p} />)}
        </ul>
      </Card>
      <Card>
        <LedgerSection ledger={m.ledger} entries={m.entries} sources={m.sources} accounts={m.accounts} transactions={m.transactions} />
      </Card>
      <Card>
        <ReconciliationBlock entries={m.entries} transactions={m.transactions} ready={m.statementsReady} />
      </Card>
      <Card>
        <DossierSection
          control={{
            today: m.today, ledger: m.ledger, entries: m.entries, sources: m.sources, accounts: m.accounts,
            transactions: m.transactions, declarations: m.declarations, journal: m.journal,
          }}
        />
      </Card>
    </section>
  );
}
