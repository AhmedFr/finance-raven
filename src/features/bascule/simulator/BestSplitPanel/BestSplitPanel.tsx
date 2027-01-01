import { TriangleAlert } from "lucide-react";
import { Button } from "../../../../components/Button";
import { SIM_FR as T } from "../simulator.constants";
import { splitGain, splitSentence } from "../simulatorFormat";
import type { BestSplitPanelProps } from "./BestSplitPanel.types";
import styles from "./BestSplitPanel.module.css";

export function BestSplitPanel({ best, current, onUse }: BestSplitPanelProps) {
  if (!best) return <p className={styles.pending} role="status">{T.computing}</p>;
  const warnings = best.result.warnings.filter((w) => !current.warnings.includes(w));
  return (
    <div className={styles.box}>
      <p>{splitSentence(best, current.netInPocket.mid)}</p>
      {warnings.map((w) => <p key={w} className={styles.warning}><TriangleAlert size={16} aria-hidden="true" />{w}</p>)}
      <p className={styles.note}>{T.splitMeaning}</p>
      {splitGain(best, current.netInPocket.mid) > 0 && (
        <Button className={styles.use} onClick={() => onUse({ salaryShare: best.salaryShare, dividendShare: best.dividendShare })}>{T.useSplit}</Button>
      )}
    </div>
  );
}
