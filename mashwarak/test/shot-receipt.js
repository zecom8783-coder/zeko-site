'use strict';
/* الإيصال: يتفتح من لينك على جهاز تاني ويطابق صف المشوار على السيرفر */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const SB = 'https://jngbvbvdeldvrezjdkht.supabase.co';
const ANON = 'sb_publishable_DGd0ohi0d71uzkWD3ACKvQ_LZSAK6YY';
const OUT = process.env.OUT || '/downloads/shots84';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo, clear) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 120)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (clear) await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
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
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 }, true);
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 }, true);
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2000);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(1000);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4000);
    const id = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(6000);
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(2500);
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code));
    await sleep(3500);
    await driver.evaluate(() => { const b = document.querySelector('#extrasBtn'); if (b) b.click(); });
    await sleep(1000);
    await driver.evaluate(() => { const i = document.querySelector('#x-toll'); if (i) { i.value = '10'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await driver.evaluate(() => { const b = document.querySelector('#xSave'); if (b) b.click(); });
    await sleep(3500);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(4000);
    await rider.waitForSelector('[data-tip]', { timeout: 20000 });
    await rider.evaluate(() => { const a = Array.from(document.querySelectorAll('[data-tip]')); const b = a.find((x) => x.getAttribute('data-tip') === '10'); if (b) b.click(); });
    await sleep(3000);
    /* قراءة السيرفر */
    const server = await rider.evaluate(async (a) => {
      const key = localStorage.getItem('mashwarak.device');
      const r = await fetch(a.url + '/rest/v1/rides?id=eq.' + a.id + '&select=fare,status,finished_at,distance_m,duration_s', { headers: { apikey: a.key, Authorization: 'Bearer ' + a.key, 'x-device-key': key } });
      const j = await r.json();
      return Array.isArray(j) && j[0] ? j[0] : null;
    }, { url: SB, id, key: ANON });
    /* جهاز تالت مافيش عليه أي بيانات محلية يفتح لينك الإيصال */
    const stranger = await boot(browser, '#/home', { latitude: 30.05, longitude: 31.24, accuracy: 20 }, true);
    await stranger.goto(BASE + 'receipt.html?t=' + encodeURIComponent(id), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4000);
    const txt = await stranger.evaluate(() => ((document.getElementById('rc') || {}).innerText || '').replace(/\n+/g, ' | '));
    await stranger.screenshot({ path: OUT + '/01-receipt-from-link.png', fullPage: false });
    console.log('SERVER: ' + JSON.stringify(server && { fare: server.fare, status: server.status, km: server.distance_m }));
    console.log('RECEIPT: ' + JSON.stringify(txt.slice(0, 500)));
  } catch (e) {
    console.log('receipt shot failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
