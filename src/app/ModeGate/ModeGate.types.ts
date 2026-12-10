import type { ReactNode } from "react";
import type { InstanceInfo } from "../../instance/api/contract";

export interface ModeGateProps {
  children: ReactNode;
}

export type GateState =
  | { kind: "local" }
  | { kind: "waiting" }
  | { kind: "instance"; info?: InstanceInfo };
