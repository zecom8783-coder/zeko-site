'use strict';
/* إثبات: لينك المتابعة وإلغاء السائق بيتسجلوا على السيرفر */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const SB = 'https://jngbvbvdeldvrezjdkht.supabase.co';
const ANON = 'sb_publishable_DGd0ohi0d71uzkWD3ACKvQ_LZSAK6YY';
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
  const log = (s, o) => console.log(s + ' => ' + JSON.stringify(o));
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    const read = (id) => rider.evaluate(async (a) => {
      const key = localStorage.getItem('mashwarak.device');
      const r = await fetch(a.url + '/rest/v1/rides?id=eq.' + a.id + '&select=status,driver_cancel_reason,driver_id', { headers: { apikey: a.key, Authorization: 'Bearer ' + a.key, 'x-device-key': key } });
      const j = await r.json();
      return Array.isArray(j) && j[0] ? j[0] : { none: true, http: r.status };
    }, { url: SB, id, key: ANON });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2000);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await sleep(1200);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4000);
    const id = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    /* لينك المتابعة */
    const link = await rider.evaluate(() => new Promise((res) => { window.MSW.createShareLink(window.MSW.state().ride, 24).then(res); }));
    const tok = String(link).split('t=')[1] || '';
    const track = await rider.evaluate(async (a) => {
      const r = await fetch(a.url + '/rest/v1/rpc/track_ride', { method: 'POST', headers: { apikey: a.key, Authorization: 'Bearer ' + a.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: a.tok }) });
      const j = await r.json();
      const row = Array.isArray(j) ? j[0] : j;
      return { http: r.status, id: row && row.id, status: row && row.status };
    }, { url: SB, key: ANON, tok });
    log('share link -> track_ride', track);
    /* قبول ثم إلغاء السائق */
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(6000);
    await driver.evaluate(() => { const b = document.querySelector('#driverCancelBtn'); if (b) b.click(); });
    await sleep(1500);
    const maybe = await driver.evaluate(() => { const b = document.querySelector('[data-dcancel]') || document.querySelector('#dcancelDo'); if (b) { b.click(); return true; } return false; });
    await sleep(4000);
    log('driver cancel (extra click ' + maybe + ')', await read(id));
  } catch (e) {
    console.log('audit2 failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
