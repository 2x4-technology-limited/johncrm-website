import { CURRENCY_PRICING } from '../../lib/plan-prices';

// Referral estimates are paid in USD, from the same table the price list shows.
const { starter, plus, pro } = CURRENCY_PRICING.USD.prices;
export const selfServePrices = { starter, plus, pro } as const;
