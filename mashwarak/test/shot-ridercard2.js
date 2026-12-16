'use strict';
/* الحالة المهمة: راكب عنده مشوار خلص — السائق يشوف عدده وتقييمه */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots79';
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
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2000);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(1000);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(6000);
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(2500);
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code));
    await sleep(3500);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(3000);
    await driver.evaluate(() => { const b = document.querySelector('[data-rstar="5"]'); if (b) b.click(); });
    await sleep(2500);
    await driver.evaluate(() => { const b = document.querySelector('#nextRide'); if (b) b.click(); });
    await sleep(3000);
    /* الراكب يطلب تاني */
    await rider.evaluate(() => { location.hash = '#/home'; });
    await sleep(2500);
    await rider.evaluate(() => { const b = document.querySelector('.last-trip [data-last]'); if (b) b.click(); });
    await sleep(3500);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    /* استنى لحد ما طلب الراكب ده بالتحديد يوصل للسائق */
    const myId = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    let ok = false;
    for (let i = 0; i < 14 && !ok; i++) {
      await sleep(2500);
      ok = await driver.evaluate((id) => {
        const s = window.MSW.state();
        const first = (s.openRides || [])[0];
        return !!first && first.id === id && !!document.getElementById('riderScore');
      }, myId);
    }
    await sleep(1500);
    const dbg = await rider.evaluate(() => { const r = window.MSW.state().ride || {}; return { status: r.status, remoteId: r.remoteId || null, code: r.code || null }; });
    const dbgD = await driver.evaluate(() => { const s = window.MSW.state(); return { open: (s.openRides || []).map(function (x) { return x.code; }), online: s.driver.online, ride: s.ride ? s.ride.status : null }; });
    console.log('RIDER: ' + JSON.stringify(dbg) + '\nDRIVER: ' + JSON.stringify(dbgD));
    const card = await driver.evaluate(() => {
      const c = document.querySelector('.req');
      const sc = document.getElementById('riderScore');
      return { card: c ? c.innerText.replace(/\n+/g, ' | ').slice(0, 220) : null, score: sc ? sc.textContent : null };
    });
    await driver.screenshot({ path: OUT + '/01-driver-rider-stats.png' });
    console.log('CARD: ' + JSON.stringify(card));
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
