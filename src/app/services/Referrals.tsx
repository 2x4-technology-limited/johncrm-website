import { useContext, useEffect } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { LANGUAGE_TAGS, LanguageContext } from '../translations/language';
import { Action, crmOrigin, Photo, useScenes, useWords } from './presentation';
import { ReferralEstimate } from './ReferralEstimate';
import { ReferralFAQs } from './ReferralFAQs';
import '../../styles/services.css';
import '../../styles/referrals.css';

const workspace = crmOrigin + '/g/referrals';
const partner = workspace + '/partner';

export default function Referrals() {
  const t = useWords();
  const language = useContext(LanguageContext);
  const ref = useScenes();
  const getLink = t('Get your link', '获取推荐链接', '取得推薦連結');
  const title = t('Refer John', '推荐 John', '推薦 John');
  useEffect(() => { document.title = title + ' · JOHN CRM'; }, [title]);
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);

  const steps = [
    [t('Share your link', '分享链接', '分享連結'),
      t('Open Refer John in your workspace, or apply for a personal partner link. Preview your invitation and send it on WhatsApp.',
        '在工作区打开「推荐 John」，或申请个人合作伙伴链接。预览邀请内容后即可通过 WhatsApp 分享。',
        '在工作區開啟「推薦 John」，或申請個人合作夥伴連結。預覽邀請內容，再透過 WhatsApp 分享。')],
    [t('They try Plus', '好友试用 Plus', '好友試用 Plus'),
      t('They have 30 days to register and another 30 days to start. Their 14 days begin when they activate Plus. No card required.',
        '对方有 30 天注册，注册后再有 30 天激活。14 天试用期从激活 Plus 时开始，无需信用卡。',
        '對方有 30 日登記，登記後再有 30 日啟用。14 日試用期由啟用 Plus 當刻開始，毋須信用卡。')],
    [t('Track your rewards', '查看奖励', '查看獎賞'),
      t('When they subscribe within 90 days of registration, track the next bill credit in your workspace or the commission in your partner account.',
        '对方在注册后 90 天内付费订阅，即可在工作区跟踪账单抵扣进度，或在合作伙伴账户查看佣金。',
        '對方在登記後 90 日內付費訂閱，即可在工作區查看賬單回贈進度，或在合作夥伴賬戶查看佣金。')],
  ];
  return (
    <main className="sv rf" lang={LANGUAGE_TAGS[language]} ref={ref}>
      <section className="sv-hero rf-hero" data-scene>
        <Photo name="crystal" className="sv-back" eager />
        <h1>REFER JOHN</h1>
        <div className="sv-glass" aria-hidden="true"><span>REFER JOHN</span></div>
        <div className="sv-intro">
          <p>{t('Give a business 14 free days of Plus. Earn US$100 in bill credit for every three that qualify.',
            '送出 14 天 Plus 免费试用。每成功推荐三家企业，即可抵扣 100 美元账单。',
            '送出 14 日 Plus 免費試用。每成功推薦三間商戶，即可獲享 100 美元賬單回贈。')}</p>
          <div className="rf-actions">
            <Action href={workspace} light>{getLink}</Action>
            <a href="#partners">{t('Independent partners', '独立合作伙伴', '獨立合作夥伴')} <ArrowDownRight size={17}/></a>
          </div>
        </div>
        <a href="#how" className="sv-bubbles">
          <span>{t('How do you keep up with WhatsApp?', '你们怎么跟进 WhatsApp 消息？', '你哋點樣跟進 WhatsApp 訊息？')}</span>
          <span>{t('We use John. Try Plus free for 14 days with my link, including 5,000 AI credits.',
            '我们用 John。通过我的链接免费试用 Plus 14 天，含 5,000 点 AI 额度。',
            '我哋用 John。用我條連結免費試用 Plus 14 日，送 5,000 點 AI 額度。')}</span>
        </a>
      </section>
      <section className="rf-how" id="how" data-scene>
        <h2>{t('How it works', '如何推荐', '如何推薦')}</h2>
        <ol>{steps.map(([heading, description], i) => (
          <li key={i}>
            <span aria-hidden="true">0{i + 1}</span>
            <h3>{heading}</h3><p>{description}</p>
          </li>
        ))}</ol>
      </section>
      <section className="rf-workspace" id="workspace" data-scene>
        <figure><Photo name="studio" sizes="(max-width: 767px) 100vw, 48vw" /></figure>
        <div className="rf-copy">
          <div>{t('For John customers', 'John 客户', 'John 客戶')}</div>
          <h2>{t('Three referrals, US$100 off your bill.', '推荐三家企业，抵扣 100 美元账单。', '推薦三間商戶，賺取 100 美元賬單回贈。')}</h2>
          <p>{t('Earn credit as each business qualifies. A monthly plan counts after the first paid renewal. An annual plan counts after 30 paid days.',
            '每家企业符合条件后即可获得抵扣额。月付方案首次续费后计入，年付方案付费满 30 天后计入。',
            '每間商戶符合條件後即可獲得回贈。月費方案首次續費後計算，年費方案付費滿 30 日後計算。')}</p>
          <ol className="rf-milestones">{[20, 30, 50].map((amount, i) => (
            <li key={i}>{t(['First', 'Second', 'Third'][i], '第 ' + (i + 1) + ' 家', '第 ' + (i + 1) + ' 間')}
              <strong>US${amount}</strong>
            </li>
          ))}</ol>
          <p>{t('The sequence repeats with no limit. Your first three also unlock 2,500 shared AI credits. Each bill credit lasts 12 months.',
            '每三家为一轮，次数不限。首次推荐满三家还可获得 2,500 点共享 AI 额度。每笔账单抵扣额有效期为 12 个月。',
            '每三間為一輪，次數不限。首次推薦滿三間更可獲得 2,500 點共享 AI 額度。每筆回贈有效期為 12 個月。')}</p>
          <Action href={workspace}>{getLink}</Action>
        </div>
      </section>
      <section className="rf-partners" id="partners" data-scene>
        <div className="rf-copy">
          <div>{t('Independent partners', '独立合作伙伴', '獨立合作夥伴')}</div>
          <h2>{t('Earn up to US$100 per business.', '每推荐一家企业，最高赚取 100 美元。', '每推薦一間商戶，最高賺取 100 美元。')}</h2>
          <p>{t('Introduce a business with your personal link and earn 20% of its subscription fees for the first six months. You can apply without a John subscription.',
            '用个人链接推荐企业，即可赚取该企业前六个月订阅费的 20%。无需订阅 John 即可申请。',
            '透過個人連結推薦商戶，即可賺取該商戶首六個月訂閱費的 20%。毋須訂閱 John 即可申請。')}</p>
          <Action href={partner} light>{t('Apply as a partner', '申请成为合作伙伴', '申請成為合作夥伴')}</Action>
        </div>
        <div className="rf-copy">
          <h3>{t('Direct to your bank', '直接转入银行账户', '直接轉入銀行賬戶')}</h3>
          <p>{t('We confirm your market before you share. Verify your identity and bank account before your first transfer. John covers standard transfer and conversion fees in Hong Kong and supported international markets.',
            '分享前我们会确认你的收款地区。首次收款前需验证身份和银行账户。香港和受支持的海外地区的标准转账和换汇费用均由 John 承担。',
            '分享前我們會確認你的收款地區。首次收款前須核實身份及銀行賬戶。香港及支援的海外地區的標準轉賬及兌換費用均由 John 承擔。')}</p>
          <h3>{t('Monthly payouts from US$20', '每月结算，满 20 美元转账', '每月結算，滿 20 美元轉賬')}</h3>
          <p>{t('Commission clears 30 days after payment. We review transfers monthly. Cleared earnings below US$20 carry forward until you reach the minimum, even after the last referral.',
            '每笔付款 30 天后佣金生效。我们每月审核转账。即使最后一笔推荐已结束，不足 20 美元的余额仍会保留至达到门槛。',
            '每筆付款 30 日後佣金生效。我們每月審批轉賬。即使最後一筆推薦已結束，不足 20 美元的結餘仍會保留至達到門檻。')}</p>
        </div>
      </section>
      <ReferralEstimate />
      <ReferralFAQs />
      <section className="rf-close" data-scene>
        <Photo name="refract" />
        <div className="rf-copy">
          <h2>{t('Who would you invite?', '你想邀请谁试用？', '你想邀請誰試用？')}</h2>
          <div className="rf-actions">
            <Action href={workspace} light>{getLink}</Action>
            <a href={partner}>{t('Apply as a partner', '申请成为合作伙伴', '申請成為合作夥伴')} <ArrowDownRight size={17}/></a>
          </div>
        </div>
      </section>
    </main>
  );
}
