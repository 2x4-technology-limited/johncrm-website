import type { CurrencyCode } from './currency';

export type PricedPlanKey = 'starter' | 'plus' | 'pro' | 'enterprise';
type SelfServePlanPrice = { monthly: number; annual: number; annualMonthly: number };
type CurrencyPriceBook = Record<Exclude<PricedPlanKey, 'enterprise'>, SelfServePlanPrice> & { enterprise: { custom: true } };

// USD, AUD and HKD are charged exactly as shown; the rest are rounded estimates, charged in USD.
export const CURRENCY_PRICING: Record<
  CurrencyCode,
  { symbol: string; prices: CurrencyPriceBook }
> = {
  USD: {
    symbol: '$',
    prices: {
      starter: { monthly: 59, annual: 590, annualMonthly: 49.17 },
      plus: { monthly: 79, annual: 790, annualMonthly: 65.83 },
      pro: { monthly: 479, annual: 4788, annualMonthly: 399 },
      enterprise: { custom: true },
    },
  },
  CNY: {
    symbol: '¥',
    prices: {
      starter: { monthly: 425, annual: 4250, annualMonthly: 354.17 },
      plus: { monthly: 570, annual: 5700, annualMonthly: 475.00 },
      pro: { monthly: 3450, annual: 34560, annualMonthly: 2880 },
      enterprise: { custom: true },
    },
  },
  HKD: {
    symbol: 'HK$',
    prices: {
      starter: { monthly: 460, annual: 4600, annualMonthly: 383.33 },
      plus: { monthly: 620, annual: 6200, annualMonthly: 516.67 },
      pro: { monthly: 3750, annual: 37440, annualMonthly: 3120 },
      enterprise: { custom: true },
    },
  },
  EUR: {
    symbol: '€',
    prices: {
      starter: { monthly: 54, annual: 540, annualMonthly: 45.00 },
      plus: { monthly: 73, annual: 730, annualMonthly: 60.83 },
      pro: { monthly: 440, annual: 4416, annualMonthly: 368 },
      enterprise: { custom: true },
    },
  },
  AUD: {
    symbol: 'A$',
    prices: {
      starter: { monthly: 90, annual: 900, annualMonthly: 75.00 },
      plus: { monthly: 120, annual: 1200, annualMonthly: 100.00 },
      pro: { monthly: 730, annual: 7296, annualMonthly: 608 },
      enterprise: { custom: true },
    },
  },
  CAD: {
    symbol: 'C$',
    prices: {
      starter: { monthly: 82, annual: 820, annualMonthly: 68.33 },
      plus: { monthly: 110, annual: 1100, annualMonthly: 91.67 },
      pro: { monthly: 660, annual: 6600, annualMonthly: 550 },
      enterprise: { custom: true },
    },
  },
};

export function formatCurrencyPrice(currency: CurrencyCode, price: number) {
  const formatted =
    price % 1 === 0
      ? price.toLocaleString('en-US')
      : price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${CURRENCY_PRICING[currency].symbol}${formatted}`;
}
