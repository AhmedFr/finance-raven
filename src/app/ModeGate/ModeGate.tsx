import { lazy, Suspense } from "react";
import type { ModeGateProps } from "./ModeGate.types";
import { useModeGate } from "./useModeGate";

const InstanceRoot = lazy(() => import("../../features/instance").then((m) => ({ default: m.InstanceRoot })));

export function ModeGate({ children }: ModeGateProps) {
  const gate = useModeGate();
  if (gate.kind === "local") return <>{children}</>;
  if (gate.kind === "waiting") return null;
  return (
    <Suspense fallback={null}>
      <InstanceRoot info={gate.info}>{children}</InstanceRoot>
    </Suspense>
  );
}
