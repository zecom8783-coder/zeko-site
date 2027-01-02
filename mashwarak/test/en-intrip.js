'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots103';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 110)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2600);
  return page;
}
const txt = (p) => p.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | '));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.055, longitude: 31.242, accuracy: 12 });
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
    await sleep(3500);
    console.log('RIDER_SEARCH: ' + JSON.stringify((await txt(rider)).slice(0, 400)));
    await rider.screenshot({ path: OUT + '/01-rider-searching.png' });
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(4500);
    console.log('DRIVER_INRIDE: ' + JSON.stringify((await txt(driver)).slice(0, 520)));
    await driver.screenshot({ path: OUT + '/02-driver-accepted.png' });
    console.log('RIDER_ACCEPTED: ' + JSON.stringify((await txt(rider)).slice(0, 460)));
    await rider.screenshot({ path: OUT + '/03-rider-accepted.png' });
    const token = await rider.evaluate(async () => {
      const st = window.MSW.state();
      const url = await window.MSW.createShareLink(st.ride, 24);
      return url || null;
    });
    console.log('TOKEN: ' + token);
    if (token) {
      await rider.goto(token, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(3500);
      const t = await rider.evaluate(() => document.body.innerText.replace(/\n+/g, ' | '));
      console.log('TRACK: ' + JSON.stringify(t.slice(0, 520)));
      await rider.screenshot({ path: OUT + '/04-track.png' });
    }
  } catch (e) { console.log('en-intrip failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
