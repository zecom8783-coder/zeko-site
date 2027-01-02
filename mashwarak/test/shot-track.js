'use strict';
/* صفحة المتابعة: وصول متوقع بالساعة + تنبيه إن الموقع مش بيتحدّث */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots67';
const EN = process.env.LANGX === 'en';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 140)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate((en) => { localStorage.clear(); if (en) localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); }, EN);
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
    await sleep(8000);
    const link = await rider.evaluate(() => new Promise((res) => { window.MSW.createShareLink(window.MSW.state().ride, 24).then(res); }));
    console.log('LINK: ' + String(link).slice(0, 80));
    const watcher = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const url = String(link);
    await watcher.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(9000);
    const t1 = await watcher.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | ').slice(0, 260));
    await watcher.screenshot({ path: OUT + '/01-track-live.png' });
    const tiles = () => watcher.evaluate(() => {
      const t = Array.from(document.querySelectorAll('img.leaflet-tile'));
      return t.filter((x) => x.complete && x.naturalWidth > 0).length + '/' + t.length;
    });
    console.log('TILES@9s: ' + await tiles());
    /* الخريطة تفضل ظاهرة بعد دقيقة كاملة من التحديث التلقائي */
    await sleep(25000);
    console.log('TILES@41s: ' + await tiles());
    await watcher.screenshot({ path: OUT + '/02-track-after-40s.png' });
    /* نخلي الساعة كأنها عدّت دقيقتين من غير ما موقع السائق يتغيّر */
    await watcher.evaluate(() => { const real = Date.now; const shift = 150000; Date.now = () => real.call(Date) + shift; });
    await sleep(16000);
    const t2 = await watcher.evaluate(() => { const s = document.getElementById('tkStale'); return s && s.style.display !== 'none' ? s.textContent : null; });
    await watcher.screenshot({ path: OUT + '/03-track-stale.png' });
    console.log('TRACK: ' + JSON.stringify(t1) + '\nSTALE: ' + JSON.stringify(t2));
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 180));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
