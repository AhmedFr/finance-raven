export type CashFlowTone = "income" | "tax" | "pro" | "living" | "saving" | "neutral";
export type CashFlowMode = "year" | "bank";

export interface CashFlowNode {
  id: string;
  label: string;
  column: 0 | 1 | 2;
  amount: number;
  tone: CashFlowTone;
}

export interface CashFlowLink {
  id: string;
  source: string;
  target: string;
  value: number;
  tone: CashFlowTone;
}

export interface CashFlowGraph {
  mode: CashFlowMode;
  total: number;
  subtitle: string;
  nodes: CashFlowNode[];
  links: CashFlowLink[];
}

export interface SankeyLayoutNode extends CashFlowNode {
  x: number;
  y: number;
  width: number;
  height: number;
  pct: number;
}

export interface SankeyLayoutLink extends CashFlowLink {
  sourceLabel: string;
  targetLabel: string;
  pct: number;
  path: string;
}

export interface SankeyLayout {
  width: number;
  height: number;
  nodes: SankeyLayoutNode[];
  links: SankeyLayoutLink[];
}
