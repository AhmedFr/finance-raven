import type { ControlPoint, ControlPointId, ControlStatus } from "../control.types";
import { CONTROL_FIX } from "../control.constants";

export function makePoint(id: ControlPointId, status: ControlStatus, title: string, detail: string): ControlPoint {
  const fix = CONTROL_FIX[id];
  return { id, status, title, detail, fixPath: fix.path, fixLabel: fix.label };
}

export const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;
