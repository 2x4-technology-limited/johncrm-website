import { LANGUAGE_TAGS, type LanguageCode } from '../app/translations/language';
import { CHARGED_CURRENCIES, type CurrencyCode } from './currency';

/** Open the app in the visitor's language. Sign-up links also carry the currency they will be charged in. */
export function appLink(href: string, language: LanguageCode, currency?: CurrencyCode) {
  const url = new URL(href);
  url.searchParams.set('lang', LANGUAGE_TAGS[language]);
  if (currency && CHARGED_CURRENCIES.includes(currency)) url.searchParams.set('currency', currency);
  return url.href;
}
