export interface TransferTolerance {
  maxDays: number;
  sameCurrencyAbs: number;
  sameCurrencyRatio: number;
  crossCurrencyRatio: number;
}

export const TRANSFER_MAX_DAYS = 4;
export const TRANSFER_SAME_CURRENCY_ABS = 0.005;
export const TRANSFER_CROSS_CURRENCY_RATIO = 0.02;
export const MANUAL_PAIR_MAX_DAYS = 10;
export const MANUAL_PAIR_RATIO = 0.05;
export const FINGERPRINT_LENGTH = 40;

export const AUTO_TRANSFER: TransferTolerance = {
  maxDays: TRANSFER_MAX_DAYS,
  sameCurrencyAbs: TRANSFER_SAME_CURRENCY_ABS,
  sameCurrencyRatio: 0,
  crossCurrencyRatio: TRANSFER_CROSS_CURRENCY_RATIO,
};

export const MANUAL_TRANSFER: TransferTolerance = {
  maxDays: MANUAL_PAIR_MAX_DAYS,
  sameCurrencyAbs: TRANSFER_SAME_CURRENCY_ABS,
  sameCurrencyRatio: MANUAL_PAIR_RATIO,
  crossCurrencyRatio: MANUAL_PAIR_RATIO,
};
