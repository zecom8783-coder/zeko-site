'use strict';
/* مصاريف إضافية: السائق يضيف كوبري/انتظار، الراكب يشوفها في التفاصيل والإيصال */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots62';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 140)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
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
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2000);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(1200);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(5000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(9000);
    /* الراكب يلغي بعد ما السائق قبل — بسبب واضح */
    await rider.evaluate(() => { const b = document.querySelector('#cancelBtn'); if (b) b.click(); });
    await rider.waitForSelector('[data-creason]', { timeout: 15000 });
    await sleep(900);
    await rider.screenshot({ path: OUT + '/01-rider-cancel-sheet.png' });
    await rider.evaluate(() => { const a = document.querySelectorAll('[data-creason]'); (a[1] || a[0]).click(); });
    await sleep(400);
    await rider.evaluate(() => { const b = document.querySelector('#cancelDo'); if (b) b.click(); });
    await sleep(8000);
    const drv = await driver.evaluate(() => { const r = window.MSW.state().ride || {}; return { status: r.status || null, reason: r.riderCancelReason || null, shown: ((document.querySelector('#sheet') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 160) }; });
    await driver.screenshot({ path: OUT + '/02-driver-sees-rider-cancel.png' });
    await driver.evaluate(() => { location.hash = '#/ops'; });
    await sleep(8000);
    await driver.screenshot({ path: OUT + '/03-ops-rider-cancels.png' });
    const ops = await driver.evaluate(() => ((document.querySelector('#opsBody') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 400));
    const riderAfter = await rider.evaluate(() => { const s = window.MSW.state(); return { ride: s.ride ? s.ride.status : null, lastReport: (s.reports || [])[0] || null }; });
    await rider.evaluate(() => { location.hash = '#/history'; });
    await sleep(4000);
    await rider.screenshot({ path: OUT + '/04-rider-history-logs.png' });
    const hist = await rider.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 500));
    console.log('HIST: ' + JSON.stringify(hist));
    console.log('DRIVER: ' + JSON.stringify(drv) + '\nRIDER: ' + JSON.stringify(riderAfter) + '\nOPS: ' + JSON.stringify(ops));
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
