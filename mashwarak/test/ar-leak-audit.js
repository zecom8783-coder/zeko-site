'use strict';
const puppeteer = require('puppeteer-core');
const BASE = 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots108';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AR = /[\u0600-\u06FF]/;
async function boot(browser) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 100)));
  await p.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await p.setGeolocation({ latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
  await p.goto(BASE + '#/home', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2600);
  return p;
}
const leaks = (p) => p.evaluate(() => {
  const AR = /[\u0600-\u06FF]/;
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = walker.nextNode())) {
    const v = (n.nodeValue || '').trim();
    if (!v || !AR.test(v)) continue;
    const pe = n.parentElement;
    if (pe && pe.closest && pe.closest('[data-notr]')) continue;
    out.push({ t: 'text', v, ctx: pe ? (pe.className || pe.tagName) : '' });
  }
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((e) => {
    ['placeholder', 'aria-label', 'title'].forEach((a) => {
      const v = e.getAttribute(a);
      if (v && AR.test(v)) out.push({ t: a, v, ctx: e.className || e.tagName });
    });
  });
  return out;
});
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const p = await boot(browser);
    for (const r of ['home', 'ride', 'wallet', 'history', 'fare', 'about', 'ops', 'drive', 'safety']) {
      await p.evaluate((x) => { location.hash = '#/' + x; }, r);
      await sleep(2400);
      const l = await leaks(p);
      console.log('== ' + r + ' leaks=' + l.length);
      l.slice(0, 14).forEach((x) => console.log('   [' + x.t + '] ' + x.v.slice(0, 90) + '   <' + x.ctx + '>'));
    }
  } catch (e) { console.log('ar-leak-audit failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
