/* مشوارك — اختبار جهازين (راكب + سائق) على نفس السيرفر
   Mashwarak two-device test: rider requests, driver accepts, both see the same ride.
   Run:  npm i puppeteer-core
         BASE=https://zeko-apps.onrender.com/mashwarak/ node test/two-device.js
   Optional: CHROME=/usr/bin/google-chrome (default) */
'use strict';
const puppeteer = require('puppeteer-core');

const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || '' });
  console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail ? '  — ' + detail : ''));
}

async function boot(browser, hash, geo, label) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(label + ' page error: ' + e.message.slice(0, 120)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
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
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ar-EG'],
  });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 }, 'rider');
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 }, 'driver');

    const ver = await rider.evaluate(() => window.MSW && window.MSW.VERSION);
    check('app loaded with a version', !!ver, 'v' + ver);

    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2500);
    const online = await driver.evaluate(() => !!(window.MSW.state().driver || {}).online);
    check('driver went online', online);

    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2000);
    await pick(rider, 'pickup', 'التحرير');
    await pick(rider, 'dropoff', 'مدينة نصر');
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await sleep(800);
    const quote = await rider.evaluate(() => (document.querySelector('#reqBtn') || {}).textContent);
    check('rider got a fare quote', !!quote, String(quote).slice(0, 40));

    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(5000);
    const riderSearching = await rider.evaluate(() => (window.MSW.state().ride || {}).status);
    check('ride created and searching', riderSearching === 'searching', 'status=' + riderSearching);

    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    check('driver received the request over the network', true);

    const accDbg = await driver.evaluate(async () => {
      const M = window.MSW;
      const c = M.remote.client();
      const rid = (M.state().openRides && M.state().openRides[0] && M.state().openRides[0].id) || null;
      const did = (await c.rpc('my_driver_id')).data;
      return { rid: rid, serverId: M.state().driver.serverId || null, myDriverId: did, devKey: M.remote.deviceKey() };
    });
    console.log('DRIVER DEBUG:', JSON.stringify(accDbg));
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(9000);
    const accErr = await driver.evaluate(() => (window.MSW.state().ride || {}).remoteId || null);
    console.log('DRIVER RIDE REMOTE:', accErr);
    const driverStatus = await driver.evaluate(() => (window.MSW.state().ride || {}).status);
    check('driver accepted', driverStatus === 'accepted' || driverStatus === 'arrived', 'status=' + driverStatus);

    const riderDbg = await rider.evaluate(async () => {
      const M = window.MSW;
      const rid = (M.state().ride || {}).remoteId;
      let read = null, err = null;
      try {
        const res = await M.remote.client().from('rides').select('id,status').eq('id', rid).maybeSingle();
        read = res.data; err = res.error && res.error.message;
      } catch (e) { err = String(e && e.message); }
      return { rid: rid, read: read, err: err, stateStatus: (M.state().ride || {}).status, sw: !!navigator.serviceWorker.controller };
    });
    console.log('RIDER DEBUG:', JSON.stringify(riderDbg));
    const riderSees = await rider.evaluate(() => ({
      status: (window.MSW.state().ride || {}).status,
      name: ((document.querySelector('.driver-card .info b') || {}).textContent || '').trim(),
    }));
    check('rider sees the accepted ride', riderSees.status === 'accepted' || riderSees.status === 'arrived', 'status=' + riderSees.status);
    check('rider sees the driver from the server', !!riderSees.name, riderSees.name);

    /* ---------- حراسة المشوار: وصلت، كود غلط، كود صح، إنهاء ---------- */
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(4000);
    const arrivedStatus = await driver.evaluate(() => (window.MSW.state().ride || {}).status);
    check('driver marked arrived', arrivedStatus === 'arrived', 'status=' + arrivedStatus);

    const rideCode = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    await driver.evaluate(() => { document.querySelector('#startCode').value = '0000'; });
    await driver.evaluate(() => document.querySelector('#codeOk').click());
    await sleep(4000);
    const wrongMsg = await driver.evaluate(() => ((document.querySelector('#codeErr') || {}).textContent || '').trim());
    const afterWrong = await driver.evaluate(() => (window.MSW.state().ride || {}).status);
    check('wrong start code is refused', afterWrong !== 'started' && !!wrongMsg, (wrongMsg || 'no message').slice(0, 45) + ' | status=' + afterWrong);

    await driver.evaluate((c) => {
      const i = document.querySelector('#startCode');
      if (i) { i.value = c; document.querySelector('#codeOk').click(); }
    }, String(rideCode || ''));
    await sleep(6000);
    const startedStatus = await driver.evaluate(() => (window.MSW.state().ride || {}).status);
    check('right code starts the trip', startedStatus === 'started', 'status=' + startedStatus);

    await sleep(5000);
    const riderStarted = await rider.evaluate(() => (window.MSW.state().ride || {}).status);
    check('rider sees the trip started', riderStarted === 'started', 'status=' + riderStarted);

    /* عميل مجهول (من غير مفتاح جهاز) يحاول يقفل المشوار */
    const anonPatch = await rider.evaluate(async () => {
      const c = window.MSW.remote.client();
      const rid = (window.MSW.state().ride || {}).remoteId;
      const url = c.supabaseUrl + '/rest/v1/rides?id=eq.' + rid;
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { apikey: c.supabaseKey, Authorization: 'Bearer ' + c.supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify({ status: 'finished' })
      });
      const txt = await res.text();
      return { code: res.status, rows: (function () { try { return JSON.parse(txt).length; } catch (e) { return -1; } })() };
    });
    check('anonymous client cannot change the trip', anonPatch.rows === 0, 'http=' + anonPatch.code + ' rows=' + anonPatch.rows);

    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(6000);
    const riderFinished = await rider.evaluate(() => (window.MSW.state().ride || {}).status);
    check('rider sees the trip finished', riderFinished === 'finished', 'status=' + riderFinished);

    const done = results.filter((r) => r.ok).length;
    console.log('\n' + done + '/' + results.length + ' checks passed');
    process.exitCode = done === results.length ? 0 : 1;
  } catch (e) {
    console.log('FAIL  test crashed — ' + e.message.slice(0, 160));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
