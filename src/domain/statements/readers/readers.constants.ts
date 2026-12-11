import type { ReaderId, ReaderInfo } from "../statements.types";

const CHECKED_ON = "2026-12-10";

export const READERS: ReaderInfo[] = [
  {
    id: "wise",
    bank: "Wise",
    label: "Wise (relevé de solde CSV)",
    format: "csv",
    source: {
      title: "Wise, relevé de solde CSV (en-tête cité sur la liste KMyMoney, 2023)",
      url: "https://mail.kde.org/pipermail/kmymoney/2023-March/004063.html",
      checkedOn: CHECKED_ON,
    },
    verified: false,
  },
  {
    id: "revolut",
    bank: "Revolut",
    label: "Revolut (relevé de compte CSV)",
    format: "csv",
    source: {
      title: "Revolut Community, colonnes de l'export CSV",
      url: "https://community.revolut.com/t/since-october-2021-csv-exports-stopped-including-exchange-rate-information/210423",
      checkedOn: CHECKED_ON,
    },
    verified: false,
  },
  {
    id: "lcl-csv",
    bank: "LCL",
    label: "LCL (export CSV)",
    format: "csv",
    source: {
      title: "LCL, questions fréquentes sur la gestion des comptes (colonnes non documentées publiquement)",
      url: "https://www.lcl.fr/questions-frequentes/gerer-mes-comptes",
      checkedOn: CHECKED_ON,
    },
    verified: false,
  },
  {
    id: "lcl-ofx",
    bank: "LCL",
    label: "LCL (export OFX, Money)",
    format: "ofx",
    source: {
      title: "LCL, questions fréquentes sur la gestion des comptes (export OFX non documenté publiquement)",
      url: "https://www.lcl.fr/questions-frequentes/gerer-mes-comptes",
      checkedOn: CHECKED_ON,
    },
    verified: false,
  },
  {
    id: "lcl-pdf",
    bank: "LCL",
    label: "LCL (relevé mensuel PDF)",
    format: "pdf",
    source: {
      title: "LCL, relevé de compte mensuel PDF (vérifié sur un relevé réel)",
      url: "https://www.lcl.fr/questions-frequentes/gerer-mes-comptes",
      checkedOn: "2026-12-11",
    },
    verified: true,
  },
  {
    id: "trade-republic-pdf",
    bank: "Trade Republic",
    label: "Trade Republic (relevé de compte PDF)",
    format: "pdf",
    source: {
      title: "Trade Republic, relevé de compte PDF (vérifié sur un relevé réel)",
      url: "https://support.traderepublic.com",
      checkedOn: "2026-12-11",
    },
    verified: true,
  },
  {
    id: "indy",
    bank: "Indy",
    label: "Indy (relevé de compte CSV)",
    format: "csv",
    source: {
      title: "Indy, relevé de compte mensuel CSV (vérifié sur un relevé réel)",
      url: "https://aide.indy.fr",
      checkedOn: "2026-12-11",
    },
    verified: true,
  },
  {
    id: "ofx",
    bank: "OFX",
    label: "OFX générique (SGML v1 et XML v2)",
    format: "ofx",
    source: {
      title: "Open Financial Exchange, présentation du format",
      url: "https://en.wikipedia.org/wiki/Open_Financial_Exchange",
      checkedOn: CHECKED_ON,
    },
    verified: false,
  },
  {
    id: "csv-mapping",
    bank: "CSV",
    label: "CSV avec correspondance de colonnes",
    format: "csv",
    source: {
      title: "RFC 4180, format CSV; colonnes choisies par l'utilisateur",
      url: "https://www.rfc-editor.org/rfc/rfc4180",
      checkedOn: CHECKED_ON,
    },
    verified: false,
  },
];

export function readerInfo(id: ReaderId): ReaderInfo {
  const info = READERS.find((reader) => reader.id === id);
  if (!info) throw new Error(`Lecteur inconnu : ${id}`);
  return info;
}
