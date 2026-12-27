import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const site = await readFile(new URL('../src/app/services/Website.tsx', import.meta.url), 'utf8');

test('the initial website draft records the Plus offer shown before signup', () => {
  const submit = site.slice(site.indexOf('const data = new FormData()'), site.indexOf('if (response.status'));
  assert.match(submit, /data\.set\('offer', 'plus14'\)[\s\S]*\/api\/website-orders\/draft[\s\S]*body: data/);
  assert.match(submit, /credentials: 'omit'/);
});

test('each language explains redemption, the delivery deadline and the one-time Plus allowance', () => {
  const finalStep = site.slice(site.indexOf('One payment after approval.'), site.indexOf('<form onSubmit={submit}'));
  assert.match(finalStep, /14 days of JOHN CRM Plus.*WebChat.*code.*30 days after delivery.*No card.*No automatic renewal/);
  assert.match(finalStep, /14 天 JOHN CRM Plus.*兑换码.*交付后 30 天.*无需绑卡.*不会自动续费/);
  assert.match(finalStep, /14 天 JOHN CRM Plus.*兌換碼.*交付後 30 天.*毋須綁定信用卡.*不會自動續訂/);
  assert.equal(finalStep.match(/5,000 AI.*5 .*2 GB/g)?.length, 3);
  assert.doesNotMatch(finalStep, /2,500|14-day WebChat trial/);
});
