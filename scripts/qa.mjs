import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = process.env.QA_URL ?? 'http://127.0.0.1:5173/';
mkdirSync('captures', { recursive: true });

async function checkPage(page, label) {
  const errors = [];
  page.on('console', (msg) => {
    if (['error'].includes(msg.type())) errors.push(`${label} console ${msg.type()}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`${label} pageerror: ${err.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3800);
  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    const controlNodes = [...document.querySelectorAll('button,input')];
    const smallTargets = controlNodes.map((el) => {
      const r = el.getBoundingClientRect();
      return { tag: el.tagName, text: el.textContent || el.getAttribute('aria-label') || el.getAttribute('type') || '', w: r.width, h: r.height };
    }).filter((r) => r.w < 44 || r.h < 44);
    const textCutoffs = [...document.querySelectorAll('button,span,output,.plate,.subplate')].map((el) => {
      const e = el;
      return { text: (e.textContent || '').trim().slice(0, 60), sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight };
    }).filter((x) => x.text && (x.sw > x.cw + 1 || x.sh > x.ch + 2));
    return {
      width: window.innerWidth,
      scrollWidth: root.scrollWidth,
      smallTargets,
      textCutoffs,
      activeOutline: getComputedStyle(document.activeElement).outlineStyle !== 'none',
    };
  });
  if (metrics.scrollWidth > metrics.width + 1) errors.push(`${label} horizontal scroll ${metrics.scrollWidth} > ${metrics.width}`);
  if (metrics.smallTargets.length) errors.push(`${label} small targets ${JSON.stringify(metrics.smallTargets)}`);
  if (metrics.textCutoffs.length) errors.push(`${label} text cutoffs ${JSON.stringify(metrics.textCutoffs)}`);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  const focusVisible = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none');
  if (!focusVisible) errors.push(`${label} focus outline not visible`);
  return errors;
}

const browser = await chromium.launch({ headless: true });
const desktop = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const desktopErrors = await checkPage(desktop, 'desktop');
await desktop.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
await desktop.waitForTimeout(120);
await desktop.screenshot({ path: 'captures/hero.png', fullPage: false });

const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
const mobileErrors = await checkPage(mobile, 'mobile');
await browser.close();

const all = [...desktopErrors, ...mobileErrors];
if (all.length) {
  console.error(all.join('\n'));
  process.exit(1);
}
console.log('qa passed: desktop/mobile console, screenshot, touch targets, text cutoff, focus');
