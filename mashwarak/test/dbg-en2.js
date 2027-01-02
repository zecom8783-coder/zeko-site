'use strict';
const puppeteer = require('puppeteer-core');
const BASE = 'https://zeko-apps.onrender.com/mashwarak/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 160)));
  await page.setViewport({ width: 430, height: 900 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3000);
  return page;
}
async function pickResult(page, text, idx) {
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  const n = await page.evaluate(() => document.querySelectorAll('.results button[data-lat]').length);
  console.log('RESULTS: ' + n);
  await page.evaluate((i) => {
    const all = document.querySelectorAll('.results button[data-lat]');
    (all[Math.min(i, all.length - 1)] || all[0]).click();
  }, idx || 0);
  await sleep(1500);
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    console.log('RIDER LANG: ' + await rider.evaluate(() => (window.MSW && window.MSW.i18n && window.MSW.i18n.lang) || 'none'));
    const sw = await driver.evaluate(() => !!document.querySelector('#onlineSwitch'));
    console.log('DRIVER SWITCH: ' + sw);
    if (sw) await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);
    console.log('DRIVER ONLINE: ' + await driver.evaluate(() => !!(window.MSW.state().driver || {}).online));
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2000);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, '', 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, '', 3);
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(1200);
    const st = await rider.evaluate(() => { const d = window.MSW.state().draft || {}; const b = document.querySelector('#reqBtn'); return { pickup: (d.pickup||{}).label, dropoff: (d.dropoff||{}).label, km: d.distanceM, btn: !!b, dis: b && b.disabled }; });
    console.log('DRAFT: ' + JSON.stringify(st));
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(7000);
    console.log('RIDE: ' + JSON.stringify(await rider.evaluate(() => { const r = window.MSW.state().ride || {}; return { status: r.status, remoteId: r.remoteId, stops: (r.stops || []).length }; })));
    console.log('DRIVER OPEN: ' + JSON.stringify(await driver.evaluate(async () => { const c = window.MSW.remote.client(); const res = await c.rpc('list_open_rides'); return { open: (window.MSW.state().openRides || []).length, rows: (res.data || []).length, err: res.error && res.error.message }; })));
  } catch (e) { console.log('dbg-en failed: ' + e.message.slice(0, 150)); }
  finally { await browser.close(); }
})();
