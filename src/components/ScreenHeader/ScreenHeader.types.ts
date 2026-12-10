import type { ReactNode } from "react";

export interface ScreenHeaderProps {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}
