import type { CSSProperties, Ref } from "react";

export interface TourDialogProps {
  title: string;
  body: string;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}
