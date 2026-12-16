'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots41';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot(browser, hash, geo, lang) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate((l) => {
    localStorage.clear();
    sessionStorage.setItem('mashwarak.splash', '1');
    localStorage.setItem('mashwarak.lang.v1', l);
  }, lang);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3000);
  return page;
}

async function pick(page, which, text) {
  await page.evaluate((w) => document.querySelector('[data-pick="' + w + '"]').click(), which);
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate((t) => {
    const b = Array.from(document.querySelectorAll('.results button[data-lat]')).find((e) => e.textContent.includes(t));
    (b || document.querySelector('.results button[data-lat]')).click();
  }, text);
  await sleep(1000);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const lang = process.env.LANGX || 'ar';
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 }, lang);
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 }, lang);
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2000);
    await pick(rider, 'pickup', lang === 'en' ? '' : 'التحرير', 0);
    await pick(rider, 'dropoff', lang === 'en' ? '' : 'مدينة نصر', 3);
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
    await driver.evaluate(() => { document.querySelector('#startCode').value = '0000'; });
    await driver.evaluate(() => document.querySelector('#codeOk').click());
    await sleep(4000);
    await driver.screenshot({ path: OUT + '/' + lang + '-01-wrong-code.png' });
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await rider.screenshot({ path: OUT + '/' + lang + '-02-rider-code.png' });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code || ''));
    await sleep(7000);
    await driver.screenshot({ path: OUT + '/' + lang + '-03-trip-started.png' });
    await rider.screenshot({ path: OUT + '/' + lang + '-04-rider-sees-started.png' });
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(6000);
    await rider.screenshot({ path: OUT + '/' + lang + '-05-rider-finished.png' });
    console.log('shots done, code=' + code);
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 160));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
