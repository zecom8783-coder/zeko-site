'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots42';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('page error: ' + e.message.slice(0, 120)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3000);
  return page;
}

async function pickResult(page, text) {
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate((t) => {
    const b = Array.from(document.querySelectorAll('.results button[data-lat]')).find((e) => e.textContent.includes(t));
    (b || document.querySelector('.results button[data-lat]')).click();
  }, text);
  await sleep(1200);
}

async function pick(page, which, text, idx) {
  await page.evaluate((w) => document.querySelector('[data-pick="' + w + '"]').click(), which);
  if (text) { await pickResult(page, text); return; }
  await page.waitForSelector('.results button[data-lat]', { timeout: 30000 });
  await page.evaluate((i) => {
    const all = document.querySelectorAll('.results button[data-lat]');
    (all[Math.min(i, all.length - 1)] || all[0]).click();
  }, idx || 0);
  await sleep(1500);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const lang = process.env.LANGX || 'ar';
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2000);
    await pick(rider, 'pickup', lang === 'en' ? '' : 'التحرير', 0);
    await pick(rider, 'dropoff', lang === 'en' ? '' : 'مدينة نصر', 3);
    /* محطة في الطريق */
    await rider.evaluate(() => { const b = document.querySelector('[data-addstop]'); if (b) b.click(); });
    await sleep(1200);
    if (process.env.LANGX === 'en') { await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 }); await rider.evaluate(() => { const a = document.querySelectorAll('.results button[data-lat]'); (a[2] || a[0]).click(); }); await sleep(1500); } else { await pickResult(rider, 'المعادي'); }
    const draft = await rider.evaluate(() => {
      const d = window.MSW.state().draft || {};
      return { stops: (d.stops || []).map((s) => s.label), km: d.distanceM };
    });
    console.log('DRAFT: ' + JSON.stringify(draft));
    /* الدفع كاش: الأجرة بعد المحطة أكبر من رصيد المحفظة التجريبي */
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(1200);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(5000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(9000);
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(3500);
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); i.value = c; document.querySelector('#codeOk').click(); }, String(code || ''));
    await sleep(7000);
    const trip = await driver.evaluate(() => {
      const r = window.MSW.state().ride || {};
      return { status: r.status, stopIdx: r.stopIdx, stops: (r.stops || []).map((s) => s.label), geo: (r.tripGeo || []).length,
               strip: !!document.querySelector('#stopCard'), stripText: ((document.querySelector('#stopTxt') || {}).textContent || '').trim() };
    });
    console.log('TRIP: ' + JSON.stringify(trip));
    await driver.screenshot({ path: OUT + '/01-trip-with-stop.png' });
    await driver.evaluate(() => { const b = document.querySelector('#stopReachedBtn'); if (b) b.click(); });
    await sleep(4000);
    const after = await driver.evaluate(() => {
      const r = window.MSW.state().ride || {};
      return { stopIdx: r.stopIdx, strip: !!document.querySelector('#stopCard'), eta: ((document.querySelector('#dEta') || {}).textContent || '').trim() };
    });
    console.log('AFTER-STOP: ' + JSON.stringify(after));
    await driver.screenshot({ path: OUT + '/02-after-stop.png' });
  } catch (e) {
    console.log('stops script failed: ' + e.message.slice(0, 160));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
