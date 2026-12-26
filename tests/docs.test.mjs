import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath } from 'node:url';

let server, catalog, search, ui, DocsPage, LanguageContext;
before(async () => {
  server = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), cacheDir: 'node_modules/.vite-docs-test', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
  catalog = await server.ssrLoadModule('/src/app/docs/content.ts');
  search = await server.ssrLoadModule('/src/app/docs/search.ts');
  ({ DOCS_UI: ui } = await server.ssrLoadModule('/src/app/docs/ui.ts'));
  ({ default: DocsPage } = await server.ssrLoadModule('/src/app/docs/DocsPage.tsx'));
  ({ LanguageContext } = await server.ssrLoadModule('/src/app/translations/language.ts'));
});
after(async () => { await server?.close(); });

function assertTranslation(value) {
  assert.equal(value.length, 3, 'every string must have EN, CN and HK copy');
  value.forEach(text => assert.ok(typeof text === 'string' && text.trim().length > 0));
  assert.match(value[1], /[\u3400-\u9fff]/, 'Simplified Chinese copy must be supplied');
  assert.match(value[2], /[\u3400-\u9fff]/, 'Traditional Chinese copy must be supplied');
}

test('six complete guides have stable unique routes, section anchors and all three languages', () => {
  assert.deepEqual(catalog.DOC_ARTICLES.map(a => a.path), ['/docs', '/docs/john-support', '/docs/conversations', '/docs/knowledge-base', '/docs/automations', '/docs/users-and-access']);
  for (const article of catalog.DOC_ARTICLES) {
    assertTranslation(article.title); assertTranslation(article.description);
    assert.ok(article.sources.length > 0, 'guides retain authoring references');
    assert.ok(article.sections.length >= 4, 'guides must contain complete workflows');
    const ids = article.sections.map(section => section.id);
    assert.equal(new Set(ids).size, ids.length, 'heading IDs are unique within each guide');
    for (const section of article.sections) {
      assert.match(section.id, /^[a-z][a-z0-9-]+$/);
      assertTranslation(section.title);
      assert.ok(section.blocks.length > 0);
      for (const block of section.blocks) {
        if (block.title) assertTranslation(block.title);
        if (block.text) assertTranslation(block.text);
        for (const text of block.items ?? block.body ?? []) assertTranslation(text);
      }
    }
  }
  Object.values(ui).forEach(assertTranslation);
});

test('search resolves translated headings and body text to real article fragments', () => {
  for (const language of ['EN', 'CN', 'HK']) {
    for (const article of catalog.DOC_ARTICLES) {
      const heading = catalog.localize(article.sections[0].title, language);
      const results = search.searchDocs(heading, language);
      assert.ok(results.some(result => result.href === `${article.path}#${article.sections[0].id}`), `missing ${language} heading result: ${heading}`);
      const block = article.sections.flatMap(section => section.blocks).find(block => block.type === 'paragraph');
      if (block) assert.ok(search.searchDocs(catalog.localize(block.text, language), language).some(result => result.href.startsWith(`${article.path}#`)));
      for (const result of results) {
        const [path, id] = result.href.split('#');
        assert.ok(catalog.DOC_ARTICLES.some(a => a.path === path && a.sections.some(s => s.id === id)));
      }
    }
  }
  assert.deepEqual(search.searchDocs('   ', 'EN'), []);
  assert.deepEqual(search.searchDocs('nonexistentquartzunicorn', 'HK'), []);
  assert.deepEqual(search.searchDocs('CREATING', 'EN'), search.searchDocs('creating', 'EN'));
});

test('every guide renders readable translated articles, stable contents and real destinations', () => {
  for (const language of ['EN', 'CN', 'HK']) {
    for (const article of catalog.DOC_ARTICLES) {
      const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language }, createElement(DocsPage, { path: article.path })));
      assert.ok(html.includes('id="docs-article"'));
      assert.ok(html.includes(`lang="${language === 'EN' ? 'en' : language === 'CN' ? 'zh-CN' : 'zh-HK'}"`));
      assert.equal((html.match(/class="docs-section"/g) ?? []).length, article.sections.length);
      for (const section of article.sections) {
        assert.ok(html.includes(`id="${section.id}"`));
        assert.ok(html.includes(`href="#${section.id}"`));
      }
      assert.ok(html.includes('href="/#contact"'));
      assert.doesNotMatch(html, /ORVEX|server\/services|C:\\|wc_[A-Za-z0-9]{20}/);
    }
  }
});

