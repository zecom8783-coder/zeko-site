'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots44';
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
  await sleep(3000);
  return page;
}
async function pickResult(page, idx) {
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate((i) => { const a = document.querySelectorAll('.results button[data-lat]'); (a[Math.min(i, a.length - 1)] || a[0]).click(); }, idx || 0);
  await sleep(1500);
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await rider.evaluate(() => { const c = document.querySelector('[data-pay="cash"]'); if (c) c.click(); });
    await sleep(1200);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(5000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(9000);
    const before = await rider.evaluate(() => (window.MSW.state().ride || {}).status);
    await driver.evaluate(() => { const b = document.querySelector('#driverCancelBtn'); if (b) b.click(); });
    await driver.waitForSelector('[data-dcancel]', { timeout: 15000 });
    await sleep(1200);
    await driver.screenshot({ path: OUT + '/01-driver-cancel-sheet.png' });
    await driver.evaluate(() => { const a = document.querySelectorAll('[data-dcancel]'); (a[1] || a[0]).click(); });
    await sleep(7000);
    const riderAfter = await rider.evaluate(() => { const r = window.MSW.state().ride || {}; return { status: r.status, reason: r.driverCancelReason || null }; });
    const driverAfter = await driver.evaluate(() => { const s = window.MSW.state(); return { ride: s.ride ? s.ride.status : null, canceled: (s.driver.stats || {}).canceled }; });
    console.log('BEFORE: ' + before + ' | RIDER AFTER: ' + JSON.stringify(riderAfter) + ' | DRIVER AFTER: ' + JSON.stringify(driverAfter));
    await rider.screenshot({ path: OUT + '/02-rider-back-to-searching.png' });
    /* لوحة التشغيل: لازم الاعتذار وسببه يبانوا */
    await driver.evaluate(() => { location.hash = '#/ops'; });
    await sleep(7000);
    await driver.screenshot({ path: OUT + '/03-ops-stepbacks.png' });
    const ops = await driver.evaluate(() => ((document.querySelector('#opsBody') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 260));
    console.log('OPS: ' + JSON.stringify(ops));
  } catch (e) {
    console.log('dcancel script failed: ' + e.message.slice(0, 150));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
