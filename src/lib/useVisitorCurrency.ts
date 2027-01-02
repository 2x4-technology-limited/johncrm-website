import { useEffect, useState } from 'react';
import { detectInitialCurrency, lookupVisitorCurrency, type CurrencyCode } from './currency';

/** Browser signals first, then the visitor's actual country. */
export function useVisitorCurrency() {
  const [currency, setCurrency] = useState<CurrencyCode>(detectInitialCurrency);

  useEffect(() => {
    let cancelled = false;
    void lookupVisitorCurrency().then((visitorCurrency) => {
      if (!cancelled && visitorCurrency) setCurrency(visitorCurrency);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return currency;
}
