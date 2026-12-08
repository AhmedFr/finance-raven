import type { KindTagProps } from "./KindTag.types";
import { BASCULE_FR } from "../../../i18n/bascule";
import { cx } from "../../../lib/cx";
import styles from "./KindTag.module.css";

export function KindTag({ kind }: KindTagProps) {
  return <span className={cx(styles.tag, styles[kind])} data-kind={kind}>{BASCULE_FR[kind]}</span>;
}
