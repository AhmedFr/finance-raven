import type { ReactNode } from "react";

export interface NavSheetGroupProps {
  id: string;
  label: string;
  active: boolean;
  children: ReactNode;
}
