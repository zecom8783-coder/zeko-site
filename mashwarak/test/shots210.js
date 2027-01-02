const p = require('/tmp/mw/node_modules/puppeteer-core');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8899/';
const OUT = '/tmp/shots/210';
const wait = ms => new Promise(r => setTimeout(r, ms));
function baseState(extra) {
  return Object.assign({
    v: '2.10.0',
    fares: { base: 15, perKm: 7, perMin: 1.25, min: 25, surge: 1, multNormal: 1, multAc: 1.3, multVan: 1.75 },
    wallet: { balance: 200, txs: [] }, rider: { name: 'راكب مشوارك', payMethod: 'cash' },
    driver: { online: false, name: 'سائق مشوارك', car: 'فيات تيبو — أزرق', plate: 'ن ص ر 1188', phone: '0100 000 0000',
      pos: { lat: 30.05, lng: 31.24 }, today: { date: '2026-12-14', total: 0, trips: 0 },
      stats: { offers: 0, accepted: 0, rejected: 0, canceled: 0, seen: {} }, classes: { normal: true, ac: true, van: true }, breakUntil: 0 },
    draft: null, ride: null, openRides: [], history: [], reports: [], ui: { text: 'md', hc: false }, emergency: { name: '', phone: '' }
  }, extra || {});
}
function rideFx(id, total, off) {
  const d = new Date(); d.setDate(d.getDate() - (off || 0));
  return { id, invoice: 'M-2612' + (10 + off) + '-' + (100 + total % 800), status: 'finished', createdAt: d.getTime(), finishedAt: d.getTime(),
    distanceM: 8800, durationS: 1200, pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 },
    dropoff: { label: 'كورنيش النيل — المعادي', lat: 29.97, lng: 31.23 },
    fare: { base: 15, kmCost: 61, minCost: 14, total, classLabel: 'عادي', classKey: 'normal', extras: [], discount: 0, surge: 1, classMult: 1, subtotal: total },
    driver: { name: 'سائق مشوارك', plate: 'ن ص ر 1188' }, paid: 'cash', rating: 5 };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await p.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await pg.evaluateOnNewDocument(() => { try { sessionStorage.setItem('mashwarak.splash', '1'); } catch (e) {} });
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/sw\.js|supabase\.co|tile\.openstreetmap|project-osrm|nominatim|unpkg|jsdelivr/i.test(u)) return r.abort();
    r.continue(); });
  async function seed(o) {
    await pg.goto(BASE + 'index.html#/home', { waitUntil: 'domcontentloaded' });
    await pg.evaluate(x => { localStorage.clear(); localStorage.setItem('mashwarak.v1', JSON.stringify(x)); }, o);
    await pg.reload({ waitUntil: 'domcontentloaded' }); await wait(300);
  }
  async function go(r) { await pg.evaluate(x => { location.hash = '#/' + x; if (window.MSW) MSW.render(true); }, r); await wait(350); }
  async function shot(name) { await pg.screenshot({ path: OUT + '/' + name + '.png' }); console.log('shot', name); }

  // 1) verification: docs + dates + status
  await seed(baseState());
  await go('verify');
  for (let i = 0; i < 3; i++) { await pg.evaluate(() => { const x = document.querySelector('[data-docsample]'); x && x.click(); }); await wait(140); }
  await pg.evaluate(() => { const a = MSW.verify.addDays(400), c = MSW.verify.addDays(0);
    const i1 = document.getElementById('vIdExpiry'), i2 = document.getElementById('vRecordIssued');
    i1.value = a; i1.dispatchEvent(new Event('change', { bubbles: true }));
    i2.value = c; i2.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(300);
  await shot('01-verify-docs');
  await pg.evaluate(() => document.getElementById('vSubmit').click()); await wait(300);
  await shot('02-verify-pending');
  await go('review'); await shot('03-review-queue');
  await pg.evaluate(() => document.getElementById('rvApprove').click()); await wait(300);
  await go('verify'); await shot('04-verify-approved');
  await go('checklist'); await shot('05-checklist');

  // 2) ride: availability + fare honesty
  const draft = { pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 }, dropoff: { label: 'مدينة نصر', lat: 30.052, lng: 31.342 },
    distanceM: 9200, durationS: 1320, classKey: 'normal', source: 'estimate', geo: null, stops: [] };
  await seed(baseState({ draft }));
  await pg.evaluate(() => { MSW.remote = Object.assign({}, MSW.remote, { enabled: () => true, probe: () => Promise.resolve(true), onlineCount: () => Promise.resolve(0) }); });
  await go('ride'); await wait(500);
  await shot('06-ride-availability');

  // 3) invoice: code + image
  await seed(baseState({ history: [rideFx('r1', 90, 0)] }));
  await go('invoice?id=r1'); await wait(450);
  await shot('07-invoice-code');
  const dataUrl = await pg.evaluate(() => MSW.more.invoiceImage(MSW.state().history[0]).dataUrl);
  fs.writeFileSync(OUT + '/08-invoice-image.png', Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log('shot 08-invoice-image');

  // 4) company panel, check, data, summary
  await seed(baseState());
  await go('fleet'); await shot('09-fleet');
  await go('check'); await shot('10-check');
  await go('data'); await shot('11-data');
  await go('summary'); await shot('12-summary');

  // 5) home booked card + stopped alert
  const bk = baseState({ draft });
  bk.ride = { id: 'sch1', status: 'searching', createdAt: Date.now(), scheduledAt: Date.now() + 3600e3,
    pickup: draft.pickup, dropoff: draft.dropoff, fare: { total: 90, classLabel: 'عادي' }, distanceM: 9200, durationS: 1320, code: 'S-1234' };
  await seed(bk); await wait(400); await shot('13-home-booked');
  const act = baseState();
  act.ride = { id: 'r2', status: 'started', createdAt: Date.now(), acceptedAt: Date.now(), startedAt: Date.now(),
    pickup: draft.pickup, dropoff: draft.dropoff, fare: { total: 90, classLabel: 'عادي', base: 15, kmCost: 61, minCost: 14, extras: [] },
    distanceM: 9200, durationS: 1320, code: '1234', source: 'osrm',
    driver: { name: 'سائق مشوارك', plate: 'ن ص ر 1188', phone: '0100 000 0000' }, driverPos: { lat: 30.05, lng: 31.24 } };
  await seed(act);
  await pg.evaluate(() => { MSW.more.seedPos(MSW.state().ride, Date.now() - 4 * 60000); });
  await go('ride'); await wait(500); await shot('14-stopped-alert');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
