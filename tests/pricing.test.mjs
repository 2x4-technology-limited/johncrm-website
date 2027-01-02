import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const source = await readFile(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
const priceBook = await readFile(new URL('../src/lib/plan-prices.ts', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles/product-landing.css', import.meta.url), 'utf8');

test('price book uses monthly and annual subscription pricing with no setup fees', () => {
  assert.match(
    priceBook,
    /USD: \{[\s\S]*?starter: \{ monthly: 59, annual: 590, annualMonthly: 49\.17 \}[\s\S]*?plus: \{ monthly: 79, annual: 790, annualMonthly: 65\.83 \}[\s\S]*?pro: \{ monthly: 479, annual: 4788, annualMonthly: 399 \}[\s\S]*?enterprise: \{ custom: true \}/,
  );
  assert.doesNotMatch(priceBook, /setup:\s*\d+/);
});

test('every supported currency prices Starter, Plus, Pro, and Custom Enterprise', () => {
  for (const currency of ['USD', 'CNY', 'HKD', 'EUR', 'AUD', 'CAD']) {
    assert.match(
      priceBook,
      new RegExp(
        `  ${currency}: \\{\\s*symbol: '[^']+',\\s*prices: \\{\\s*starter: \\{ monthly: \\d+, annual: \\d+, annualMonthly: [\\d.]+ \\},\\s*plus: \\{ monthly: \\d+, annual: \\d+, annualMonthly: [\\d.]+ \\},\\s*pro: \\{ monthly: \\d+, annual: \\d+, annualMonthly: [\\d.]+ \\},\\s*enterprise: \\{ custom: true \\},`,
      ),
      `${currency} should price all four plans`,
    );
  }
});

test('hosting plans read the shared price table in the currency that will be charged', async () => {
  const service = await readFile(new URL('../src/app/services/ServicePage.tsx', import.meta.url), 'utf8');
  for (const page of [source, service]) {
    assert.match(page, /import \{[^}]*CURRENCY_PRICING[^}]*\} from '[./]+lib\/plan-prices'/);
    assert.doesNotMatch(page, /annualMonthly:|4,?788/);
  }
  assert.match(service, /CHARGED_CURRENCIES\.includes\(visitorCurrency\) \? visitorCurrency : 'USD'/);
});

test('pricing and hosting plans share the billing toggle and keep their plan CTAs', async () => {
  const pricing = source.slice(source.indexOf('function Pricing('), source.indexOf('type ContactStatus'));
  const service = await readFile(new URL('../src/app/services/ServicePage.tsx', import.meta.url), 'utf8');
  for (const section of [pricing, service]) {
    assert.match(section, /<BillingToggle interval=\{interval\} onChange=\{setInterval\}/);
    assert.match(section, /'&interval='\s*\+\s*interval/);
  }
  assert.match(pricing, /className=\{`pricing-cta/);
  assert.match(styles, /\.billing-toggle/);
  assert.match(styles, /\.pricing-cta/);
});

test('the sliding highlight follows the selected billing period in every language', async () => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-pricing-test',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { default: BillingToggle } = await server.ssrLoadModule('/src/app/components/BillingToggle.tsx');
    const { LanguageContext } = await server.ssrLoadModule('/src/app/translations/language.ts');
    for (const [language, label, monthly, annual] of [
      ['EN', 'Billing period', 'Monthly', 'Annual'],
      ['CN', '计费周期', '按月付', '按年付'],
      ['HK', '計費週期', '按月付', '按年付'],
    ]) {
      for (const [index, interval] of ['month', 'year'].entries()) {
        const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language },
          createElement(BillingToggle, { interval, onChange() {} })));
        assert.ok(html.includes('class="site-toggle billing-toggle"'));
        assert.ok(html.includes(`aria-label="${label}"`));
        assert.ok(html.includes(`--toggle-index:${index}`));
        const buttons = [...html.matchAll(/aria-pressed="(true|false)"[^>]*>([^<]+)<\/button>/g)];
        assert.deepEqual(buttons.map(match => match.slice(1)), [
          [String(interval === 'month'), monthly],
          [String(interval === 'year'), annual],
        ]);
      }
    }
  } finally {
    await server.close();
  }
});

test('all six pricing links and four hosting links carry the selected plan and period in every language', async () => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-subscription-test',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { Pricing } = await server.ssrLoadModule('/src/app/App.tsx');
    const { Stays } = await server.ssrLoadModule('/src/app/services/ServicePage.tsx');
    const { LanguageContext } = await server.ssrLoadModule('/src/app/translations/language.ts');
    const origin = server.config.env.VITE_CRM_ORIGIN || 'https://app.johncrm.com';
    const plans = [
      { key: 'starter', month: '59', year: '590', annualRate: '49.17', credits: '2,500' },
      { key: 'plus', month: '79', year: '790', annualRate: '65.83', credits: '10,000' },
      { key: 'pro', month: '479', year: '4,788', annualRate: '399', credits: '50,000' },
    ];
    for (const [language, tag, workspace, setup, billing] of [
      ['EN', 'en', 'one workspace', 'finish setup for free', 'Workspace billing'],
      ['CN', 'zh-CN', '一个工作区', '免费完成设置', '工作空间账单'],
      ['HK', 'zh-HK', '一個工作區', '免費完成設定', '工作空間帳單'],
    ]) {
      for (const interval of ['month', 'year']) {
        const render = (component, props) => renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language },
          createElement(component, { ...props, initialInterval: interval })));
        const pricing = render(Pricing, { currency: 'USD', language });
        const local = render(Pricing, { currency: 'HKD', language });
        const localCards = local.split('<aside class="plan-compare">')[0];
        for (const amount of interval === 'year' ? ['4,600', '6,200', '37,440'] : ['460', '620', '3,750']) {
          assert.ok(localCards.includes('HK$' + amount), 'Hong Kong dollars are charged as shown');
        }
        assert.ok(!localCards.includes('US$'), 'no US dollar charge beside a price charged as shown');
        assert.equal(localCards.match(/&amp;currency=HKD"/g)?.length, 3, 'sign-up keeps the currency shown');
        const estimate = render(Pricing, { currency: 'EUR', language }).split('<aside class="plan-compare">')[0];
        assert.ok(estimate.includes('€'), 'local estimates remain visible');
        for (const plan of plans) assert.ok(estimate.includes('US$' + plan[interval]), 'show the actual USD charge');
        assert.ok(!estimate.includes('currency='), 'an estimate never sets the billing currency');
        const [cards, disclosure] = pricing.split('<aside class="plan-compare">');
        const [comparison, afterComparison] = disclosure.split('</aside>');
        const highlights = [...cards.matchAll(/<ul class="pricing-highlights">(.*?)<\/ul>/g)];
        assert.equal(highlights.length, 4);
        for (const [, list] of highlights) assert.equal(list.match(/<li>/g)?.length, 2);
        const details = [...comparison.matchAll(/<dd>(.*?)<\/dd>/g)];
        assert.equal(details.length, 4);
        for (const [, list] of details) assert.ok(list.match(/<li>/g).length > 2);
        assert.ok(comparison.includes('href="/docs#subscribe"'));
        assert.ok(afterComparison.startsWith('<aside class="pricing-website">'));
        const hosting = render(Stays).split('id="plans"')[1].split('</section>')[0];
        for (const [html, choices, profile] of [[pricing, plans, ''], [hosting, plans.slice(1), '&profile=hospitality']]) {
          assert.match(html, /class="plan-compare"><button[^>]*aria-expanded="false"/);
          assert.equal((html.match(/class="rolling-price"/g) || []).length, choices.length);
          const links = [...html.matchAll(/href="([^"]+\/g\/login\?[^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
          assert.deepEqual(links, choices.map(({ key }) =>
            `${origin}/g/login?register=true${profile}&plan=${key}&interval=${interval}&lang=${tag}&currency=USD`));
          for (const plan of choices) {
            assert.ok(html.includes((profile ? 'USD ' : '$') + plan[interval]), `${language} ${plan.key} ${interval}`);
            const rate = interval === 'year' ? plan.annualRate : plan.month;
            assert.ok(html.includes('class="rolling-price"><span>' + (profile ? 'USD ' : '$') + rate + '</span>'),
              'show the equivalent monthly price and keep the full charge visible');
            assert.ok(html.includes(plan.credits));
          }
          const billingLink = html.split(`href="${origin}/g/billing"`)[1]?.split('</a>')[0];
          assert.ok(billingLink?.endsWith('>' + billing), 'open standalone billing in ' + language);
          for (const phrase of [workspace, setup]) {
            assert.equal(html.includes(phrase), html === hosting, 'Only hosting explains setup here');
          }
          for (const path of ['/docs#subscribe', '/docs#workspace-billing']) {
            assert.ok(html.includes('href="' + path + '"'), path);
          }
          assert.doesNotMatch(html, /free trial|免费试用|免費試用|Complete setup, then pay/i);
        }
        assert.ok(pricing.includes('href="#contact"'), 'Enterprise stays with Sales');
      }
    }
  } finally {
    await server.close();
  }
});

test('plans do not claim features the product does not have', () => {
  const copy = source.slice(source.indexOf('const SITE_COPY'), source.indexOf('function Pricing('));
  const plans = [...copy.matchAll(/    pricing: \{[\s\S]*?\n    contact: \{/g)].map((match) => match[0]).join('\n');
  assert.equal(plans.length > 0, true);
  assert.doesNotMatch(plans, /SAML|Salesforce|Google Sheets|Outlook|Google Calendar|quotation|unlimited|pipeline board/i);
});
