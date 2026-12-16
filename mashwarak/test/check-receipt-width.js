'use strict';
/* الإيصال على عرض موبايل ضيق: مفيش أي خروج أفقي، والشاشة كاملة جوّه الكادر */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const ID = process.env.RID || '';
const OUT = process.env.OUT || '/downloads/shots89';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function makeCanceledRide(browser) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  await page.setViewport({ width: 430, height: 900 });
  await page.setGeolocation({ latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
  await page.goto(BASE + '#/ride', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 2500));
  await page.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate(() => { const a = document.querySelectorAll('.results button[data-lat]'); (a[0]).click(); });
  await new Promise((r) => setTimeout(r, 1400));
  await page.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate(() => { const a = document.querySelectorAll('.results button[data-lat]'); (a[Math.min(3, a.length - 1)]).click(); });
  await new Promise((r) => setTimeout(r, 1500));
  await page.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
  await page.evaluate(() => document.querySelector('#reqBtn').click());
  await new Promise((r) => setTimeout(r, 4000));
  const id = await page.evaluate(() => (window.MSW.state().ride || {}).remoteId);
  await page.evaluate(() => { const b = document.querySelector('#cancelBtn'); if (b) b.click(); });
  await page.waitForSelector('[data-creason]', { timeout: 15000 });
  await page.evaluate(() => { const a = document.querySelectorAll('[data-creason]'); (a[1] || a[0]).click(); });
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => { const b = document.querySelector('#cancelDo'); if (b) b.click(); });
  await new Promise((r) => setTimeout(r, 3500));
  await ctx.close();
  return id;
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rideId = ID || await makeCanceledRide(browser);
    console.log('RIDE: ' + rideId);
    for (const [w, h] of [[360, 800], [430, 900]]) {
      for (const lang of ['ar', 'en']) {
        const ctx = await browser.createBrowserContext();
        const page = await ctx.newPage();
        await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
        await page.goto(BASE + 'receipt.html?t=' + encodeURIComponent(rideId) + (lang === 'en' ? '&lang=en' : ''), { waitUntil: 'domcontentloaded', timeout: 60000 });
        await sleep(3500);
        const m = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const bad = [];
          document.querySelectorAll('*').forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) bad.push(el.tagName + '.' + (el.className || ''));
          });
          const foot = document.querySelector('.foot');
          const fr = foot ? foot.getBoundingClientRect() : null;
          return { vw, scrollW: document.documentElement.scrollWidth, bodyW: document.body.scrollWidth, bad: bad.slice(0, 6), footInside: fr ? (fr.left >= -1 && fr.right <= vw + 1) : null };
        });
        console.log(w + '/' + lang + ': ' + JSON.stringify(m));
        await page.screenshot({ path: OUT + '/receipt-' + w + '-' + lang + '.png', fullPage: false });
        await ctx.close();
      }
    }
  } catch (e) {
    console.log('check failed: ' + e.message.slice(0, 160));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
