import { useState, type CSSProperties } from 'react';
import BillingToggle, { type BillingInterval } from '../components/BillingToggle';
import SlidingToggle from '../components/SlidingToggle';
import { RollingPrice } from '../components/rolling-price';
import { useWords } from './presentation';
import { selfServePrices } from './prices';

const plans = ['starter', 'plus', 'pro'] as const;

function dollars(cents: number) {
  return 'US$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0 });
}

export function ReferralEstimate() {
  const t = useWords();
  const [interval, setInterval] = useState<BillingInterval>('month');
  const [plan, setPlan] = useState<typeof plans[number]>('plus');
  const [count, setCount] = useState(1);
  const annual = interval === 'year';
  const price = selfServePrices[plan];
  const cents = (annual ? price.annual : price.monthly) * 100;
  // Match settlement rounding. Annual subscriptions earn on the first six
  // twelfths of the amount collected, up to a single cap per business.
  const cumulative = (months: number) => Math.min(10000, Math.round(cents * months / (annual ? 60 : 5)));
  const total = cumulative(6) * count;
  const monthly = Array.from({ length: 6 }, (_, i) => (cumulative(i + 1) - cumulative(i)) * count);
  const max = Math.max(...monthly);
  return (
    <section className="rf-estimate" data-scene id="calculator" aria-labelledby="rf-estimate-title">
      <div className="rf-copy">
        <h2 id="rf-estimate-title">{t('What could you earn?', '你能赚多少佣金？', '你可以賺取多少佣金？')}</h2>
        <p>{t('Choose a plan and see your estimated commission for six paid months.', '选择方案，估算六个月的佣金。', '選擇方案，估算首六個付費月份的佣金。')}</p>
        <div className="rf-controls">
          <SlidingToggle role="group" aria-label={t('Plan', '方案', '方案')} index={plans.indexOf(plan)}>
            {plans.map(key => (
              <button key={key} type="button" aria-pressed={key === plan} onClick={() => setPlan(key)}>
                {key[0].toUpperCase() + key.slice(1)}
              </button>
            ))}
          </SlidingToggle>
          <BillingToggle interval={interval} onChange={setInterval} />
        </div>
        <label htmlFor="rf-count">{t('Businesses referred', '推荐企业数', '推薦商戶數目')}<strong>{count}</strong></label>
        <input id="rf-count" type="range" min={1} max={20} value={count}
          onChange={(event) => setCount(event.currentTarget.valueAsNumber)}
          style={{ '--progress': ((count - 1) / 19) * 100 + '%' } as CSSProperties} />
        <small>{dollars(cents)} {annual
          ? t('per business per year. One twelfth of the annual payment counts each month.', '每家企业每年。每月按年费的十二分之一计算。', '每間商戶每年。每月按年費的十二分之一計算。')
          : t('per business per month. Each payment has a 30-day hold.', '每家企业每月。每笔付款有 30 天待确认期。', '每間商戶每月。每筆付款有 30 日待確認期。')}</small>
      </div>
      <div className="rf-result">
        <div>{t('Estimated partner commission', '预计合作伙伴佣金', '預計合作夥伴佣金')}</div>
        <output htmlFor="rf-count" aria-live="polite" aria-atomic="true">
          <RollingPrice amount={total} value={dollars(total)} />
        </output>
        <ol aria-label={t('Commission by month', '每月佣金', '每月佣金')}>
          {monthly.map((amount, i) => (
            <li key={i}>
              <div style={{ '--share': amount / max } as CSSProperties}>
                <span>{dollars(amount).slice(2)}</span>
              </div>
              {t('Mo ', '第 ', '第 ')}{i + 1}{t('', ' 月', ' 個月')}
            </li>
          ))}
        </ol>
        <small>{t('Amounts in USD before discounts or refunds. Bank deposits follow monthly approval.', '以上金额以美元计算，未扣除折扣或退款。每月审批后转账。', '金額以美元計算，未扣除折扣或退款。每月批核後轉賬。')}</small>
      </div>
    </section>
  );
}
