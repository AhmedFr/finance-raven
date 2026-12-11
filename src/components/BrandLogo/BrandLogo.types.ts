export type BrandLogoSize = "xs" | "sm" | "md" | "lg";

export interface BrandLogoProps {
  label: string;
  size?: BrandLogoSize;
  className?: string;
}
