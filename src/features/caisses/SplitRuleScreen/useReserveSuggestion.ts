import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { useForecast, useMicroExitYear } from "../../../data/forecast";
import { monthIndexOfIso, yearOf } from "../../../domain/dates/dates";
import { suggestReserve } from "../../../domain/forecast";
import { useToday } from "../../../hooks/useToday";
import { suggestionYear } from "./suggestionYear";

export function useReserveSuggestion() {
  const currentYear = yearOf(useToday());
  const [params] = useSearchParams();
  const year = suggestionYear(params.get("annee"), currentYear);
  const { forecast, quotes, foreignCurrencies } = useForecast(monthIndexOfIso(`${year}-12-31`));
  const suggestion = useMemo(() => suggestReserve(forecast, year), [forecast, year]);
  const microExitYear = useMicroExitYear(forecast, year);
  return { year, currentYear, microExitYear, suggestion, quotes, currencies: foreignCurrencies };
}
