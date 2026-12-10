import { useState } from "react";
import { formatEur } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import { formatTick } from "../../../components/BarChart/BarChart.utils";
import { CHART, DOT_RADIUS, EMPTY_TEXT, NOTE } from "./NetWorthChart.constants";
import type { NetWorthChartProps } from "./NetWorthChart.types";
import { plot, toPath } from "./NetWorthChart.utils";
import styles from "./NetWorthChart.module.css";

const { width: W, height: H, left: L, right: R, top: T, bottom: B } = CHART;

export function NetWorthChart({ points }: NetWorthChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length === 0) return <p className={styles.empty}>{EMPTY_TEXT}</p>;
  const { plotted, ticks } = plot(points);
  const first = plotted[0];
  const last = plotted[plotted.length - 1];
  const summary = `Patrimoine net de ${first.label} à ${last.label}, de ${formatEur(first.total)} à ${formatEur(last.total)}, ${NOTE}`;
  const slot = (W - L - R) / plotted.length;
  const shown = hover == null ? null : plotted[hover];
  const edge = hover == null ? "" : hover <= 1 ? styles.tipStart : hover >= plotted.length - 2 && plotted.length > 3 ? styles.tipEnd : "";
  return (
    <div className={styles.wrap}>
      <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t.v}>
            <line className={styles.grid} x1={L} x2={W - R} y1={t.y} y2={t.y} />
            <text className={styles.tick} x={L - 6} y={t.y + 4} textAnchor="end">{formatTick(t.v)}</text>
          </g>
        ))}
        <text className={styles.tick} x={first.x} y={H - 8} textAnchor={plotted.length === 1 ? "middle" : "start"}>{first.label}</text>
        {plotted.length > 1 && <text className={styles.tick} x={last.x} y={H - 8} textAnchor="end">{last.label}</text>}
        {plotted.length > 1 && <path className={styles.line} d={toPath(plotted)} />}
        {shown && <line className={styles.cross} x1={shown.x} x2={shown.x} y1={T} y2={H - B} />}
        <circle className={styles.dot} cx={last.x} cy={last.y} r={DOT_RADIUS} />
        {plotted.map((p, i) => (
          <rect key={p.label} x={p.x - slot / 2} y={0} width={slot} height={H - B} fill="transparent" onPointerEnter={() => setHover(i)} onClick={() => setHover(i)} />
        ))}
      </svg>
      {shown && hover != null && (
        <div className={cx(styles.tip, edge)} style={{ left: `${(shown.x / W) * 100}%` }}>
          <b>{shown.label}</b><br />
          <span className="num">{formatEur(shown.total)}</span>
        </div>
      )}
      <p className={styles.note}>{NOTE}</p>
      <table className="visually-hidden">
        <caption>Patrimoine net par mois, {NOTE}</caption>
        <thead><tr><th scope="col">Mois</th><th scope="col">Patrimoine net</th></tr></thead>
        <tbody>
          {plotted.map((p) => (
            <tr key={p.label}><th scope="row">{p.label}</th><td>{formatEur(p.total)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
