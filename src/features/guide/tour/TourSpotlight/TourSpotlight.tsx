import { SPOTLIGHT_PADDING } from "../tour.constants";
import type { TourSpotlightProps } from "./TourSpotlight.types";
import styles from "./TourSpotlight.module.css";

export function TourSpotlight({ rect }: TourSpotlightProps) {
  return (
    <div className={styles.layer} aria-hidden="true" data-testid="tour-spotlight" data-full={rect ? undefined : "true"}>
      {rect && (
        <div
          className={styles.hole}
          style={{
            top: rect.top - SPOTLIGHT_PADDING, left: rect.left - SPOTLIGHT_PADDING,
            width: rect.width + SPOTLIGHT_PADDING * 2, height: rect.height + SPOTLIGHT_PADDING * 2,
          }}
        />
      )}
    </div>
  );
}
