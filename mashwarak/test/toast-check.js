'use strict';
const puppeteer = require('puppeteer-core');
const BASE = 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots105';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, lang, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 110)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate((l) => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', l); sessionStorage.setItem('mashwarak.splash', '1'); }, lang);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2600);
  return page;
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const lang of ['en', 'ar']) {
      const p = await boot(browser, lang, '#/wallet', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
      await p.evaluate(() => { const b = document.querySelector('[data-top="100"]'); if (b) b.click(); });
      await sleep(700);
      const t = await p.evaluate(() => { const n = document.querySelector('.toast, .flash'); return n ? n.innerText.trim() : null; });
      console.log('TOAST_' + lang.toUpperCase() + ': ' + JSON.stringify(t));
      await p.screenshot({ path: OUT + '/01-wallet-topup-' + lang + '.png' });
    }
    /* توست القبول الحقيقي: سائق يقبل طلب راكب إنجليزي */
    const rider = await boot(browser, 'en', '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, 'en', '#/drive', { latitude: 30.055, longitude: 31.242, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(1800);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => document.querySelectorAll('.results button[data-lat]')[0].click());
    await sleep(1400);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
    await sleep(1200);
    await rider.evaluate(() => document.querySelectorAll('.results button[data-lat]')[3].click());
    await sleep(2200);
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(800);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(3000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    try { await rider.waitForSelector('#rideNotice', { timeout: 25000 }); } catch (e) { console.log('notice timeout'); }
    await sleep(400);
    const t2 = await rider.evaluate(() => { const n = document.querySelector('.ridenotice, .toast, .flash'); return n ? n.innerText.trim() : null; });
    console.log('TOAST_ACCEPT_EN: ' + JSON.stringify(t2));
    await rider.screenshot({ path: OUT + '/02-rider-accept-toast-en.png' });
  } catch (e) { console.log('toast-check failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
