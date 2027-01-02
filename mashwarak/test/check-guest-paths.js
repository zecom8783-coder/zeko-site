'use strict';
/* Guest paths after the accounts change: rider rating, share create, share revoke — with server read-backs. */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const ANON = 'sb_publishable_DGd0ohi0d71uzkWD3ACKvQ_LZSAK6YY';
const URLB = 'https://jngbvbvdeldvrezjdkht.supabase.co';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = [];
function check(n, ok, d) { out.push({ n, ok: !!ok, d: d || '' }); console.log((ok ? 'PASS  ' : 'FAIL  ') + n + (d ? '  — ' + d : '')); }
async function boot(browser, hash, geo) {
  const ctx = await browser.createBrowserContext();
  await ctx.overridePermissions(BASE.replace(/\/$/, ''), ['geolocation']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR ' + e.message.slice(0, 140)));
  await page.setViewport({ width: 430, height: 900 });
  await page.setGeolocation(geo);
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('mashwarak.splash', '1'); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2500);
  return page;
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const rider = await boot(browser, '#/home', { latitude: 30.0444, longitude: 31.2357, accuracy: 20 });
    const driver = await boot(browser, '#/drive', { latitude: 30.0550, longitude: 31.2420, accuracy: 12 });
    const rkey = await rider.evaluate(() => window.MSW.remote.deviceKey());
    await driver.evaluate(() => document.querySelector('#onlineSwitch').click());
    await sleep(2200);
    await rider.evaluate(() => { location.hash = '#/ride'; });
    await sleep(1800);
    await rider.evaluate(() => document.querySelector('[data-pick="pickup"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('.results button[data-lat]').click());
    await sleep(1400);
    await rider.evaluate(() => document.querySelector('[data-pick="dropoff"]').click());
    await rider.waitForSelector('.results button[data-lat]', { timeout: 30000 });
    await rider.evaluate(() => { const a = document.querySelectorAll('.results button[data-lat]'); a[Math.min(3, a.length - 1)].click(); });
    await sleep(1400);
    await rider.waitForFunction(() => { const b = document.querySelector('#reqBtn'); return !!b && !b.disabled; }, { timeout: 30000 });
    await rider.evaluate(() => document.querySelector('#reqBtn').click());
    await sleep(4500);
    const rideId = await rider.evaluate(() => (window.MSW.state().ride || {}).remoteId);

    const share = await rider.evaluate(async (rid) => ({ token: await window.MSW.remote.createShare(rid, 24) }), rideId);
    check('guest rider can create a share link', !!share.token, 'token=' + String(share.token).slice(0, 12) + '...');

    await driver.waitForSelector('#acceptBtn', { timeout: 40000 });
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
    await sleep(4000);

    const readRow = async (a) => rider.evaluate(async (x) => {
      const r = await fetch(x.u + '/rest/v1/rides?id=eq.' + x.id + '&select=status,rating,rider_rating', { headers: { apikey: x.k, Authorization: 'Bearer ' + x.k, 'x-device-key': x.dk } });
      return await r.json();
    }, { u: URLB, id: a.id, k: ANON, dk: a.dk });
    const before = await readRow({ id: rideId, dk: rkey });
    check('ride is finished before rating', before && before[0] && before[0].status === 'finished', JSON.stringify(before));
    check('rating is empty before the tap', before && before[0] && before[0].rating == null, 'rating=' + (before && before[0] && before[0].rating));

    await rider.waitForSelector('[data-star="5"]', { timeout: 25000 });
    await rider.evaluate(() => document.querySelector('[data-star="5"]').click());
    await sleep(3500);
    const after = await readRow({ id: rideId, dk: rkey });
    check('rider rating reached the server', after && after[0] && after[0].rating === 5,
      'before rating=' + (before && before[0] && before[0].rating) + ' after rating=' + (after && after[0] && after[0].rating));

    const rev = await rider.evaluate(async (t) => ({ ok: await window.MSW.remote.revokeShare(t) }), share.token);
    check('guest rider can revoke the share link', rev.ok === true, 'revoke returned ' + rev.ok);
    const track = await rider.evaluate(async (a) => {
      const r = await fetch(a.u + '/rest/v1/rpc/track_ride', { method: 'POST', headers: { apikey: a.k, Authorization: 'Bearer ' + a.k, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: a.t }) });
      return { status: r.status, body: (await r.text()).slice(0, 60) };
    }, { u: URLB, k: ANON, t: share.token });
    check('revoked link returns no ride', track.status === 200 && (track.body.trim() === '' || track.body.trim() === 'null'), track.body);
    console.log('RESULT_JSON ' + JSON.stringify({ rideId, share: share.token, out }));
  } catch (e) { console.log('ERROR ' + (e && e.stack || e)); }
  finally { await browser.close(); }
})();
