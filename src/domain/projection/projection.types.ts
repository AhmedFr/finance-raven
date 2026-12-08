import type { ClientZone, Currency, Entry, Profile, Source, SourceProjection } from "../model.types";

export interface ProjectedReceipt {
  sourceId: string;
  receiptMonthIndex: number;
  workMonthIndexes: number[];
  amount: number;
  currency: Currency;
  eur: number;
  zone: ClientZone;
}

export interface ProjectionInput {
  projections: SourceProjection[];
  sources: Source[];
  entries: Entry[];
  profile: Profile;
  today: string;
  untilMonthIndex: number;
}
