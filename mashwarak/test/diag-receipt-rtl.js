'use strict';
/* ليه صفحة الإيصال العربي بتطلع برّه الشاشة؟ */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots88';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 120)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2500);
  return page;
}
async function pickResult(page, idx) {
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate((i) => { const a = document.querySelectorAll('.results button[data-lat]'); (a[Math.min(i, a.length - 1)] || a[0]).click(); }, idx || 0);
  await sleep(1400);
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await sleep(1500);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4000);
    const id = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    await rider.evaluate(() => { const b = document.querySelector('#cancelBtn'); if (b) b.click(); });
    await rider.waitForSelector('[data-creason]', { timeout: 15000 });
    await rider.evaluate(() => { const a = document.querySelectorAll('[data-creason]'); (a[1] || a[0]).click(); });
    await sleep(400);
    await rider.evaluate(() => { const b = document.querySelector('#cancelDo'); if (b) b.click(); });
    await sleep(3500);
    const ar = await boot(browser, '#/home', { latitude: 30.05, longitude: 31.24, accuracy: 20 });
    await ar.goto(BASE + 'receipt.html?t=' + encodeURIComponent(id), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4000);
    const diag = await ar.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const out = [];
      document.querySelectorAll('*').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
          out.push({ tag: el.tagName, cls: el.className || '', w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right), txt: (el.textContent || '').trim().slice(0, 40) });
        }
      });
      return { vw, scrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth, offenders: out.slice(0, 12) };
    });
    await ar.screenshot({ path: OUT + '/01-ar-before.png', fullPage: false });
    console.log('DIAG: ' + JSON.stringify(diag, null, 1).slice(0, 1800));
  } catch (e) {
    console.log('diag failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
