export interface OfxTransaction {
  date: string;
  amount: number;
  name: string;
  memo: string;
  fitid: string;
}

export interface OfxLedger {
  amount: number;
  date: string | null;
}

export interface OfxStatement {
  currency: string | null;
  bankId: string | null;
  accountId: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  ledger: OfxLedger | null;
  transactions: OfxTransaction[];
}

export interface OfxDocument {
  org: string | null;
  statements: OfxStatement[];
  skipped: number;
}
