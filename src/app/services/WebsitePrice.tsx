import { useContext } from 'react';
import { LanguageContext } from '../translations/language';
import { wording } from './catalog';

// This is a one-off website order, independent of the CRM billing interval.
export const websitePrice = 'USD 799';
export const websiteOffer = [
  'Includes 2 free weeks of JOHN CRM AI for your website.',
  '您的网站可免费使用 JOHN CRM AI 两周。',
  '您的網站可免費使用 JOHN CRM AI 兩週。',
] as const;

export function WebsitePrice() {
  const t = wording(useContext(LanguageContext));
  return (
    <div className="website-price">
      <strong>{t('Starts at ' + websitePrice, websitePrice + ' 起', websitePrice + ' 起')}*</strong>
      <small>{t('* One payment after approval.', '* 审核通过后一次付清。', '* 審批通過後一次付清。')}</small>
    </div>
  );
}
