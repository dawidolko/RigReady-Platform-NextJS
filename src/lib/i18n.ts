/*
 * Translations: every visible string lives in lang/pl.json and lang/en.json
 * under the same keys. `translate` fills {placeholders} from the values given.
 */

import en from '../../lang/en.json';
import pl from '../../lang/pl.json';
import type { Locale } from './routes.ts';

export type MessageKey = keyof typeof en;

const dictionaries: Record<Locale, Record<string, string>> = { pl, en };

export function translate(
  locale: Locale,
  key: MessageKey,
  values?: Record<string, string | number>,
): string {
  const template = dictionaries[locale][key] ?? dictionaries.en[key] ?? key;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  );
}

export function translator(locale: Locale) {
  return (key: MessageKey, values?: Record<string, string | number>) =>
    translate(locale, key, values);
}

export type Translate = ReturnType<typeof translator>;

export const INTL_LOCALE: Record<Locale, string> = { pl: 'pl-PL', en: 'en-GB' };
