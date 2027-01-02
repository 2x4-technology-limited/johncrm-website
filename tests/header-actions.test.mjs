import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const appSource = await readFile(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
const themeSource = await readFile(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const headerStyles = await readFile(new URL('../src/styles/product-landing.css', import.meta.url), 'utf8');
const navSource = appSource.slice(
  appSource.indexOf('function Nav('),
  appSource.indexOf('/* ----------------------------- hero + dashboard'),
);

test('header offers one contact sales action per layout and external login', () => {
  assert.match(appSource, /contactSales: 'Contact Sales'/);
  assert.match(navSource, /href=\{appLink\('https:\/\/app\.johncrm\.com\/', language\)\}/);
  assert.match(appSource, /login: 'Login'/);
  assert.match(navSource, /\{copy\.actions\.contactSales\}/);
  assert.match(navSource, /\{copy\.actions\.login\}/);
  assert.doesNotMatch(navSource, /\{copy\.actions\.tryForFree\}/);
  assert.equal((navSource.match(/\{copy\.actions\.contactSales\}/g) ?? []).length, 2);
});

test('desktop header places the language selector between login and the far-right sales action', () => {
  const desktopActions = navSource.slice(
    navSource.indexOf('</nav>'),
    navSource.indexOf('<button'),
  );

  assert.match(
    desktopActions,
    /href=\{appLink\('https:\/\/app\.johncrm\.com\/', language\)\}[\s\S]*?\{copy\.actions\.login\}[\s\S]*?<HeaderSelector\s+id="language"[\s\S]*?href=\{productPage \? '\/#contact' : '#contact'\}\s+className="site-action"\s*>\s*\{copy\.actions\.contactSales\}/,
  );
});

test('the desktop header centers navigation and scales its labels with Doorman', () => {
  const bar = headerStyles.match(/\.site-header__bar\s*\{([^}]+)\}/)?.[1] ?? '';
  assert.match(bar, /grid-template-columns:\s*1fr auto 1fr/);
  assert.match(bar, /clamp\(14px,\s*1\.1vw,\s*17px\)/);
  assert.doesNotMatch(navSource.slice(navSource.indexOf('<nav'), navSource.indexOf('<button')), /text-\[\d+px\]/);
});

test('uses Inter for the shared utility-label font instead of JetBrains Mono', () => {
  assert.match(themeSource, /--font-mono:\s*"Inter", ui-sans-serif, system-ui, sans-serif;/);
  assert.doesNotMatch(themeSource, /--font-mono:\s*"JetBrains Mono"/);
  assert.match(themeSource, /\.font-mono\s*\{\s*font-weight:\s*500;\s*\}/);
});

test('hero omits the AI-powered CRM and sales automation label', () => {
  assert.doesNotMatch(appSource, /AI-Powered CRM &amp; Sales Automation/);
});

test('hero presents the AI agent platform message', () => {
  const heroSource = appSource.slice(
    appSource.indexOf('function Hero('),
    appSource.indexOf('/* --------------------------------- features'),
  );

  assert.match(
    appSource,
    /description:\s*'#1 AI Agent Platform for Automating messages\. Manage your site, WhatsApp, Messenger and more in one place\.'/,
  );
  assert.match(heroSource, /\{copy\.hero\.description\}/);
  assert.doesNotMatch(appSource, /Every customer conversation in one inbox/);
});

test('uses the JOHN CRM SVG in every site logo placement', () => {
  assert.match(appSource, /import johnCrmLogo from '\.\.\/assets\/johncrm\.svg';/);

  const logoSections = [
    appSource.slice(appSource.indexOf('function LoadingScreen'), appSource.indexOf('/* ----------------------------------- nav')),
    appSource.slice(appSource.indexOf('function Nav('), appSource.indexOf('/* ----------------------------- hero + dashboard')),
    appSource.slice(appSource.indexOf('function Footer('), appSource.indexOf('/* ----------------------------------- app')),
  ];

  logoSections.forEach((section) => assert.match(section, /src=\{johnCrmLogo\}/));
});
