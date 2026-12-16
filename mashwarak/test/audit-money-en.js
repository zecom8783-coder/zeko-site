'use strict';
/* شاشات الفلوس بعد مشوار فيه مصاريف إضافية وبقشيش — مطابقة لصف السيرفر */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const SB = 'https://jngbvbvdeldvrezjdkht.supabase.co';
const ANON = 'sb_publishable_DGd0ohi0d71uzkWD3ACKvQ_LZSAK6YY';
const OUT = process.env.OUT || '/downloads/shots93';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 120)));
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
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
    const id = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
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
    await driver.evaluate(() => { const b = document.querySelector('#extrasBtn'); if (b) b.click(); });
    await sleep(1000);
    await driver.evaluate(() => { const i = document.querySelector('#x-toll'); if (i) { i.value = '10'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await driver.evaluate(() => { const i = document.querySelector('#x-wait'); if (i) { i.value = '5'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await driver.evaluate(() => { const b = document.querySelector('#xSave'); if (b) b.click(); });
    await sleep(3500);
    await driver.evaluate(() => { const b = document.querySelector('#finishBtn'); if (b) b.click(); });
    await sleep(4000);
    await rider.waitForSelector('[data-tip]', { timeout: 20000 });
    await rider.evaluate(() => { const a = Array.from(document.querySelectorAll('[data-tip]')); const b = a.find((x) => x.getAttribute('data-tip') === '10'); if (b) b.click(); });
    await sleep(3000);
    const server = await rider.evaluate(async (a) => {
      const key = localStorage.getItem('mashwarak.device');
      const r = await fetch(a.url + '/rest/v1/rides?id=eq.' + a.id + '&select=fare,status,pay_method', { headers: { apikey: a.key, Authorization: 'Bearer ' + a.key, 'x-device-key': key } });
      const j = await r.json();
      return Array.isArray(j) && j[0] ? j[0] : null;
    }, { url: SB, id, key: ANON });
    /* أرباح السائق */
    const drvTxt = await driver.evaluate(() => (document.getElementById('sheet') || {}).innerText ? document.getElementById('sheet').innerText.replace(/\n+/g, ' | ') : '');
    await driver.screenshot({ path: OUT + '/01-driver-earnings.png' });
    /* محفظة الراكب */
    await rider.evaluate(() => { const b = document.querySelector('#doneBtn'); if (b) b.click(); });
    await sleep(2500);
    await rider.evaluate(() => { location.hash = '#/wallet'; });
    await sleep(3000);
    const walTxt = await rider.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | '));
    await rider.screenshot({ path: OUT + '/02-rider-wallet.png' });
    /* الفاتورة */
    const localId = await rider.evaluate(() => ((window.MSW.state().history || [])[0] || {}).id || null);
    console.log('LOCAL_ID: ' + localId);
    await rider.evaluate((rid) => { location.hash = '#/invoice?id=' + encodeURIComponent(rid); }, localId || id);
    await sleep(3000);
    const invTxt = await rider.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | '));
    await rider.screenshot({ path: OUT + '/03-invoice.png' });
    console.log('LANG: ' + (await rider.evaluate(() => document.documentElement.getAttribute('lang'))));
    console.log('SERVER: ' + JSON.stringify(server));
    console.log('DRIVER: ' + JSON.stringify(drvTxt.slice(0, 420)));
    console.log('WALLET: ' + JSON.stringify(walTxt.slice(0, 320)));
    console.log('INVOICE: ' + JSON.stringify(invTxt.slice(0, 420)));
  } catch (e) {
    console.log('audit-money failed: ' + e.message.slice(0, 200));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
