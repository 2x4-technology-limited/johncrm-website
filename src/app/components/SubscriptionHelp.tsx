import { useContext } from 'react';
import { LanguageContext } from '../translations/language';
import { wording } from '../services/catalog';
import { crmOrigin } from '../services/presentation';

export default function SubscriptionHelp() {
  const t = wording(useContext(LanguageContext));
  return (
    <>
      {t(
        'Each plan covers one workspace. Pay now or finish setup for free.',
        '每份订阅适用于一个工作区。立即付款或先免费完成设置。',
        '每份訂閱適用於一個工作區。立即付款或先免費完成設定。',
      )}{' '}
      <SubscriptionLinks />
    </>
  );
}

export function SubscriptionLinks() {
  const t = wording(useContext(LanguageContext));
  return (
    <>
      <a href="/docs#subscribe" className="underline underline-offset-4">
        {t('How to subscribe', '如何订阅', '如何訂閱')}
      </a>
      <span className="mt-2 block">
        <span className="sr-only">{t('Already subscribed or invited to pay?', '已订阅或收到付款邀请？', '已訂閱或收到付款邀請？')}</span>
        <a href={crmOrigin + '/g/billing'} className="underline underline-offset-4">
          {t('Workspace billing', '工作空间账单', '工作空間帳單')}
        </a>
        {' · '}
        <a href="/docs#workspace-billing" className="underline underline-offset-4">
          {t('Billing help', '账单帮助', '帳單說明')}
        </a>
      </span>
    </>
  );
}
