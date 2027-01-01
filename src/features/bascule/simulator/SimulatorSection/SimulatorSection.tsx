import { Scale } from "lucide-react";
import { Card } from "../../../../components/Card";
import { AssumptionsList } from "../AssumptionsList";
import { BestSplitPanel } from "../BestSplitPanel";
import { StatusComparison } from "../StatusComparison";
import { VflConditions } from "../VflConditions";
import { SimulatorControls } from "../SimulatorControls";
import { SIM_FR as T } from "../simulator.constants";
import { StatusResultBlock } from "../StatusResultBlock";
import { useSimulatorSection } from "./useSimulatorSection";
import styles from "./SimulatorSection.module.css";

export function SimulatorSection() {
  const sim = useSimulatorSection();
  return (
    <Card icon={Scale} title={T.title}>
      <p className={styles.lede}>{T.lede}</p>
      <SimulatorControls
        years={sim.years} year={sim.year} values={sim.input} revenueHint={sim.revenueHint}
        chargesHint={sim.chargesHint}
        onYearChange={sim.setYear} onChange={sim.patch} onReset={sim.reset}
      />
      {sim.results === null ? (
        <p className={styles.loading} role="status">{T.loading}</p>
      ) : (
        <>
          <StatusComparison rows={sim.comparison} year={sim.year} />
          <VflConditions conditions={sim.vfl} year={sim.year} parts={sim.input.fiscalParts} active={sim.input.microTax === "vfl"} />
          <ul className={styles.results} aria-label={T.results}>
            {sim.results.map((r) => (
              <StatusResultBlock key={r.option} result={r}>
                {r.option === "micro" && <p className={styles.note}>{sim.input.microTax === "vfl" ? T.microVflNote : T.microBaremeNote}</p>}
                {(r.option === "eurl_is" || r.option === "sasu_is") && (
                  <BestSplitPanel best={sim.splits[r.option]} current={r} onUse={sim.patch} />
                )}
              </StatusResultBlock>
            ))}
          </ul>
          <h3 className={styles.subtitle}>{T.assumptions}</h3>
          <AssumptionsList assumptions={sim.assumptions} />
        </>
      )}
      <p className={styles.disclaimer}>{T.disclaimer}</p>
    </Card>
  );
}
