import type { CurvePoint } from "../../../domain/networth";

export interface NetWorthChartProps {
  points: CurvePoint[];
}

export interface PlotPoint {
  x: number;
  y: number;
  label: string;
  total: number;
}
