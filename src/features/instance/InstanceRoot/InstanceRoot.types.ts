import type { ReactNode } from "react";
import type { InstanceInfo } from "../../../instance/api/contract";

export interface InstanceRootProps {
  children: ReactNode;
  info?: InstanceInfo | null;
}
