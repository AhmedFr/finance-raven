import { Link } from "react-router";
import { Pill } from "../../../components/Pill";
import { STATUS_LABELS, STATUS_TONES } from "./ControlPointItem.constants";
import type { ControlPointItemProps } from "./ControlPointItem.types";
import styles from "./ControlPointItem.module.css";

export function ControlPointItem({ point }: ControlPointItemProps) {
  return (
    <li className={styles.item} data-testid={`control-point-${point.id}`}>
      <div className={styles.head}>
        <h3 className={styles.title}>{point.title}</h3>
        <Pill tone={STATUS_TONES[point.status]}>{STATUS_LABELS[point.status]}</Pill>
      </div>
      <p className={styles.detail}>{point.detail}</p>
      <Link to={point.fixPath} className={styles.link}>{point.fixLabel}</Link>
    </li>
  );
}
