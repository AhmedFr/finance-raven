import { eurOf } from "../ledger/ledger";
import type { FxRates } from "../fx/quotes.types";
import type { Entry, Profile } from "../model.types";
import type { RepricedInput } from "./forecast.types";

export function repriceForecast({ profile, entries }: { profile: Profile; entries: Entry[] }, fx: FxRates): RepricedInput {
  return {
    profile: { ...profile, fxToEur: fx },
    entries: entries.map((e) =>
      e.status === "recu" && e.currency !== "EUR" && e.eurReceived == null ? { ...e, eurReceived: eurOf(e, profile) } : e,
    ),
  };
}
