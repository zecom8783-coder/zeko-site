'use strict';
/* الوضع الإنجليزي: شاشة المحادثة مايبقاش فيها نص عربي */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'http://127.0.0.1:8899/';
const OUT = process.env.OUT || '/workspace/mw/shots';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function seed() { const iso = (d) => d.toISOString().slice(0, 10); const t = Date.now();
  return { docs: { idFront: true, idBack: true, record: true }, history: [{ at: t - 9e7, action: 'approve', by: 'team', reason: '' }],
    status: 'approved', submittedAt: t - 1e8, decidedAt: t - 9e7, idExpiry: iso(new Date(t + 200 * 864e5)), recordIssued: iso(new Date(t - 5 * 864e5)), reviewer: 'team' }; }
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 140)));
  await page.setViewport({ width: 430, height: 900 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate((v) => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1');
    localStorage.setItem('mashwarak.lang.v1', 'en');
    const st = JSON.parse(localStorage.getItem('mashwarak.v1') || '{}'); st.verify = v; localStorage.setItem('mashwarak.v1', JSON.stringify(st)); }, seed());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3500);
  return page;
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0520, longitude: 31.2420, accuracy: 12 });
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(3000);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(2200);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => document.querySelectorAll('.results button[data-lat]')[0].click());
    await sleep(1000);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => { const a = document.querySelectorAll('.results button[data-lat]'); a[Math.min(3, a.length - 1)].click(); });
    await sleep(1500);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(6000);
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(7000);
    await rider.evaluate(() => { const b = document.querySelector('#chatBtn'); if (b) b.click(); });
    await sleep(2500);
    const ar = await rider.evaluate(() => {
      const m = document.querySelector('.chatmodal');
      if (!m) return 'NO-MODAL';
      const txt = m.innerText;
      const found = (txt.match(/[\u0600-\u06FF]+/g) || []);
      return found.join(' ');
    });
    console.log('ARABIC IN EN CHAT: ' + (ar || 'none'));
    await rider.screenshot({ path: OUT + '/13-chat-en.png' });
    const head = await rider.evaluate(() => { const h = document.querySelector('.chathead'); return h ? h.innerText.replace(/\n+/g, ' | ') : ''; });
    console.log('HEAD: ' + head);
  } catch (e) { console.log('FATAL: ' + e.message); }
  finally { await browser.close(); }
})();
