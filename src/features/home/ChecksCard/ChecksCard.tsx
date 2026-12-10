import { Link } from "react-router";
import { CHECK_ICONS, CHECK_LINKS } from "./ChecksCard.constants";
import type { ChecksCardProps } from "./ChecksCard.types";
import { Card } from "../../../components/Card";
import { Pill } from "../../../components/Pill";
import styles from "./ChecksCard.module.css";

const TONE_LABEL = { good: "OK", warn: "À faire", crit: "Urgent", neutral: "Info" } as const;

export function ChecksCard({ year, checks }: ChecksCardProps) {
  return (
    <Card title="À vérifier">
      {checks.length === 0 ? (
        <p className={styles.empty}>Rien à signaler pour {year}.</p>
      ) : (
        <ul className={styles.list}>
          {checks.map((c) => {
            const Icon = CHECK_ICONS[c.id];
            const link = CHECK_LINKS[c.id];
            return (
              <li key={c.id} className={styles.item} data-testid={`check-${c.id}`}>
                <span className={styles.badge}><Icon size={16} aria-hidden="true" /></span>
                <div>
                  <div className={styles.head}><strong>{c.title}</strong><Pill tone={c.tone}>{TONE_LABEL[c.tone]}</Pill></div>
                  <p className={styles.body}>{c.body}</p>
                  {link && <Link to={link} className={styles.link} aria-label={`Ouvrir : ${c.title}`}>Ouvrir</Link>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
