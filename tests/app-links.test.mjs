import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

test('app links carry the language, and only a currency the app will charge', async () => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-app-links-test',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { appLink } = await server.ssrLoadModule('/src/lib/app-links.ts');
    const signup = 'https://app.johncrm.com/g/login?register=true&plan=plus&interval=year';
    for (const [language, lang] of [['EN', 'en'], ['HK', 'zh-HK'], ['CN', 'zh-CN']]) {
      assert.equal(appLink('https://app.johncrm.com/g/login', language), `https://app.johncrm.com/g/login?lang=${lang}`);
      for (const currency of ['USD', 'AUD', 'HKD']) {
        assert.equal(appLink(signup, language, currency), `${signup}&lang=${lang}&currency=${currency}`);
      }
      for (const currency of ['CNY', 'EUR', 'CAD']) assert.equal(appLink(signup, language, currency), `${signup}&lang=${lang}`);
    }
  } finally {
    await server.close();
  }
});
