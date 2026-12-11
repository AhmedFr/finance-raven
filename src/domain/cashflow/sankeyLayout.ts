import type { CashFlowGraph, SankeyLayout, SankeyLayoutLink, SankeyLayoutNode } from "./cashflow.types";

const DEFAULT_WIDTH = 760;
const DEFAULT_HEIGHT = 400;
const NODE_WIDTH = 14;
const NODE_GAP = 18;
const PAD_TOP = 18;
const PAD_BOTTOM = 18;
const PAD_LEFT = 152;
const PAD_RIGHT = 182;
const MIN_NODE_HEIGHT = 16;

export function computeSankeyLayout(
  graph: CashFlowGraph,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
): SankeyLayout {
  if (graph.total <= 0 || graph.nodes.length === 0) {
    return { width, height, nodes: [], links: [] };
  }

  const usableHeight = height - PAD_TOP - PAD_BOTTOM;
  const colPositions: Record<0 | 1 | 2, number> = {
    0: PAD_LEFT,
    1: Math.round((PAD_LEFT + (width - PAD_RIGHT - NODE_WIDTH)) / 2),
    2: width - PAD_RIGHT - NODE_WIDTH,
  };

  const columns: [typeof graph.nodes, typeof graph.nodes, typeof graph.nodes] = [[], [], []];
  for (const node of graph.nodes) columns[node.column].push(node);

  const layoutNodes = new Map<string, SankeyLayoutNode>();

  for (let col = 0 as 0 | 1 | 2; col <= 2; col = (col + 1) as 0 | 1 | 2) {
    const colNodes = columns[col];
    if (colNodes.length === 0) continue;
    const totalGap = Math.max(0, colNodes.length - 1) * NODE_GAP;
    const available = Math.max(40, usableHeight - totalGap);
    const colSum = colNodes.reduce((s, n) => s + n.amount, 0) || graph.total;
    const rawHeights = colNodes.map((n) => Math.max(MIN_NODE_HEIGHT, (n.amount / colSum) * available));
    const sumHeights = rawHeights.reduce((s, h) => s + h, 0);
    const scale = sumHeights > available ? available / sumHeights : 1;
    const heights = rawHeights.map((h) => h * scale);
    const used = heights.reduce((s, h) => s + h, 0) + totalGap;
    let cursorY = PAD_TOP + (usableHeight - used) / 2;

    colNodes.forEach((node, i) => {
      const h = heights[i];
      layoutNodes.set(node.id, {
        ...node,
        x: colPositions[col],
        y: cursorY,
        width: NODE_WIDTH,
        height: h,
        pct: Math.round((node.amount / graph.total) * 1000) / 10,
      });
      cursorY += h + NODE_GAP;
    });
  }

  const sourceOutTotal = new Map<string, number>();
  const targetInTotal = new Map<string, number>();
  for (const link of graph.links) {
    sourceOutTotal.set(link.source, (sourceOutTotal.get(link.source) ?? 0) + link.value);
    targetInTotal.set(link.target, (targetInTotal.get(link.target) ?? 0) + link.value);
  }

  const sourceOffset = new Map<string, number>();
  const targetOffset = new Map<string, number>();

  const orderedLinks = [...graph.links].sort((a, b) => {
    const sa = layoutNodes.get(a.source);
    const sb = layoutNodes.get(b.source);
    const ta = layoutNodes.get(a.target);
    const tb = layoutNodes.get(b.target);
    if (!sa || !sb || !ta || !tb) return 0;
    return sa.y - sb.y || ta.y - tb.y;
  });

  const layoutLinks: SankeyLayoutLink[] = [];
  for (const link of orderedLinks) {
    const src = layoutNodes.get(link.source);
    const dst = layoutNodes.get(link.target);
    if (!src || !dst) continue;
    const srcDenom = sourceOutTotal.get(link.source) || src.amount || 1;
    const dstDenom = targetInTotal.get(link.target) || dst.amount || 1;
    const h0 = Math.max(1.5, (link.value / srcDenom) * src.height);
    const h1 = Math.max(1.5, (link.value / dstDenom) * dst.height);

    const y0 = src.y + (sourceOffset.get(link.source) ?? 0);
    const y1 = dst.y + (targetOffset.get(link.target) ?? 0);
    sourceOffset.set(link.source, (sourceOffset.get(link.source) ?? 0) + h0);
    targetOffset.set(link.target, (targetOffset.get(link.target) ?? 0) + h1);

    const x0 = src.x + src.width;
    const x1 = dst.x;
    const cx = (x0 + x1) / 2;

    const path = [
      `M ${x0.toFixed(1)} ${y0.toFixed(1)}`,
      `C ${cx.toFixed(1)} ${y0.toFixed(1)}, ${cx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`,
      `L ${x1.toFixed(1)} ${(y1 + h1).toFixed(1)}`,
      `C ${cx.toFixed(1)} ${(y1 + h1).toFixed(1)}, ${cx.toFixed(1)} ${(y0 + h0).toFixed(1)}, ${x0.toFixed(1)} ${(y0 + h0).toFixed(1)}`,
      "Z",
    ].join(" ");

    layoutLinks.push({
      ...link,
      sourceLabel: src.label,
      targetLabel: dst.label,
      pct: Math.round((link.value / graph.total) * 1000) / 10,
      path,
    });
  }

  return { width, height, nodes: [...layoutNodes.values()], links: layoutLinks };
}
