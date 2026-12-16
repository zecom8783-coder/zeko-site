'use strict';
/* كارت الطلب عند السائق: بيانات راكب عنده مشاوير + حالة راكب جديد */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots75';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo, fresh) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 140)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (fresh) await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
  else await page.evaluate(() => { sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2500);
  return page;
}
async function pickResult(page, idx) {
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate((i) => { const a = document.querySelectorAll('.results button[data-lat]'); (a[Math.min(i, a.length - 1)] || a[0]).click(); }, idx || 0);
  await sleep(1400);
}
async function requestRide(page) {
  await page.evaluate(() => { location.hash = '#/ride'; });
  await sleep(1800);
  await page.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(page, 0);
  await page.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(page, 3);
  await page.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
  await sleep(1000);
  await page.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
  await page.evaluate(() => document.querySelector('#reqBtn').click());
  await sleep(4500);
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const riderA = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 }, true);
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 }, true);
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2000);
    /* مشوار كامل عشان الراكب يبقى عنده سجل على السيرفر */
    await requestRide(riderA);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(7000);
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(2500);
    const code = await riderA.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code));
    await sleep(3500);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(3500);
    /* السائق يقيّم الراكب ٥ نجوم ويرجع جاهز لطلبات جديدة */
    await driver.evaluate(() => { const b = document.querySelector('[data-rstar="5"]'); if (b) b.click(); });
    await sleep(2500);
    await driver.evaluate(() => { const b = document.querySelector('#nextRide'); if (b) b.click(); });
    await sleep(2500);
    /* نفس الراكب يطلب تاني — السائق لازم يشوف إن عنده مشوار */
    await riderA.evaluate(() => { location.hash = '#/home'; });
    await sleep(2500);
    await riderA.evaluate(() => { const b = document.querySelector('.last-trip [data-last]'); if (b) b.click(); });
    await sleep(3000);
    await riderA.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await riderA.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(7000);
    const card1 = await driver.evaluate(() => {
      const c = document.querySelector('.req');
      return c ? c.innerText.replace(/\n+/g, ' | ').slice(0, 200) : null;
    });
    await driver.screenshot({ path: OUT + '/01-driver-known-rider.png' });
    /* السائق يرفض طلب الراكب القديم، وراكب جديد من جهاز تاني يطلب */
    await driver.evaluate(() => { const b = document.querySelector('#rejectBtn'); if (b) b.click(); });
    await sleep(4000);
    const riderB = await boot(browser, '#/home', { latitude: 30.0620, longitude: 31.2500, accuracy: 20 }, true);
    await requestRide(riderB);
    await sleep(6000);
    const card2 = await driver.evaluate(() => {
      const c = document.querySelector('.req');
      return c ? c.innerText.replace(/\n+/g, ' | ').slice(0, 200) : null;
    });
    await driver.screenshot({ path: OUT + '/02-driver-new-rider.png' });
    console.log('KNOWN: ' + JSON.stringify(card1) + '\nNEW: ' + JSON.stringify(card2));
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
