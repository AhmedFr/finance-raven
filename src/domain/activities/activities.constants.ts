export interface InvoiceMentionSuggestion {
  id: string;
  text: string;
  when: string;
  sourceUrl: string;
}

export const INVOICE_MENTION_SUGGESTIONS: InvoiceMentionSuggestion[] = [
  {
    id: "franchise-293b",
    text: "TVA non applicable, art. 293 B du CGI",
    when: "Tu es en franchise en base de TVA.",
    sourceUrl: "https://entreprendre.service-public.gouv.fr/vosdroits/F23208",
  },
  {
    id: "autoliquidation-ue",
    text: "Autoliquidation",
    when: "Ton client est un professionnel établi dans un autre pays de l'Union européenne.",
    sourceUrl: "https://entreprendre.service-public.gouv.fr/vosdroits/F23208",
  },
  {
    id: "hors-ue-259-1",
    text: "TVA non applicable, art. 259-1 du CGI",
    when: "Tu factures une prestation de services à un client professionnel hors de l'Union européenne.",
    sourceUrl: "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006069577",
  },
];
