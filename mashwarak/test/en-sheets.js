'use strict';
const puppeteer = require('puppeteer-core');
const BASE = 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots111';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 110)));
  await p.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await p.setGeolocation(geo);
  await p.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1','en'); sessionStorage.setItem('mashwarak.splash','1'); });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2600);
  return p;
}
const txt = (p, sel) => p.evaluate((s) => { const n = s ? document.querySelector(s) : document.querySelector('#app'); return n ? n.innerText.replace(/\n+/g, ' | ') : null; }, sel);
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const ops = await boot(browser, '#/ops', { latitude: 30.04, longitude: 31.23, accuracy: 20 });
    await sleep(2500);
    console.log('OPS: ' + JSON.stringify((await txt(ops)).slice(0, 600)));
    await ops.screenshot({ path: OUT + '/01-ops-en.png' });
    const about = await boot(browser, '#/about', { latitude: 30.04, longitude: 31.23, accuracy: 20 });
    await sleep(2000);
    await about.screenshot({ path: OUT + '/02-about-en.png' });
    console.log('ABOUT: ' + JSON.stringify((await txt(about)).slice(0, 400)));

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
    await sleep(700);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(3000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(4000);
    /* شيت الإلغاء */
    await rider.evaluate(() => { const b = document.querySelector('#cancelBtn'); if (b) b.click(); });
    await sleep(1200);
    console.log('CANCEL_SHEET: ' + JSON.stringify((await txt(rider, '#sheet')).slice(0, 420)));
    await rider.screenshot({ path: OUT + '/03-cancel-sheet-en.png' });
    await rider.evaluate(() => { const x = document.querySelector('#sheetClose, [data-close]'); if (x) x.click(); else location.hash = '#/ride'; });
    await sleep(1500);
    /* شيت الطوارئ */
    await rider.evaluate(() => { const b = document.querySelector('#sosBtn'); if (b) b.click(); });
    await sleep(1200);
    console.log('SOS_SHEET: ' + JSON.stringify((await txt(rider, '#sheet')).slice(0, 420)));
    await rider.screenshot({ path: OUT + '/04-sos-sheet-en.png' });
    await rider.evaluate(() => { const x = document.querySelector('#sheetClose, [data-close]'); if (x) x.click(); });
    await sleep(1200);
    /* شيت البلاغ */
    await rider.evaluate(() => { const b = document.querySelector('#reportBtn'); if (b) b.click(); });
    await sleep(1300);
    console.log('REPORT_SHEET: ' + JSON.stringify((await txt(rider, '#sheet')).slice(0, 420)));
    await rider.screenshot({ path: OUT + '/05-report-sheet-en.png' });
    await rider.evaluate(() => { const x = document.querySelector('#sheetClose, [data-close]'); if (x) x.click(); });
    await sleep(1000);
    /* إنهاء المشوار من جهة السائق */
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(2200);
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code));
    await sleep(3200);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(4000);
    await driver.screenshot({ path: OUT + '/06-driver-finish-en.png' });
    console.log('DRIVER_FINISH: ' + JSON.stringify((await txt(driver)).slice(0, 300)));
    await rider.waitForSelector('[data-tip]', { timeout: 25000 });
    await rider.screenshot({ path: OUT + '/07-rider-finished-en.png' });
    console.log('RIDER_FINISHED: ' + JSON.stringify((await txt(rider)).slice(0, 400)));
    await rider.evaluate(() => { const b = document.querySelector('#doneBtn'); if (b) b.click(); });
    await sleep(2500);
    console.log('RIDER_HOME: ' + JSON.stringify((await txt(rider)).slice(0, 260)));
    await rider.screenshot({ path: OUT + '/08-rider-home-after-en.png' });
  } catch (e) { console.log('en-sheets failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
