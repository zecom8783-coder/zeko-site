'use strict';
/* اختبار المشوار كامل على السيرفر الجديد: طلب → قبول → وصول → بدء بالكود → مصاريف → إنهاء → بقشيش → إيصال */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'http://127.0.0.1:8899/';
const OUT = process.env.OUT || '/workspace/mw/shots';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail) { results.push({ name, ok: !!ok, detail: detail || '' }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail ? '  — ' + detail : '')); }
function seed() {
  const iso = (d) => d.toISOString().slice(0, 10);
  const t = Date.now();
  return { docs: { idFront: true, idBack: true, record: true }, history: [{ at: t - 9e7, action: 'approve', by: 'team', reason: '' }],
    status: 'approved', submittedAt: t - 1e8, decidedAt: t - 9e7,
    idExpiry: iso(new Date(t + 200 * 864e5)), recordIssued: iso(new Date(t - 5 * 864e5)), reviewer: 'team' };
}
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => { errs.push(e.message); console.log('ERR: ' + e.message.slice(0, 140)); });
  await page.setViewport({ width: 430, height: 900 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate((v) => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1');
    const st = JSON.parse(localStorage.getItem('mashwarak.v1') || '{}'); st.verify = v; localStorage.setItem('mashwarak.v1', JSON.stringify(st)); }, seed());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3500);
  page.__errs = errs;
  return page;
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ar-EG'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0520, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(3500);
    check('driver online', await driver.evaluate(() => !!(window.MSW.state().driver || {}).online));

    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2500);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => document.querySelectorAll('.results button[data-lat]')[0].click());
    await sleep(1200);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => { const a = document.querySelectorAll('.results button[data-lat]'); a[Math.min(3, a.length - 1)].click(); });
    await sleep(1500);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    const quote = await rider.evaluate(() => { const s = window.MSW.state(); return s.draft ? window.MSW.quote(s.draft.distanceM, s.draft.durationS, { classKey: s.draft.classKey || 'normal' }).total : 0; });
    check('fare shown before confirming', quote > 0, 'total=' + quote);
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(6000);

    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(8000);
    check('driver accepted on server', await driver.evaluate(() => !!(window.MSW.state().ride || {}).remoteId));
    check('rider sees accepted', (await rider.evaluate(() => (window.MSW.state().ride || {}).status)) === 'accepted');

    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(6000);
    check('rider sees arrived', (await rider.evaluate(() => (window.MSW.state().ride || {}).status)) === 'arrived');

    await driver.evaluate(() => { const b = document.querySelector('#startBtn'); if (b) b.click(); });
    await driver.waitForSelector('#startCode', { timeout: 20000 });
    const code = await rider.evaluate(() => (window.MSW.state().ride || {}).code);
    await driver.evaluate((c) => { const i = document.querySelector('#startCode'); i.value = c; document.querySelector('#codeOk').click(); }, String(code || ''));
    await sleep(8000);
    check('trip started with rider code', (await rider.evaluate(() => (window.MSW.state().ride || {}).status)) === 'started', 'code=' + code);

    /* مصاريف إضافية من السائق */
    await driver.evaluate(() => { const b = document.querySelector('#extrasBtn'); if (b) b.click(); });
    await driver.waitForSelector('#xSave', { timeout: 15000 });
    await driver.evaluate(() => { document.querySelector('#x-toll').value = '15'; document.querySelector('#x-wait').value = '10'; });
    await driver.evaluate(() => document.querySelector('#xSave').click());
    await sleep(7000);
    const riderExtras = await rider.evaluate(() => window.MSW.extrasTotal((window.MSW.state().ride || {}).fare || {}));
    check('rider sees driver extras', riderExtras === 25, 'extras=' + riderExtras);

    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(8000);
    check('rider sees finished', (await rider.evaluate(() => (window.MSW.state().ride || {}).status)) === 'finished');

    await rider.evaluate(() => { const b = document.querySelector('[data-tip="10"]'); if (b) b.click(); });
    await sleep(6000);
    const drvTip = await driver.evaluate(() => (window.MSW.state().ride || {}).tip || 0);
    check('driver sees the tip', drvTip === 10, 'tip=' + drvTip);

    await rider.evaluate(() => { const b = document.querySelector('[data-star="5"]'); if (b) b.click(); });
    await sleep(5000);
    await rider.screenshot({ path: OUT + '/10-rider-finished.png' });
    await driver.screenshot({ path: OUT + '/11-driver-finished.png' });

    await rider.evaluate(() => { const b = document.querySelector('#receiptBtn'); if (b) b.click(); });
    await sleep(5000);
    const receiptUrl = await rider.evaluate(() => location.href);
    check('receipt page opened', /receipt\.html/.test(receiptUrl), receiptUrl.slice(0, 80));
    await rider.screenshot({ path: OUT + '/12-receipt.png' });
    const receiptText = await rider.evaluate(() => document.body.innerText.replace(/\n+/g, ' | ').slice(0, 400));
    check('receipt shows the fare', /جنيه|EGP/.test(receiptText), receiptText.slice(0, 160));

    check('no page errors (rider)', rider.__errs.length === 0, rider.__errs.join('|').slice(0, 150));
    check('no page errors (driver)', driver.__errs.length === 0, driver.__errs.join('|').slice(0, 150));
  } catch (e) { console.log('FATAL: ' + e.message); }
  finally {
    const fails = results.filter((r) => !r.ok).length;
    console.log('\n' + (fails ? 'FAILURES: ' + fails : 'ALL PASS') + ' (' + results.length + ' checks)');
    await browser.close();
  }
})();
