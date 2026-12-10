const DIACRITICS = /[̀-ͯ]/g;
const INVISIBLE = /[   ﻿]/g;

export function normalizeHeader(value: string): string {
  return value
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .replace(INVISIBLE, " ")
    .replace(/["']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function cleanLabel(value: string): string {
  return value.replace(INVISIBLE, " ").replace(/\s+/g, " ").trim();
}