test('unknown docs routes have a localized recovery page and trailing slashes resolve', () => {
  const missing = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: 'HK' }, createElement(DocsPage, { path: '/docs/missing-guide' })));
  assert.ok(missing.includes(ui.notFound[2]));
  assert.ok(missing.includes('href="/docs"'));
  assert.doesNotMatch(missing, /class="docs-section"/);
  const trailing = renderToStaticMarkup(createElement(DocsPage, { path: '/docs/' }));
  assert.ok(trailing.includes('class="docs-section"'));
});

test('subscription and billing help is linked, translated and searchable in every locale', () => {
  for (const [language, checkout, business, renewal, manual, manager, access, receipts, cancellation] of [
    ['EN', 'Finish setup first', 'Add business details', 'renews', 'manual replies', 'billing manager', 'uses no team seat', 'Email future receipts', 'Resume plan'],
    ['CN', '先完成设置', '添加公司信息', '自动续订', '手动回复', '账单管理员', '不占用团队席位', '自动发送今后的收据', '恢复订阅'],
    ['HK', '先完成設定', '加入公司資料', '自動續訂', '手動回覆', '帳單管理員', '不佔用團隊席位', '自動電郵日後的收據', '恢復訂閱'],
  ]) {
    const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language },
      createElement(DocsPage, { path: '/docs' })));
    const signup = html.split('id="subscribe"')[1].split('</section>')[0];
    const billing = html.split('id="workspace-billing"')[1].split('</section>')[0];
    for (const phrase of [checkout, business, renewal, manual, 'Stripe', 'href="/#pricing"', 'href="/services/airbnb/#plans"']) {
      assert.ok(signup.includes(phrase), phrase);
    }
    for (const phrase of [manager, access, receipts, cancellation, 'href="/terms-of-service#termination"']) {
      assert.ok(billing.includes(phrase), phrase);
    }
    assert.ok(search.searchDocs(checkout, language).some(result => result.href === '/docs#subscribe'));
    assert.ok(search.searchDocs(receipts, language).some(result => result.href === '/docs#workspace-billing'));
  }
});

test('billing help distinguishes the standalone page, owner controls and two invoice types', () => {
  const origin = server.config.env.VITE_CRM_ORIGIN || 'https://app.johncrm.com';
  for (const [language, page, scope, recover, ownerTab, ownerAction, view, edit, credits, issue] of [
    ['EN', 'Workspace billing', 'no CRM access', 'Resolve payment', 'Workspace → Workspace Billing', 'Open workspace billing', 'View invoice', 'Edit in Stripe', 'eligible AI credit purchases', 'Create invoice'],
    ['CN', '工作空间账单', '不授予 CRM 访问权限', '处理未付款项', '工作区 → 工作区账务', '打开工作区账单', '查看发票', '在 Stripe 编辑', '符合条件的 AI 点数购买记录', '创建发票'],
    ['HK', '工作空間帳單', '不會授予 CRM 存取權限', '處理未付款項', '工作區 → 工作區帳務', '開啟工作區帳單', '查看發票', '在 Stripe 編輯', '符合條件的 AI 點數購買記錄', '建立發票'],
  ]) {
    const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language },
      createElement(DocsPage, { path: '/docs' })));
    const billing = html.split('id="workspace-billing"')[1].split('</section>')[0];
    for (const phrase of [`href="${origin}/g/billing"`, page, scope, recover, ownerTab, ownerAction]) {
      assert.ok(billing.includes(phrase), phrase);
    }
    const items = billing.split('<li>').slice(1).map(item => item.split('</li>')[0]);
    assert.ok(items.some(item => item.includes(view) && item.includes(edit)), language + ' subscription invoices');
    assert.ok(items.some(item => item.includes(credits) && item.includes(issue)), language + ' eligible credit purchases');
  }
});
