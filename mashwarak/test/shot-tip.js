'use strict';
/* مصاريف إضافية: السائق يضيف كوبري/انتظار، الراكب يشوفها في التفاصيل والإيصال */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots56';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 140)));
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
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(4000);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code || ''));
    await sleep(7000);
    const quoteTotal = await rider.evaluate(() => ((window.MSW.state().ride || {}).fare || {}).total);
    await driver.evaluate(() => { const b = document.querySelector('#extrasBtn'); if (b) b.click(); });
    await driver.waitForSelector('#xSave', { timeout: 15000 });
    await driver.evaluate(() => { document.querySelector('#x-toll').value = '15'; document.querySelector('#x-wait').value = '10'; });
    await sleep(600);
    await driver.screenshot({ path: OUT + '/01-driver-extras-sheet.png' });
    await driver.evaluate(() => document.querySelector('#xSave').click());
    await sleep(6000);
    const drv = await driver.evaluate(() => { const f = (window.MSW.state().ride || {}).fare || {}; return { total: f.total, extras: f.extras || [], final: window.MSW.fareFinal(f) }; });
    await driver.screenshot({ path: OUT + '/02-driver-after-extras.png' });
    const rid = await rider.evaluate(() => { const f = (window.MSW.state().ride || {}).fare || {}; return { total: f.total, extras: f.extras || [], final: window.MSW.fareFinal(f), shown: ((document.querySelector('#sheet') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 200) }; });
    await rider.screenshot({ path: OUT + '/03-rider-sees-extras.png' });
    await rider.evaluate(() => { const b = document.querySelector('#fareDetailsTrip'); if (b) b.click(); });
    await sleep(1500);
    await rider.screenshot({ path: OUT + '/04-rider-fare-details.png' });
    await rider.evaluate(() => { const m = document.querySelector('.modal'); if (m) m.remove(); });
    await sleep(500);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(7000);
    /* الراكب يبعت بقشيش 10 جنيه — السائق لازم يشوفه */
    await rider.evaluate(() => { const b = document.querySelector('[data-tip="10"]'); if (b) b.click(); });
    await sleep(7000);
    const drvTip = await driver.evaluate(() => { const r = window.MSW.state().ride || {}; const t = window.MSW.state().driver.today || {}; return { tip: r.tip || 0, today: t.total, shown: ((document.querySelector('#sheet') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 220) }; });
    await driver.screenshot({ path: OUT + '/01-driver-got-tip.png' });
    const ridTip = await rider.evaluate(() => { const r = window.MSW.state().ride || {}; return { tip: r.tip || 0, shown: ((document.querySelector('#sheet') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 160) }; });
    await rider.screenshot({ path: OUT + '/02-rider-tip-sent.png' });
    await rider.evaluate(() => { const b = document.querySelector('#receiptBtn'); if (b) b.click(); });
    await sleep(3500);
    await rider.screenshot({ path: OUT + '/03-receipt-with-tip.png' });
    await driver.evaluate(() => { const b = document.querySelector('#nextRide'); if (b) b.click(); });
    await sleep(3000);
    const earn = await driver.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 700));
    await driver.screenshot({ path: OUT + '/04-driver-earnings-with-tip.png' });
    console.log('DRIVER: ' + JSON.stringify(drvTip) + '\nRIDER: ' + JSON.stringify(ridTip) + '\nEARN: ' + JSON.stringify(earn));
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
