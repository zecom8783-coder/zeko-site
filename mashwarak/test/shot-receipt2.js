'use strict';
/* إيصال مشوار ملغي: عربي وإنجليزي، من لينك على جهاز جديد */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots86';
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
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await sleep(1500);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4000);
    const id = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    await rider.evaluate(() => { const b = document.querySelector('#cancelBtn'); if (b) b.click(); });
    await rider.waitForSelector('[data-creason]', { timeout: 15000 });
    await rider.evaluate(() => { const a = document.querySelectorAll('[data-creason]'); (a[1] || a[0]).click(); });
    await sleep(400);
    await rider.evaluate(() => { const b = document.querySelector('#cancelDo'); if (b) b.click(); });
    await sleep(3500);
    const en = await boot(browser, '#/home', { latitude: 30.05, longitude: 31.24, accuracy: 20 });
    await en.goto(BASE + 'receipt.html?t=' + encodeURIComponent(id) + '&lang=en', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4000);
    const enTxt = await en.evaluate(() => ((document.getElementById('rc') || {}).innerText || '').replace(/\n+/g, ' | '));
    await en.screenshot({ path: OUT + '/01-receipt-canceled-en.png', fullPage: false });
    const ar = await boot(browser, '#/home', { latitude: 30.05, longitude: 31.24, accuracy: 20 });
    await ar.goto(BASE + 'receipt.html?t=' + encodeURIComponent(id), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4000);
    const arTxt = await ar.evaluate(() => ((document.getElementById('rc') || {}).innerText || '').replace(/\n+/g, ' | '));
    await ar.screenshot({ path: OUT + '/02-receipt-canceled-ar.png', fullPage: false });
    console.log('EN: ' + JSON.stringify(enTxt.slice(0, 400)));
    console.log('AR: ' + JSON.stringify(arTxt.slice(0, 400)));
  } catch (e) {
    console.log('failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
