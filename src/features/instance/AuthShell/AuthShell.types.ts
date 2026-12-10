import type { ReactNode } from "react";

export interface AuthShellProps {
  title: string;
  lede?: string;
  focusKey?: string | null;
  children: ReactNode;
}
