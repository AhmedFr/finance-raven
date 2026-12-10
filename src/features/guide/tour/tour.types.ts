import type { NavSectionId } from "../../../app/navigation";

export interface TourAnchor {
  selector: string;
  group?: NavSectionId;
  sheet?: boolean;
}

export interface TourStep {
  id: string;
  title: string;
  body: string;
  desktop: TourAnchor | null;
  mobile: TourAnchor | null;
  only?: "desktop" | "mobile";
}

export interface TourRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface TourSize {
  width: number;
  height: number;
}

export interface TourPlacementInput {
  anchor: TourRect | null;
  dialog: TourSize;
  viewport: TourSize;
  desktop: boolean;
}

export interface TourPoint {
  top: number;
  left: number;
}

export interface TourStore {
  active: boolean;
  index: number;
  start: () => void;
  setIndex: (index: number) => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
}
