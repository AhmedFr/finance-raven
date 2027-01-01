import type { Envelope } from "../../../domain/caisses/caisses.types";

export interface TableHeadProps {
  envelopes: Envelope[];
  showUnallocated: boolean;
}
