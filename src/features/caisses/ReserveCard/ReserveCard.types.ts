import type { ReserveStatus } from "../../../domain/caisses";

export interface ReserveCardProps {
  status: ReserveStatus;
  label: string;
}
