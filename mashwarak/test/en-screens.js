'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots98';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 100)));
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
    const p = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    console.log('HOME: ' + JSON.stringify((await txt(p)).slice(0, 700)));
    await p.screenshot({ path: OUT + '/01-home.png' });

    await p.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2000);
    await p.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
    await p.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await p.evaluate(() => document.querySelectorAll('.results button[data-lat]')[0].click());
    await sleep(1400);
    await p.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
    await sleep(1200);
    await p.evaluate(() => document.querySelectorAll('.results button[data-lat]')[3].click());
    await sleep(2500);
    console.log('RIDE: ' + JSON.stringify((await txt(p)).slice(0, 800)));
    await p.screenshot({ path: OUT + '/02-ride.png' });

    await p.evaluate(() => { location.hash = '#/history'; });
    await sleep(2200);
    console.log('HISTORY: ' + JSON.stringify((await txt(p)).slice(0, 400)));
    await p.screenshot({ path: OUT + '/03-history.png' });

    await p.evaluate(() => { location.hash = '#/ops'; });
    await sleep(2500);
    console.log('OPS: ' + JSON.stringify((await txt(p)).slice(0, 700)));
    await p.screenshot({ path: OUT + '/04-ops.png' });

    const d = await boot(browser, '#/drive', { latitude: 30.055, longitude: 31.242, accuracy: 12 });
    console.log('DRIVE: ' + JSON.stringify((await txt(d)).slice(0, 800)));
    await d.screenshot({ path: OUT + '/05-drive.png' });
  } catch (e) { console.log('en-screens failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
