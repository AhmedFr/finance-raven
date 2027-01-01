import type { FxQuote } from "../../domain/fx/quotes.types";
import { formatDay } from "../../domain/format/format";
import type { ForeignCurrency } from "../../domain/model.types";
import type { FxNoteProps } from "./FxNote.types";
import styles from "./FxNote.module.css";

const SYMBOLS: Record<ForeignCurrency, string> = { USD: "$", GBP: "£", CHF: "CHF" };

const formatRate = (rate: number) => rate.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 4 });

const originOf = (quote: FxQuote) =>
  quote.source === "bce" && quote.date ? `taux BCE du ${formatDay(quote.date)}` : "taux saisi dans Réglages";

export function FxNote({ quotes, currencies }: FxNoteProps) {
  if (currencies.length === 0) return null;
  return (
    <ul className={styles.note} data-testid="fx-note">
      {currencies.map((currency) => (
        <li key={currency}>
          <span className="num">1 {SYMBOLS[currency]} = {formatRate(quotes[currency].rate)} €</span>, {originOf(quotes[currency])}
        </li>
      ))}
    </ul>
  );
}
