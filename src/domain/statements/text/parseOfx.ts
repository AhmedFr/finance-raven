import { parseAmount } from "./parseAmount";
import { decodeEntities } from "./ofxEntities";
import { parseOfxDate } from "./ofxDate";
import type { OfxDocument, OfxStatement, OfxTransaction } from "./parseOfx.types";

const TAG = /<(\/?)([A-Za-z0-9.]+)>([^<]*)/g;
const STATEMENT_TAGS = new Set(["STMTRS", "CCSTMTRS"]);

function emptyStatement(currency: string | null): OfxStatement {
  return {
    currency,
    bankId: null,
    accountId: null,
    periodStart: null,
    periodEnd: null,
    ledger: null,
    transactions: [],
  };
}

type PendingTransaction = OfxTransaction & { hasDate: boolean; hasAmount: boolean };

function emptyTransaction(): PendingTransaction {
  return { date: "", amount: 0, name: "", memo: "", fitid: "", hasDate: false, hasAmount: false };
}

function readAmount(value: string): number | null {
  const lastComma = value.lastIndexOf(",");
  const lastDot = value.lastIndexOf(".");
  const decimal = lastComma > lastDot ? "," : ".";
  return parseAmount(value, decimal);
}

export function isOfx(text: string): boolean {
  return /OFXHEADER|<OFX[\s>]/i.test(text.slice(0, 4000));
}

export function parseOfx(text: string): OfxDocument {
  const doc: OfxDocument = { org: null, statements: [], skipped: 0 };
  const body = text.slice(Math.max(0, text.search(/<OFX[\s>]/i)));
  let statement = emptyStatement(null);
  let tx: PendingTransaction | null = null;
  let skipped = 0;
  let inLedger = false;
  let ledgerAmount: number | null = null;
  let ledgerDate: string | null = null;
  let currency: string | null = null;
  const statements: OfxStatement[] = [];

  const commit = () => {
    if (!tx) return;
    if (!tx.hasDate || !tx.hasAmount) {
      skipped += 1;
      return;
    }
    const { date, amount, name, memo, fitid } = tx;
    statement.transactions.push({ date, amount, name, memo, fitid });
  };

  const flush = () => {
    if (statement.transactions.length > 0 || statement.ledger || statement.accountId) {
      statements.push(statement);
    }
  };

  for (const match of body.matchAll(TAG)) {
    const closing = match[1] === "/";
    const name = match[2].toUpperCase();
    const value = decodeEntities(match[3]).trim();
    if (closing) {
      if (name === "STMTTRN") {
        commit();
        tx = null;
      }
      if (name === "LEDGERBAL") {
        inLedger = false;
        if (ledgerAmount !== null) statement.ledger = { amount: ledgerAmount, date: ledgerDate };
      }
      continue;
    }
    if (STATEMENT_TAGS.has(name)) {
      flush();
      statement = emptyStatement(currency);
      continue;
    }
    if (name === "STMTTRN") {
      commit();
      tx = emptyTransaction();
      continue;
    }
    if (name === "LEDGERBAL") {
      inLedger = true;
      ledgerAmount = null;
      ledgerDate = null;
      continue;
    }
    if (value === "") continue;
    if (tx && name === "DTPOSTED") {
      const date = parseOfxDate(value);
      if (date) {
        tx.date = date;
        tx.hasDate = true;
      }
    } else if (tx && name === "TRNAMT") {
      const amount = readAmount(value);
      if (amount !== null) {
        tx.amount = amount;
        tx.hasAmount = true;
      }
    } else if (tx && name === "NAME") tx.name = value;
    else if (tx && name === "MEMO") tx.memo = value;
    else if (tx && name === "FITID") tx.fitid = value;
    else if (inLedger && name === "BALAMT") ledgerAmount = readAmount(value);
    else if (inLedger && name === "DTASOF") ledgerDate = parseOfxDate(value);
    else if (name === "CURDEF") {
      currency = value.toUpperCase();
      statement.currency = currency;
    } else if (name === "BANKID") statement.bankId = value;
    else if (name === "ACCTID") statement.accountId = value;
    else if (name === "DTSTART") statement.periodStart = parseOfxDate(value);
    else if (name === "DTEND") statement.periodEnd = parseOfxDate(value);
    else if (name === "ORG" && doc.org === null) doc.org = value;
  }
  commit();
  flush();
  doc.statements = statements;
  doc.skipped = skipped;
  return doc;
}
