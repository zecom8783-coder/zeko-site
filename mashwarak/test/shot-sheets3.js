'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots113';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AR = /[\u0600-\u06FF]/;

async function boot(browser, hash) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 120)));
  await p.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await p.setGeolocation({ latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
  await p.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2800);
  return p;
}

/* كل عقد النص العربي اللي لسه ظاهرة في الشاشة */
const leaks = (p, scope) => p.evaluate((sel) => {
  const root = document.querySelector(sel || '#app');
  if (!root) return [];
  const out = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = walk.nextNode())) {
    const t = (n.nodeValue || '').trim();
    if (!t || !/[\u0600-\u06FF]/.test(t)) continue;
    const el = n.parentElement;
    if (!el || !el.offsetParent) continue;
    out.push(t.replace(/\s+/g, ' ').slice(0, 120));
  }
  return Array.from(new Set(out));
}, scope);

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const ver = await (async () => {
      const p = await boot(browser, '#/home');
      const v = await p.evaluate(() => (window.MSW || {}).VERSION || null);
      await p.close();
      return v;
    })();
    console.log('LIVE VERSION: ' + ver);

    const fare = await boot(browser, '#/fare');
    await fare.screenshot({ path: OUT + '/01-fare-en.png' });
    console.log('FARE LEAKS: ' + JSON.stringify(await leaks(fare)));
    console.log('FARE TEXT: ' + JSON.stringify((await fare.evaluate(() => document.querySelector('#app').innerText.replace(/\n+/g, ' | '))).slice(0, 700)));
    await fare.close();

    const safety = await boot(browser, '#/safety');
    await safety.screenshot({ path: OUT + '/02-safety-en.png' });
    console.log('SAFETY LEAKS: ' + JSON.stringify(await leaks(safety)));
    console.log('SAFETY TEXT: ' + JSON.stringify((await safety.evaluate(() => document.querySelector('#app').innerText.replace(/\n+/g, ' | '))).slice(0, 700)));
    await safety.close();

    const rep = await boot(browser, '#/home');
    await rep.evaluate(() => {
      window.MSW.openReport('rider', { code: 'MW-4471', pickup: { label: 'المعادي' }, dropoff: { label: 'مدينة نصر' } });
    });
    await sleep(1200);
    await rep.screenshot({ path: OUT + '/03-report-sheet-en.png' });
    console.log('REPORT LEAKS: ' + JSON.stringify(await leaks(rep, '.modal')));
    console.log('REPORT TEXT: ' + JSON.stringify((await rep.evaluate(() => (document.querySelector('.modal') || {}).innerText || '')).replace(/\n+/g, ' | ')));
    /* زرار الحفظ: لازم التوست يطلع إنجليزي كمان */
    await rep.evaluate(() => document.querySelector('#repSave').click());
    await sleep(700);
    const toast = await rep.evaluate(() => ((document.querySelector('.toast') || {}).innerText || ''));
    console.log('TOAST: ' + JSON.stringify(toast));
    await rep.close();
  } catch (e) {
    console.log('FATAL: ' + e.message);
  } finally {
    await browser.close();
  }
})();
