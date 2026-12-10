import type { Activity, Tone } from "../model.types";
import type { ReserveStatus } from "../caisses/caisses.types";
import type { Ledger } from "../ledger/ledger.types";
import type { MissingStatement } from "./missingStatements";

export type CheckId = "acre" | "vfl" | "cap" | "tva" | "fx" | "backup" | "activity" | "reserve" | "statement";

export interface Check {
  id: CheckId;
  tone: Tone;
  title: string;
  body: string;
}

export interface ChecksInput {
  ledger: Ledger;
  year: number;
  today: string;
  lastExportAt: string | null;
  activities?: Activity[];
  dataOnServer?: boolean;
  reserve?: ReserveStatus | null;
  missingStatements?: MissingStatement[];
}
