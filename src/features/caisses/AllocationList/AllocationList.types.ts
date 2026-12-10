import type { Allocation } from "../../../domain/caisses";

export interface AllocationListProps {
  allocations: Allocation[];
  onRemove: (id: string) => void;
}
