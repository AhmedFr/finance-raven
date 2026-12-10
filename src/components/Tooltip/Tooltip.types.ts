import type { ReactNode } from "react";

export interface TooltipProps {
  label: string;
  disabled?: boolean;
  children: ReactNode;
}

export interface TooltipPosition {
  left: number;
  top: number;
}
