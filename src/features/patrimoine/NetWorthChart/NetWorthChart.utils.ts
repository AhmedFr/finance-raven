import { MONTHS_SHORT } from "../../../domain/format/format";
import type { CurvePoint } from "../../../domain/networth";
import { niceStep } from "../../../components/BarChart/BarChart.utils";
import { CHART } from "./NetWorthChart.constants";
import type { PlotPoint } from "./NetWorthChart.types";

export const monthLabel = (month: string): string => {
  const [y, m] = month.split("-").map(Number);
  return `${MONTHS_SHORT[m - 1]} ${y}`;
};

export function buildScale(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.1 || Math.max(1, Math.abs(max) * 0.1);
  const lo = min - pad;
  const hi = max + pad;
  const step = niceStep((hi - lo) / 3);
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

export function plot(points: CurvePoint[]) {
  const { width, height, left, right, top, bottom } = CHART;
  const { lo, hi, ticks } = buildScale(points.map((p) => p.total));
  const innerW = width - left - right;
  const innerH = height - top - bottom;
  const xOf = (i: number) => (points.length === 1 ? left + innerW / 2 : left + (i / (points.length - 1)) * innerW);
  const yOf = (v: number) => top + innerH - ((v - lo) / (hi - lo)) * innerH;
  const plotted: PlotPoint[] = points.map((p, i) => ({ x: xOf(i), y: yOf(p.total), label: monthLabel(p.month), total: p.total }));
  return { plotted, ticks: ticks.map((v) => ({ v, y: yOf(v) })) };
}

export const toPath = (pts: PlotPoint[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("");
