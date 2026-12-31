import { Plus } from 'lucide-react';
import { useWords } from './presentation';

export function ReferralFAQs() {
  const t = useWords();
  const questions = [
    [t('What does the invited business get?', '受邀企业可获得什么？', '受邀商戶可獲得甚麼？'),
      t('A new business gets 14 full days of Plus for up to five people, with WebChat, WhatsApp Business and 5,000 shared AI credits. Activate within 30 days of signing up. There’s no automatic charge when the trial ends.',
        '新企业可免费试用 Plus 14 天，最多 5 人使用，包含 WebChat、WhatsApp Business 和 5,000 点共享 AI 额度。请在注册后 30 天内激活。试用结束后不会自动扣费。',
        '新商戶可免費試用 Plus 14 日，最多 5 人使用，包括 WebChat、WhatsApp Business 及 5,000 點共享 AI 額度。請於登記後 30 日內啟用。試用完結後不會自動扣費。')],
    [t('What if they order a custom website?', '同时订购定制网站怎么办？', '如同時訂購自訂網站呢？'),
      t('Eligible referred buyers get 2,500 extra AI credits for a total of 7,500 in one 14-day Plus trial. Redeem the code within 30 days of website delivery to start. The 90-day subscription window also starts on delivery.',
        '符合条件的受邀买家可额外获得 2,500 点 AI 额度，同一次 14 天 Plus 试用共含 7,500 点。请在网站交付后 30 天内兑换代码以开始试用。90 天订阅期限也从交付日开始计算。',
        '符合資格的受邀買家可額外獲得 2,500 點 AI 額度，同一次 14 日 Plus 試用合共有 7,500 點。請於網站交付後 30 日內兌換代碼以開始試用。90 日訂閱期限亦由交付日起計。')],
    [t('Which link gets the reward?', '哪个链接可以获得奖励？', '哪個連結可獲獎賞？'),
      t('Use the same browser to register within 30 days of opening an invitation. The first valid link wins. A business can only be referred once. You can reuse your link with other businesses while you’re eligible.',
        '请在打开邀请后 30 天内使用同一浏览器注册。系统采用第一个有效链接。每家企业只能被推荐一次。只要仍符合条件，你就可以重复使用链接推荐其他企业。',
        '請於開啟邀請後 30 日內使用同一瀏覽器登記。系統採用首個有效連結。每間商戶只可獲推薦一次。只要仍符合資格，你就可以重用連結推薦其他商戶。')],
    [t('Can I use both programs?', '可以同时参与两种计划吗？', '可以同時參加兩項計劃嗎？'),
      t('Yes. All staff can share the workspace link. Owners and billing managers track the credit. You can also apply for a separate personal link for independent introductions. A workspace referral can’t be moved to a partner account.',
        '可以。所有员工都能分享工作区链接，所有者和账单管理员可以查看奖励。你也可以申请单独的个人链接进行独立推荐。工作区的推荐不能转到合作伙伴账户。',
        '可以。所有員工都可分享工作區連結，擁有人及賬單管理員可查看回贈。你亦可申請獨立的個人連結作私人推薦。工作區的推薦不可轉至合作夥伴賬戶。')],
    [t('How do bill credits work?', '如何使用账单抵扣额？', '如何使用賬單回贈？'),
      t('John applies the oldest available credit to your next eligible subscription renewal. Unused amounts keep their original 12-month expiry. You’ll see a reminder in John in the last 30 days. Expiry never resets your progress.',
        'John 会在下次符合条件的订阅续费时优先使用最早的抵扣额。未用余额仍按原来的 12 个月期限到期。到期前 30 天内，John 会显示提醒。到期不会重置推荐进度。',
        'John 會在下次符合資格的訂閱續費時優先使用最早的回贈。未用結餘仍按原本的 12 個月期限到期。到期前 30 日內，John 會顯示提示。到期不會重設推薦進度。')],
    [t('When do partners earn commission?', '合作伙伴何时赚取佣金？', '合作夥伴何時賺取佣金？'),
      t('The first CRM subscription payment must arrive within 90 days of registration, or delivery for eligible website orders. We count subscription fees actually collected after discounts and refunds. Each payment has one 30-day hold. An annual payment earns on one twelfth of the fee each month for six months.',
        '首笔 CRM 订阅付款须在注册后 90 天内完成，符合条件的网站订单则从交付日起算。佣金按扣除折扣和退款后实际收取的订阅费计算。每笔付款有一次 30 天待确认期。年费在前六个月按月计算，每月以年费的十二分之一为基数。',
        '首筆 CRM 訂閱付款須於登記後 90 日內完成，符合資格的網站訂單則由交付日起計。佣金按扣除折扣及退款後實收的訂閱費計算。每筆付款有一次 30 日待確認期。年費在首六個月按月計算，每月以年費的十二分之一為基數。')],
    [t('What happens if a payment is refunded?', '发生退款时怎么办？', '如有退款會怎樣處理？'),
      t('We pause affected rewards while a payment is in dispute. Refunds can reduce unused credit or commission. We review any amount already used or paid. You can’t refer your own business. Shared billing details may require a review.',
        '付款发生争议时，相关奖励会暂停。退款可能减少未使用的抵扣额或佣金。已使用或已支付的金额会交由团队审核。不得推荐自己的企业。账单信息相同的推荐可能需要审核。',
        '如付款有爭議，相關獎賞會暫停。退款可能減少未用回贈或佣金。已使用或已支付的金額會交由團隊審核。不可推薦自己的商戶。賬單資料相同的推薦可能需要審核。')],
  ];
  return (
    <section className="rf-faq" data-scene id="faq">
      <h2>{t('Frequently asked questions', '常见问题', '常見問題')}</h2>
      <div>{questions.map(([question, answer], index) => (
        <details key={index}>
          <summary>{question}<Plus size={20} aria-hidden="true"/></summary>
          <p>{answer}</p>
          {index === 1 && <a className="site-action site-action--text" href="/services/custom-website/">
            {t('Explore custom websites', '了解定制网站', '了解自訂網站')}</a>}
        </details>
      ))}</div>
    </section>
  );
}
