'use strict';
/* إثبات إن كل خطوة بتتسجل على السيرفر فعلًا — قراءة راجعة بعد كل خطوة */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const SB = 'https://jngbvbvdeldvrezjdkht.supabase.co';
const ANON = 'sb_publishable_DGd0ohi0d71uzkWD3ACKvQ_LZSAK6YY';
const FIELDS = 'status,driver_id,fare,rating,rider_rating,started_at,finished_at,rider_cancel_reason,driver_cancel_reason';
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
  const rows = [];
  const log = (step, got) => { rows.push({ step, got }); console.log(step + ' => ' + JSON.stringify(got)); };
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    const read = (id) => rider.evaluate(async (a) => {
      const key = localStorage.getItem('mashwarak.device');
      const r = await fetch(a.url + '/rest/v1/rides?id=eq.' + a.id + '&select=' + a.fields, { headers: { apikey: a.key, Authorization: 'Bearer ' + a.key, 'x-device-key': key } });
      const j = await r.json();
      return Array.isArray(j) && j[0] ? j[0] : { none: true, http: r.status };
    }, { url: SB, id, key: ANON, fields: FIELDS });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2000);
    /* 1) طلب */
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await rider.evaluate(() => { const b = document.querySelector('[data-pay="cash"]'); if (b) b.click(); });
    await sleep(1000);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4500);
    const id = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    if (!id) { console.log('NO RIDE CREATED'); }
    log('1 request', await read(id));
    /* 2) قبول */
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(6000);
    log('2 accept', await read(id));
    /* 3) وصول */
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(3500);
    log('3 arrived', await read(id));
    /* 4) بدء بالكود */
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); if (i) { i.value = c; document.querySelector('#codeOk').click(); } }, String(code));
    await sleep(4000);
    log('4 started', await read(id));
    /* 5) مصاريف إضافية */
    await driver.evaluate(() => { const b = document.querySelector('#extrasBtn'); if (b) b.click(); });
    await sleep(1200);
    await driver.evaluate(() => { const i = document.querySelector('#x-toll'); if (i) { i.value = '10'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await driver.evaluate(() => { const b = document.querySelector('#xSave'); if (b) b.click(); });
    await sleep(4000);
    log('5 extras', await read(id));
    /* 6) إنهاء */
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(4500);
    log('6 finished', await read(id));
    /* 7) بقشيش */
    await rider.waitForSelector('[data-tip]', { timeout: 20000 });
    await rider.evaluate(() => { const a = Array.from(document.querySelectorAll('[data-tip]')); const b = a.find((x) => x.getAttribute('data-tip') === '10'); if (b) b.click(); });
    await sleep(3500);
    log('7 tip', await read(id));
    /* 8) تقييم الراكب للسائق */
    await rider.evaluate(() => { const b = document.querySelector('[data-star="4"]'); if (b) b.click(); });
    await sleep(3000);
    log('8 rider rates driver', await read(id));
    /* 9) تقييم السائق للراكب */
    await driver.waitForSelector('[data-rstar="5"]', { timeout: 20000 });
    await driver.evaluate(() => document.querySelector('[data-rstar="5"]').click());
    await sleep(3000);
    log('9 driver rates rider', await read(id));
    /* 10) إلغاء راكب */
    await driver.evaluate(() => { const b = document.querySelector('#nextRide'); if (b) b.click(); });
    await sleep(2500);
    await rider.evaluate(() => { const b = document.querySelector('#doneBtn'); if (b) b.click(); });
    await sleep(2500);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click()); await pickResult(rider, 0);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click()); await pickResult(rider, 3);
    await sleep(1500);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4000);
    const id2 = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    await rider.evaluate(() => { const b = document.querySelector('#cancelBtn'); if (b) b.click(); });
    await rider.waitForSelector('[data-creason]', { timeout: 15000 });
    await rider.evaluate(() => { const a = document.querySelectorAll('[data-creason]'); (a[1] || a[0]).click(); });
    await sleep(400);
    await rider.evaluate(() => { const b = document.querySelector('#cancelDo'); if (b) b.click(); });
    await sleep(4000);
    log('10 rider cancel', await read(id2));
    /* 11) لينك المتابعة */
    const share = await rider.evaluate(async (a) => {
      const r = await fetch(a.url + '/rest/v1/rpc/track_ride', { method: 'POST', headers: { apikey: a.key, Authorization: 'Bearer ' + a.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: a.tok }) });
      const j = await r.json();
      return { http: r.status, row: Array.isArray(j) ? (j[0] ? { id: j[0].id, status: j[0].status } : null) : j };
    }, { url: SB, key: ANON, tok: process.env.TOK || '' });
    console.log('11 track (needs TOK env): ' + JSON.stringify(share));
  } catch (e) {
    console.log('audit failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
