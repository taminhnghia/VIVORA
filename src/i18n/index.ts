import type { Locale } from '../shared/types.ts';
import { en } from './en.ts';
import { ja } from './ja.ts';
import { ko } from './ko.ts';
import type { TranslationDict } from './types.ts';
import { vi } from './vi.ts';
import { zh } from './zh.ts';

export const DICTIONARIES: Record<Locale, TranslationDict> = {
  'vi-VN': vi,
  en,
  'zh-CN': zh,
  'ja-JP': ja,
  'ko-KR': ko,
};

export function getDictionary(locale: Locale): TranslationDict {
  return DICTIONARIES[locale] ?? DICTIONARIES['vi-VN'];
}

export function formatVnd(amountVnd: number, locale: Locale): string {
  const safe = Math.round(amountVnd);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatDate(dateStr: string, locale: Locale): string {
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

export type { TranslationDict };
