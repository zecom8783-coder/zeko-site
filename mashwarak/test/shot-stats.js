'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots43';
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
  await page.evaluate((i) => {
    const all = document.querySelectorAll('.results button[data-lat]');
    (all[Math.min(i, all.length - 1)] || all[0]).click();
  }, idx || 0);
  await sleep(1500);
}
async function request(page, a, b) {
  await page.evaluate(() => { if (location.hash !== '#/ride') location.hash = '#/ride'; });
  await sleep(1800);
  await page.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
  await pickResult(page, a);
  await page.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
  await pickResult(page, b);
  await page.evaluate(() => { const c = document.querySelector('[data-pay="cash"]'); if (c) c.click(); });
  await sleep(1200);
  await page.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
  await page.evaluate(() => document.querySelector('#reqBtn').click());
  await sleep(5000);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);

    await request(rider, 0, 3);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(9000);
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(3500);
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); i.value = c; document.querySelector('#codeOk').click(); }, String(code || ''));
    await sleep(6000);

    /* لوحة التشغيل أثناء مشوار شغّال: لازم المشوار يظهر حي مش مسيب */
    await driver.evaluate(() => { location.hash = '#/ops'; });
    await sleep(6000);
    await driver.screenshot({ path: OUT + '/01-ops-live-trip.png' });
    const opsText = await driver.evaluate(() => (document.querySelector('#opsBody') || {}).innerText || '');
    console.log('OPS: ' + JSON.stringify(opsText.replace(/\n+/g, ' | ').slice(0, 220)));

    await driver.evaluate(() => { location.hash = '#/drive'; });
    await sleep(3000);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(6000);
    await driver.evaluate(() => { const b = document.querySelector('#nextRide'); if (b) b.click(); });
    await sleep(2500);

    /* طلب تاني ونرفضه عشان نسبة القبول تبان حقيقية */
    await rider.evaluate(() => { const b = document.querySelector('#doneBtn'); if (b) b.click(); });
    await sleep(2500);
    await request(rider, 1, 4);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#rejectBtn').click());
    await sleep(3000);

    await driver.evaluate(() => {
      const h = Array.from(document.querySelectorAll('h2')).find((x) => x.textContent.includes('أدائي'));
      if (h) h.scrollIntoView({ block: 'center' });
    });
    await sleep(1500);
    await driver.screenshot({ path: OUT + '/02-stats-card.png' });
    const stats = await driver.evaluate(() => {
      const s = window.MSW.state().driver.stats || {};
      return { offers: s.offers, accepted: s.accepted, rejected: s.rejected };
    });
    console.log('STATS: ' + JSON.stringify(stats));
  } catch (e) {
    console.log('stats script failed: ' + e.message.slice(0, 150));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
