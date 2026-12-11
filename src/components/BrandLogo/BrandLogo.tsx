import { matchBrand } from "../../domain/expenses/brands";
import { cx } from "../../lib/cx";
import type { BrandLogoProps, BrandLogoSize } from "./BrandLogo.types";
import styles from "./BrandLogo.module.css";

const ICON_PX: Record<BrandLogoSize, number> = {
  xs: 12,
  sm: 15,
  md: 20,
  lg: 24,
};

export function BrandLogo({ label, size = "md", className }: BrandLogoProps) {
  const brand = matchBrand(label);
  const px = ICON_PX[size];
  return (
    <span
      className={cx(styles.logo, styles[size], className)}
      style={{ backgroundColor: brand.bg, color: brand.fg }}
      data-testid="brand-logo"
      data-brand={brand.id}
      aria-hidden="true"
    >
      {brand.path ? (
        <svg viewBox="0 0 24 24" width={px} height={px} className={styles.svg} fill="currentColor">
          <path d={brand.path} />
        </svg>
      ) : (
        <span>{brand.short}</span>
      )}
    </span>
  );
}
