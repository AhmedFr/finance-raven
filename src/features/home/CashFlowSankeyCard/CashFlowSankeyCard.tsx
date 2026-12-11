import { useMemo, useState } from "react";
import { Card } from "../../../components/Card";
import { buildBankCashFlow, buildYearCashFlow, computeSankeyLayout } from "../../../domain/cashflow";
import type { CashFlowMode, SankeyLayoutLink, SankeyLayoutNode } from "../../../domain/cashflow";
import { formatEur } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import { useAppStore } from "../../../store/appStore";
import { useStatementsData } from "../../donnees/data";
import type { CashFlowSankeyCardProps } from "./CashFlowSankeyCard.types";
import styles from "./CashFlowSankeyCard.module.css";

type Focus =
  | { kind: "none" }
  | { kind: "node"; node: SankeyLayoutNode }
  | { kind: "link"; link: SankeyLayoutLink };

const fmtPct = (pct: number) => `${pct.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function CashFlowSankeyCard({ year, ledger }: CashFlowSankeyCardProps) {
  const profile = useAppStore((s) => s.profile);
  const expenses = useAppStore((s) => s.expenses);
  const caisses = useAppStore((s) => s.caisses);
  const categories = useAppStore((s) => s.budget.categories);
  const statementsData = useStatementsData();
  const [mode, setMode] = useState<CashFlowMode>("year");
  const [focus, setFocus] = useState<Focus>({ kind: "none" });

  const hasBankData = useMemo(
    () => statementsData.transactions.some((tx) => tx.date.startsWith(`${year}-`) && tx.transferPairId === null),
    [statementsData.transactions, year],
  );
  const effectiveMode: CashFlowMode = mode === "bank" && hasBankData ? "bank" : "year";

  const graph = useMemo(() => {
    if (effectiveMode === "bank") {
      return buildBankCashFlow({
        year,
        accounts: statementsData.accounts,
        transactions: statementsData.transactions,
        categories,
        fx: profile.fxToEur,
      });
    }
    return buildYearCashFlow({ year, ledger, profile, expenses, caisses });
  }, [effectiveMode, year, statementsData.accounts, statementsData.transactions, categories, profile, ledger, expenses, caisses]);

  const layout = useMemo(() => computeSankeyLayout(graph), [graph]);
  const midNodes = useMemo(() => layout.nodes.filter((node) => node.column === 1), [layout.nodes]);

  const isLinkHighlighted = (link: SankeyLayoutLink): boolean => {
    if (focus.kind === "none") return false;
    if (focus.kind === "link") return focus.link.id === link.id;
    return link.source === focus.node.id || link.target === focus.node.id;
  };

  const isNodeDimmed = (node: SankeyLayoutNode): boolean => {
    if (focus.kind === "none") return false;
    if (focus.kind === "link") return node.id !== focus.link.source && node.id !== focus.link.target;
    if (node.id === focus.node.id) return false;
    return !layout.links.some(
      (link) =>
        (link.source === focus.node.id && link.target === node.id) ||
        (link.target === focus.node.id && link.source === node.id),
    );
  };

  const modeSwitch = hasBankData ? (
    <div className={styles.switch} role="tablist" aria-label="Source du flux de trésorerie" data-testid="sankey-mode-switch">
      <button
        type="button"
        role="tab"
        aria-selected={effectiveMode === "year"}
        className={cx(styles.tab, effectiveMode === "year" && styles.tabActive)}
        onClick={() => { setMode("year"); setFocus({ kind: "none" }); }}
      >
        Fiscal {year}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={effectiveMode === "bank"}
        className={cx(styles.tab, effectiveMode === "bank" && styles.tabActive)}
        onClick={() => { setMode("bank"); setFocus({ kind: "none" }); }}
      >
        Relevés {year}
      </button>
    </div>
  ) : undefined;

  return (
    <Card tone="white" title={`Flux de trésorerie · ${year}`} action={modeSwitch}>
      {graph.total <= 0 ? (
        <p className={styles.empty}>{graph.subtitle}</p>
      ) : (
        <div className={styles.wrap} data-testid="cashflow-sankey" onMouseLeave={() => setFocus({ kind: "none" })}>
          <div className={styles.statusBar} role="status" data-testid="sankey-status">
            {focus.kind === "none" && (
              <>
                <span className={styles.statusLabel}>{graph.subtitle}</span>
                <span className={styles.statusValue}>{formatEur(graph.total)}</span>
              </>
            )}
            {focus.kind === "node" && (
              <>
                <span className={styles.statusLabel}>{focus.node.label}</span>
                <span className={styles.statusValue}>{formatEur(focus.node.amount)} · {fmtPct(focus.node.pct)}</span>
              </>
            )}
            {focus.kind === "link" && (
              <>
                <span className={styles.statusLabel}>{focus.link.sourceLabel} → {focus.link.targetLabel}</span>
                <span className={styles.statusValue}>{formatEur(focus.link.value)} · {fmtPct(focus.link.pct)}</span>
              </>
            )}
          </div>

          <div className={styles.svgWrap}>
            <svg
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              className={styles.svg}
              role="img"
              aria-label={`Diagramme de flux de trésorerie ${year}, total ${formatEur(graph.total)}`}
            >
              {layout.links.map((link) => {
                const active = isLinkHighlighted(link);
                const dimmed = focus.kind !== "none" && !active;
                return (
                  <path
                    key={link.id}
                    d={link.path}
                    className={cx(
                      styles.link,
                      styles[`tone_${link.tone}`],
                      active ? styles.linkActive : dimmed ? styles.linkDim : styles.linkIdle,
                    )}
                    onMouseEnter={() => setFocus({ kind: "link", link })}
                    onClick={() => setFocus((prev) => (prev.kind === "link" && prev.link.id === link.id ? { kind: "none" } : { kind: "link", link }))}
                  >
                    <title>{`${link.sourceLabel} → ${link.targetLabel} : ${formatEur(link.value)} (${fmtPct(link.pct)})`}</title>
                  </path>
                );
              })}

              {layout.nodes.map((node) => {
                const dimmed = isNodeDimmed(node);
                const cy = node.y + node.height / 2;
                const labelX = node.column === 0 ? node.x - 10 : node.column === 2 ? node.x + node.width + 10 : node.x + node.width / 2;
                const anchor = node.column === 0 ? "end" : node.column === 2 ? "start" : "middle";
                const compact = node.height < 26;
                const labelY = node.column === 1 && compact ? node.y - 6 : compact ? cy + 4 : cy - 3;
                const amountY = cy + 12;

                return (
                  <g
                    key={node.id}
                    className={cx(styles.nodeRect, dimmed && styles.nodeDim)}
                    onMouseEnter={() => setFocus({ kind: "node", node })}
                    onClick={() => setFocus((prev) => (prev.kind === "node" && prev.node.id === node.id ? { kind: "none" } : { kind: "node", node }))}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={node.width}
                      height={node.height}
                      rx={3}
                      className={styles[`tone_${node.tone}`]}
                    >
                      <title>{`${node.label} : ${formatEur(node.amount)} (${fmtPct(node.pct)})`}</title>
                    </rect>
                    {compact && node.column !== 1 ? (
                      <text x={labelX} y={labelY} textAnchor={anchor} className={styles.nodeLabel}>
                        {truncate(node.label, 16)} · {formatEur(node.amount)}
                      </text>
                    ) : (
                      <>
                        <text x={labelX} y={labelY} textAnchor={anchor} className={styles.nodeLabel}>
                          {truncate(node.label, node.column === 1 ? 22 : 20)}
                        </text>
                        {!(node.column === 1 && compact) && (
                          <text x={labelX} y={amountY} textAnchor={anchor} className={styles.nodeAmount}>
                            {formatEur(node.amount)} · {fmtPct(node.pct)}
                          </text>
                        )}
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <ul className={styles.summaryList} aria-label="Synthèse des flux">
            {midNodes.map((node) => (
              <li key={node.id} className={styles.summaryItem}>
                <span className={styles.summaryTop}>
                  <span className={cx(styles.dot, styles[`dot_${node.tone}`])} aria-hidden="true" />
                  {node.label}
                </span>
                <span className={styles.summaryBottom}>
                  <span className={styles.summaryAmount}>{formatEur(node.amount)}</span>
                  <span className={styles.summaryPct}>{fmtPct(node.pct)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
