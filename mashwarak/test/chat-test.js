'use strict';
/* اختبار المحادثة والانتظار: راكب + سائق على سيرفر واحد */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'http://127.0.0.1:8899/';
const OUT = process.env.OUT || '/workspace/mw/shots';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail) { results.push({ name, ok: !!ok, detail: detail || '' }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail ? '  — ' + detail : '')); }

function verifySeed() {
  const today = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  const exp = new Date(today.getTime() + 200 * 86400000);
  const issued = new Date(today.getTime() - 5 * 86400000);
  return {
    docs: { idFront: true, idBack: true, record: true },
    history: [{ at: Date.now() - 86400000, action: 'submit', by: 'driver', reason: '' }, { at: Date.now() - 80000000, action: 'approve', by: 'team', reason: '' }],
    status: 'approved', submittedAt: Date.now() - 86400000, decidedAt: Date.now() - 80000000,
    idExpiry: iso(exp), recordIssued: iso(issued), reviewer: 'team'
  };
}

async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => { errs.push(e.message); console.log('ERR: ' + e.message.slice(0, 160)); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE: ' + m.text().slice(0, 140)); });
  await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate((v) => {
    localStorage.clear();
    sessionStorage.setItem('mashwarak.splash', '1');
    const st = JSON.parse(localStorage.getItem('mashwarak.v1') || '{}');
    st.verify = v;
    localStorage.setItem('mashwarak.v1', JSON.stringify(st));
  }, verifySeed());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3500);
  page.__errs = errs;
  return page;
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ar-EG'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0520, longitude: 31.2420, accuracy: 12 });

    const ver = await rider.evaluate(() => window.MSW && window.MSW.VERSION);
    check('app version 2.11.0', ver === '2.11.0', 'v' + ver);

    /* السائق ينزل الشغل */
    await driver.evaluate(() => { const b = document.querySelector('#onlineSwitch'); if (b) b.click(); });
    await sleep(3500);
    const online = await driver.evaluate(() => !!(window.MSW.state().driver || {}).online);
    check('driver online', online);

    /* الراكب يطلب */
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
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(6000);

    /* السائق يقبل */
    await driver.waitForSelector('#acceptBtn', { timeout: 30000 });
    await driver.evaluate(() => document.querySelector('#acceptBtn').click());
    await sleep(7000);

    const ridStatus = await rider.evaluate(() => (window.MSW.state().ride || {}).status);
    check('rider sees accepted', ridStatus === 'accepted', 'status=' + ridStatus);

    /* الراكب يفتح المحادثة ويبعت */
    const hasChatBtn = await rider.evaluate(() => !!document.querySelector('#chatBtn'));
    check('rider has chat button', hasChatBtn);
    await rider.evaluate(() => document.querySelector('#chatBtn').click());
    await sleep(1200);
    await rider.screenshot({ path: OUT + '/01-rider-chat-empty.png' });
    await rider.evaluate(() => { const i = document.querySelector('#chatInput'); i.value = 'أنا واقف عند البوابة'; });
    await rider.evaluate(() => document.querySelector('#chatSend').click());
    await sleep(3500);
    const riderBubbles = await rider.evaluate(() => Array.from(document.querySelectorAll('.chatmsg .txt')).map((e) => e.textContent));
    check('rider message shown', riderBubbles.some((t) => t.includes('البوابة')), JSON.stringify(riderBubbles));
    await rider.screenshot({ path: OUT + '/02-rider-chat-sent.png' });
    await rider.evaluate(() => { const b = document.querySelector('#chatClose'); if (b) b.click(); });
    await sleep(800);

    /* السائق يشوف الرسالة */
    await driver.evaluate(() => { const b = document.querySelector('#chatBtn'); if (b) b.click(); });
    await sleep(4000);
    const drvBubbles = await driver.evaluate(() => Array.from(document.querySelectorAll('.chatmsg .txt')).map((e) => e.textContent));
    check('driver received rider message', drvBubbles.some((t) => t.includes('البوابة')), JSON.stringify(drvBubbles));
    await driver.screenshot({ path: OUT + '/03-driver-chat.png' });

    /* السائق يرد من الردود السريعة */
    await driver.evaluate(() => { const q = document.querySelector('[data-quick]'); if (q) q.click(); });
    await sleep(3500);
    const drvAfter = await driver.evaluate(() => Array.from(document.querySelectorAll('.chatmsg .txt')).map((e) => e.textContent));
    check('driver quick reply sent', drvAfter.length >= 2, JSON.stringify(drvAfter));
    await driver.screenshot({ path: OUT + '/04-driver-chat-reply.png' });
    await driver.evaluate(() => { const b = document.querySelector('#chatClose'); if (b) b.click(); });
    await sleep(600);

    /* الراكب يشوف رد السائق + البادج */
    await sleep(3000);
    const riderUnread = await rider.evaluate(() => (window.MSW.state().chat && Object.values(window.MSW.state().chat)[0] || {}).unread || 0);
    check('rider unread badge counted', riderUnread > 0, 'unread=' + riderUnread);
    await rider.screenshot({ path: OUT + '/05-rider-badge.png' });
    await rider.evaluate(() => document.querySelector('#chatBtn').click());
    await sleep(2500);
    const riderAfter = await rider.evaluate(() => Array.from(document.querySelectorAll('.chatmsg .txt')).map((e) => e.textContent));
    check('rider received driver reply', riderAfter.length >= 2, JSON.stringify(riderAfter));
    await rider.screenshot({ path: OUT + '/06-rider-chat-thread.png' });
    await rider.evaluate(() => { const b = document.querySelector('#chatClose'); if (b) b.click(); });

    /* السائق يوصل → عدّاد انتظار عند الراكب */
    await driver.evaluate(() => { const b = document.querySelector('#arrivedBtn'); if (b) b.click(); });
    await sleep(6000);
    const waitTxt = await rider.evaluate(() => { const e = document.querySelector('#acWait'); return e ? e.textContent : ''; });
    check('rider sees waiting clock', /مستني من/.test(waitTxt), waitTxt);
    await rider.screenshot({ path: OUT + '/07-rider-waiting.png' });
    const drvWait = await driver.evaluate(() => (document.querySelector('#sheet') || {}).innerText || '');
    check('driver sees waiting card', /مستني الراكب من/.test(drvWait), drvWait.slice(0, 80));
    await driver.screenshot({ path: OUT + '/08-driver-waiting.png' });

    check('no page errors (rider)', rider.__errs.length === 0, rider.__errs.join(' | ').slice(0, 200));
    check('no page errors (driver)', driver.__errs.length === 0, driver.__errs.join(' | ').slice(0, 200));

    const rideId = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);
    console.log('RIDE_ID=' + rideId);
  } catch (e) {
    console.log('FATAL: ' + e.message);
  } finally {
    const fails = results.filter((r) => !r.ok).length;
    console.log('\n' + (fails ? 'FAILURES: ' + fails : 'ALL PASS') + ' (' + results.length + ' checks)');
    await browser.close();
  }
})();
