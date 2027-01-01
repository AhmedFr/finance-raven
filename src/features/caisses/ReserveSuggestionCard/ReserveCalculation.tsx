import type { ReserveSuggestion } from "../../../domain/forecast";
import { formatCents } from "../format";
import styles from "./ReserveSuggestionCard.module.css";

const exact = (percent: number) => `${percent.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;

function Line({ label, amount, strong = false }: { label: string; amount: number; strong?: boolean }) {
  return (
    <div className={strong ? styles.total : styles.row}>
      <dt>{label}</dt>
      <dd>{formatCents(amount)}</dd>
    </div>
  );
}

export function ReserveCalculation({ suggestion }: { suggestion: ReserveSuggestion }) {
  const { year, revenue, social, cfp, incomeTax, versementLiberatoire, total, exactPercent, percent } = suggestion;
  return (
    <>
      <dl className={styles.list}>
        <Line label={`Déjà reçu en ${year}`} amount={revenue.received} />
        <Line label="Prévu" amount={revenue.planned} />
        <Line label="Projeté" amount={revenue.projected} />
        <Line label="Revenu attendu" amount={revenue.total} strong />
        <Line label="Cotisations sociales" amount={social} />
        <Line label="CFP (formation professionnelle)" amount={cfp} />
        <Line label={versementLiberatoire ? "Versement libératoire" : "Impôt sur le revenu"} amount={incomeTax} />
        <Line label="Total à garder" amount={total} strong />
      </dl>
      <p className={styles.text}>
        {formatCents(total)} sur {formatCents(revenue.total)}, cela fait {exact(exactPercent)}, arrondi au-dessus : {percent} %.
      </p>
    </>
  );
}
