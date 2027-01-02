/* فحوصات الدفعة 2.10.0 — متصفح حقيقي، من غير أي نداء شبكة للإنتاج
   كل النداءات لـ supabase بتتقفل، فالتطبيق بيشتغل على بيانات الجهاز بس. */
const puppeteer = require('puppeteer-core');
const BASE = 'http://127.0.0.1:8899/';
const OUT = '/tmp/shots';
const fs = require('fs');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS ' + name + (extra ? ' :: ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); process.exitCode = 1; }
}
const wait = ms => new Promise(r => setTimeout(r, ms));

function baseState(extra) {
  return Object.assign({
    v: '2.10.0',
    fares: { base: 15, perKm: 7, perMin: 1.25, min: 25, surge: 1, multNormal: 1, multAc: 1.3, multVan: 1.75 },
    wallet: { balance: 200, txs: [] },
    rider: { name: 'راكب مشوارك', payMethod: 'cash' },
    driver: {
      online: false, name: 'سائق مشوارك', car: 'فيات تيبو — أزرق', plate: 'ن ص ر 1188', phone: '0100 000 0000',
      pos: { lat: 30.05, lng: 31.24 }, today: { date: '2026-12-14', total: 0, trips: 0 },
      stats: { offers: 0, accepted: 0, rejected: 0, canceled: 0, seen: {} },
      classes: { normal: true, ac: true, van: true }, breakUntil: 0
    },
    draft: null, ride: null, openRides: [], history: [], reports: [], ui: { text: 'md', hc: false },
    emergency: { name: '', phone: '' }
  }, extra || {});
}
function rideFixture(id, total, dayOffset, extra) {
  const d = new Date(); d.setDate(d.getDate() - (dayOffset || 0));
  return Object.assign({
    id: id, invoice: 'M-2612' + String(10 + dayOffset) + '-' + (100 + total % 800),
    status: 'finished', createdAt: d.getTime(), finishedAt: d.getTime(),
    distanceM: 8800, durationS: 1200,
    pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 },
    dropoff: { label: 'كورنيش النيل — المعادي', lat: 29.97, lng: 31.23 },
    fare: { base: 15, kmCost: 61, minCost: 14, total: total, classLabel: 'عادي', classKey: 'normal', km: 8.8, mins: 20, subtotal: total, discount: 0, surge: 1, classMult: 1, extras: [] },
    driver: { name: 'سائق مشوارك', plate: 'ن ص ر 1188' }, paid: 'cash', rating: 5
  }, extra || {});
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  let blocked = 0;
  const errors = [];
  let page = null;
  async function freshPage(seedObj) {
    if (page) { try { await page.close(); } catch (e) {} }
    page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.evaluateOnNewDocument(o => {
      try {
        sessionStorage.setItem('mashwarak.splash', '1');
        if (o) { localStorage.clear(); localStorage.setItem('mashwarak.v1', JSON.stringify(o)); localStorage.setItem('mashwarak.lang.v1', 'ar'); }
      } catch (e) {}
    }, seedObj || null);
    await page.setRequestInterception(true);
    page.on('request', r => {
      const u = r.url();
      if (/sw\.js/i.test(u) || /supabase\.co/i.test(u) || /tile\.openstreetmap|router\.project-osrm|nominatim|unpkg|jsdelivr/i.test(u)) { blocked++; return r.abort(); }
      r.continue();
    });
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::ERR/i.test(m.text())) errors.push('console: ' + m.text()); });
  }
  /* كل seed بيبدأ بصفحة جديدة، فمفيش مؤقت من الحالة القديمة بيكتب فوق البيانات */
  async function seed(obj) {
    await freshPage(obj);
    await page.goto(BASE + 'index.html#/home', { waitUntil: 'domcontentloaded' });
    await wait(320);
  }
  async function go(route) {
    await page.evaluate(r => {
      if (location.hash !== '#/' + r) location.hash = '#/' + r;
      if (window.MSW && MSW.render) MSW.render(true);
    }, route);
    await wait(280);
  }
  const text = () => page.evaluate(() => document.getElementById('app').innerText);

  /* ================= أ. التوثيق: الحالة والبواية ================= */
  await seed(baseState());
  await go('verify');
  let t = await text();
  ok('1 شاشة التوثيق بتفتح وبتقول إنها نموذج', /توثيق السائق/.test(t) && /نموذج/.test(t));
  ok('2 زر رفع صورة حقيقية متوقف', await page.evaluate(() => {
    const b = document.getElementById('realUpload');
    return !!b && b.disabled === true;
  }));
  ok('3 المستندات الإلزامية تلاتة (وجه وضهر البطاقة + الفيش)', await page.evaluate(() => {
    return document.querySelectorAll('[data-docsample]').length === 3;
  }));
  ok('4 البوابة بتقفل الشغل قبل التوثيق', await page.evaluate(() => {
    const g = MSW.verify.gateOnline();
    return g.ok === false && /توثّق/.test(g.why);
  }));
  /* نرفع مستندات نموذج */
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => { const b = document.querySelector('[data-docsample]'); b && b.click(); });
    await wait(120);
  }
  ok('5 المستندات النموذج بتتسجل على الجهاز', await page.evaluate(() => Object.keys(MSW.verify.state().docs).length === 3));
  /* لازم تواريخ قبل الإرسال */
  ok('6 الإرسال مقفول قبل تواريخ الصلاحية', await page.evaluate(() => {
    const b = document.getElementById('vSubmit'); return !!b && b.disabled === true;
  }));
  await page.evaluate(() => {
    const a = MSW.verify.addDays(365), b = MSW.verify.addDays(0);
    const i1 = document.getElementById('vIdExpiry'), i2 = document.getElementById('vRecordIssued');
    i1.value = a; i1.dispatchEvent(new Event('change', { bubbles: true }));
    i2.value = b; i2.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await wait(200);
  ok('7 بعد التواريخ زرار الإرسال بيفتح', await page.evaluate(() => {
    const b = document.getElementById('vSubmit'); return !!b && b.disabled === false;
  }));
  await page.evaluate(() => document.getElementById('vSubmit').click());
  await wait(220);
  ok('8 الإرسال بيحوّل الحالة لقيد المراجعة', await page.evaluate(() => MSW.verify.status().key === 'pending'));
  ok('9 البوابة لسه مقفولة وهو قيد المراجعة', await page.evaluate(() => {
    const g = MSW.verify.gateOnline(); return g.ok === false && /قيد المراجعة/.test(g.why);
  }));

  /* ================= ب. لوحة المراجع ================= */
  await go('review');
  t = await text();
  ok('10 لوحة المراجع بتبيّن عدّاد بانتظار المراجعة', /بانتظار المراجعة/.test(t) && /1/.test(t));
  await page.evaluate(() => document.getElementById('rvApprove').click());
  await wait(260);
  t = await text();
  ok('11 سجل القرارات بيعرض فريق التوثيق مش اسم شخص', /فريق التوثيق/.test(t) && !/مراجع: /.test(t), (t.match(/فريق التوثيق/g) || []).length + ' مرة');
  ok('12 الموافقة بتخلي الحالة موثّق', await page.evaluate(() => MSW.verify.status().key === 'approved'));
  ok('13 البوابة بتفتح بعد الموافقة', await page.evaluate(() => MSW.verify.gateOnline().ok === true));
  ok('14 الموافقة بتتسجل في سجل القرارات', await page.evaluate(() => MSW.verify.state().history.some(h => h.action === 'approve')));

  /* ================= ج. الصلاحية والانتهاء ================= */
  await page.evaluate(() => {
    const v = MSW.verify.state();
    v.idExpiry = MSW.verify.addDays(-1);
    MSW.save(true);
  });
  await wait(160);
  ok('15 بطاقة منتهية = التوثيق منتهي', await page.evaluate(() => MSW.verify.status().key === 'expired'));
  await page.evaluate(() => { const s = MSW.state(); s.driver.online = true; MSW.save(true); });
  const swept = await page.evaluate(() => { const r = MSW.verify.sweep(); return { r: r, online: MSW.state().driver.online }; });
  ok('16 الانتهاء بيوقف السائق عن الشغل تلقائيًا', swept.r === true && swept.online === false);
  await page.evaluate(() => {
    const v = MSW.verify.state();
    v.idExpiry = MSW.verify.addDays(20);
    v.recordIssued = MSW.verify.addDays(0);
    MSW.save(true);
  });
  await wait(120);
  ok('17 قرب الانتهاء = تحذير قبل 30 يوم', await page.evaluate(() => {
    const s = MSW.verify.status(); return s.key === 'expiring' && /20/.test((s.warn || []).join(' '));
  }));
  ok('18 صلاحية الفيش 90 يوم في النموذج', await page.evaluate(() => MSW.verify.RECORD_VALID_DAYS === 90));

  /* ================= د. الرفض والسبب ================= */
  await page.evaluate(() => {
    const v = MSW.verify.state();
    v.status = 'pending'; v.submittedAt = Date.now(); v.reason = '';
    MSW.save(true);
  });
  await go('review');
  const rvDbg = await page.evaluate(() => ({ has: !!document.getElementById('rvReject'), hash: location.hash, st: MSW.verify.status().key, body: document.getElementById('app').innerText.slice(0, 160) }));
  if (!rvDbg.has) console.log('DBG', JSON.stringify(rvDbg));
  await page.evaluate(() => { const b = document.getElementById('rvReject'); if (b) b.click(); });
  await wait(200);
  ok('19 الرفض بيحفظ السبب', await page.evaluate(() => {
    const s = MSW.verify.status(); return s.key === 'rejected' && !!s.reason;
  }));
  await go('verify');
  t = await text();
  ok('20 السائق بيشوف سبب الرفض', /سبب الرفض/.test(t));

  /* ================= هـ. البوابة على شاشة السائق ================= */
  await page.evaluate(() => {
    const v = MSW.verify.state();
    v.status = 'none'; v.submittedAt = 0; v.docs = {}; MSW.save(true);
  });
  await go('drive');
  await wait(300);
  const beforeOnline = await page.evaluate(() => MSW.state().driver.online);
  await page.evaluate(() => { const b = document.getElementById('onlineSwitch'); b && b.click(); });
  await wait(300);
  const afterGate = await page.evaluate(() => ({ online: MSW.state().driver.online, hash: location.hash }));
  ok('21 مفتاح الاتاحة مش بيشغّل غير الموثّق', beforeOnline === false && afterGate.online === false, JSON.stringify(afterGate));
  ok('22 البوابة بتوديه على شاشة التوثيق', /verify/.test(afterGate.hash), afterGate.hash);

  /* البوابة كمان بتمنع قبول طلب لو التوثيق مش مقبول */
  const accState = baseState();
  accState.driver.online = true;
  accState.ride = { id: 'req1', status: 'searching', createdAt: Date.now(), code: '7788', remoteId: null,
    pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 }, dropoff: { label: 'مدينة نصر', lat: 30.052, lng: 31.342 },
    fare: { total: 90, classLabel: 'عادي' }, distanceM: 9200, durationS: 1320 };
  await seed(accState);
  await go('drive');
  await wait(450);
  const hasAccept = await page.evaluate(() => !!document.getElementById('acceptBtn'));
  await page.evaluate(() => { const b = document.getElementById('acceptBtn'); if (b) b.click(); });
  await wait(300);
  const accAfter = await page.evaluate(() => ({ st: (MSW.state().ride || {}).status, hash: location.hash }));
  ok('22أ زرار القبول موجود لسائق متاح', hasAccept === true);
  ok('22ب القبول ممنوع قبل التوثيق والطلب بيفضل زي ما هو', accAfter.st === 'searching' && /verify/.test(accAfter.hash), JSON.stringify(accAfter));

  /* ================= و. تشيك ليست قبل الشغل ================= */
  await go('checklist');
  t = await text();
  ok('23 التشيك ليست فيها تلات بنود', /التوثيق مقبول/.test(t) && /بيانات العربية/.test(t) && /فئة واحدة/.test(t));
  ok('24 زرار انزل الشغل مقفول من غير توثيق', await page.evaluate(() => {
    const b = document.getElementById('goOnline'); return !!b && b.disabled === true;
  }));

  /* ================= ز. صدق الأجرة ================= */
  const draftBase = {
    pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 },
    dropoff: { label: 'مدينة نصر', lat: 30.052, lng: 31.342 },
    distanceM: 9200, durationS: 1320, classKey: 'normal', source: 'estimate', geo: null, stops: []
  };
  await seed(baseState({ draft: draftBase }));
  await go('ride');
  await wait(400);
  t = await text();
  ok('25 مسار تقديري = مدى سعر مش رقم واحد', /تقدير من/.test(t) && /لـ/.test(t));
  const range = await page.evaluate(() => {
    const n = document.querySelector('[data-fare-note="range"]');
    return n ? n.innerText : '';
  });
  ok('26 المدى فيه رقمين مختلفين', /(\d+)[^\d]+(\d+)/.test(range), range.slice(0, 80));
  ok('27 المسار التقديري بيقول الرقم بيتأكد قبل التأكيد', /قبل ما تأكد الطلب/.test(range));
  await page.evaluate(() => { const s = MSW.state(); if (!s.draft) s.draft = {}; s.draft.source = 'osrm'; MSW.save(true); });
  await go('home'); await go('ride');
  await wait(350);
  const fixed = await page.evaluate(() => {
    const n = document.querySelector('[data-fare-note="fixed"]'); return n ? n.innerText : '';
  });
  ok('28 المسار الحقيقي = أجرة ثابتة', /ثابتة للطريق/.test(fixed), fixed.slice(0, 60));
  ok('29 الأجرة الثابتة بتقول المصاريف الإضافية بتظهر قبل الدفع', /قبل الدفع/.test(fixed));

  /* ================= ح. توفّر السائقين ================= */
  await page.evaluate(() => {
    MSW.remote = Object.assign({}, MSW.remote, {
      enabled: () => true, probe: () => Promise.resolve(true), onlineCount: () => Promise.resolve(0)
    });
    MSW.render();
  });
  await wait(500);
  let avail = await page.evaluate(() => {
    const c = document.getElementById('availCard');
    return c ? { key: c.getAttribute('data-avail'), txt: c.innerText, later: !!document.getElementById('availLater') } : null;
  });
  ok('30 صفر سائق = عرض حجز بعد 30 دقيقة', !!avail && avail.key === 'none' && avail.later, JSON.stringify(avail && avail.txt));
  await page.evaluate(() => {
    MSW.remote.onlineCount = () => Promise.resolve(3);
    MSW.render();
  });
  await wait(450);
  avail = await page.evaluate(() => {
    const c = document.getElementById('availCard'); return c ? { key: c.getAttribute('data-avail'), txt: c.innerText } : null;
  });
  ok('31 فيه سائقين = عددهم بيظهر', !!avail && avail.key === 'some' && /3/.test(avail.txt), avail && avail.txt);
  await page.evaluate(() => {
    MSW.remote.probe = () => Promise.resolve(false);
    MSW.render();
  });
  await wait(450);
  avail = await page.evaluate(() => {
    const c = document.getElementById('availCard'); return c ? { key: c.getAttribute('data-avail'), txt: c.innerText } : null;
  });
  ok('32 السيرفر مش بيرد = مش قادرين نتأكد', !!avail && avail.key === 'unknown' && /مش قادرين/.test(avail.txt), avail && avail.txt);

  /* ================= ط. كارت المشوار المحجوز ================= */
  const booked = baseState({ draft: draftBase });
  booked.ride = {
    id: 'sch-1', status: 'searching', createdAt: Date.now(), scheduledAt: Date.now() + 3600e3,
    pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 }, dropoff: { label: 'مدينة نصر', lat: 30.052, lng: 31.342 },
    fare: { total: 90, classLabel: 'عادي' }, distanceM: 9200, durationS: 1320, code: 'S-1234'
  };
  await seed(booked);
  await wait(400);
  t = await text();
  ok('33 الرئيسية بتعرض المشوار المحجوز بوقته', /مشوار محجوز/.test(t) && await page.evaluate(() => !!document.getElementById('bookedCard')));

  /* ================= ي. نص الإلغاء ================= */
  const rideActive = baseState({ draft: draftBase });
  rideActive.ride = {
    id: 'r-1', status: 'accepted', createdAt: Date.now(), acceptedAt: Date.now(),
    pickup: { label: 'ميدان التحرير', lat: 30.04, lng: 31.23 }, dropoff: { label: 'مدينة نصر', lat: 30.052, lng: 31.342 },
    fare: { total: 90, classLabel: 'عادي', base: 15, kmCost: 61, minCost: 14 }, distanceM: 9200, durationS: 1320,
    code: '1234', source: 'osrm', driver: { name: 'سائق مشوارك', plate: 'ن ص ر 1188', phone: '0100 000 0000' },
    driverPos: { lat: 30.05, lng: 31.24 }
  };
  await seed(rideActive);
  await go('ride');
  await wait(400);
  await page.evaluate(() => { const b = document.getElementById('cancelBtn'); b && b.click(); });
  await wait(250);
  t = await text();
  ok('34 نص الإلغاء بيقول مفيش رسوم في النسخة التجريبية', /مفيش رسوم إلغاء في النسخة التجريبية/.test(t));

  /* شارة التوثيق اللي الراكب بيشوفها */
  const badgeState = baseState();
  badgeState.verify = { docs: { idFront: { at: Date.now(), sample: true }, idBack: { at: Date.now(), sample: true }, record: { at: Date.now(), sample: true } },
    status: 'approved', submittedAt: Date.now(), idExpiry: '2027-12-01', recordIssued: '2026-12-01', history: [] };
  badgeState.ride = JSON.parse(JSON.stringify(rideActive.ride));
  await seed(badgeState);
  await go('ride');
  await wait(400);
  t = await text();
  ok('35أ الراكب بيشوف شارة موثّق من غير أي مستند', /موثّق ✓/.test(t) && !/رقم قومي|بطاقة الرقم/.test(t));

  /* ================= ك. تنبيه السائق الواقف ================= */
  await page.evaluate(() => {
    const r = MSW.state().ride;
    MSW.more.seedPos(r, Date.now() - 4 * 60000);
    MSW.render();
  });
  await wait(350);
  const stopTxt = await page.evaluate(() => {
    const c = document.getElementById('stopAlert'); return c ? c.innerText : '';
  });
  ok('35 واقف 3 دقايق = تنبيه مع اتصال وطوارئ', /واقف من/.test(stopTxt) && /الطوارئ/.test(stopTxt), stopTxt.slice(0, 70));

  /* ================= ل. الفاتورة كصورة + كود التحقق ================= */
  const inv = baseState({ history: [rideFixture('r-inv', 90, 0)] });
  await seed(inv);
  await go('invoice?id=r-inv');
  await wait(400);
  const invInfo = await page.evaluate(() => {
    const ride = MSW.state().history[0];
    const img = MSW.more.invoiceImage(ride);
    return {
      codeRow: !!document.getElementById('invCode'),
      btn: !!document.getElementById('invImg'),
      code: img.code,
      total: img.total,
      dataUrl: img.dataUrl.slice(0, 22),
      len: img.dataUrl.length,
      expect: MSW.more.vcode(ride.invoice, img.total)
    };
  });
  ok('36 الفاتورة فيها كود تحقق ظاهر', invInfo.codeRow === true);
  ok('37 زرار حفظ الفاتورة كصورة موجود', invInfo.btn === true);
  ok('38 الصورة بتتولد PNG حقيقي', /^data:image\/png/.test(invInfo.dataUrl) && invInfo.len > 20000, 'len=' + invInfo.len);
  ok('39 الكود بيتحسب من رقم الفاتورة والإجمالي', invInfo.code === invInfo.expect, invInfo.code);
  ok('40 الإجمالي في الصورة = إجمالي الفاتورة', invInfo.total === 90);

  /* ================= م. تصدير CSV ================= */
  const many = baseState({ history: [rideFixture('h1', 90, 0), rideFixture('h2', 120, 1), rideFixture('h3', 60, 2)] });
  await seed(many);
  const csv = await page.evaluate(() => MSW.more.tripCsv());
  const lines = csv.trim().split(/\r\n/);
  ok('41 CSV فيه صف لكل مشوار + رأس', lines.length === 4, 'lines=' + lines.length);
  ok('42 CSV فيه كود تحقق لكل مشوار', lines[1].split(',').length >= 14 && /MK-/.test(lines[1]));
  await go('history');
  await wait(300);
  ok('43 زرار التصدير ظاهر في رحلاتي', await page.evaluate(() => !!document.getElementById('csvBtn')));

  /* ================= ن. ملخص الشهر ================= */
  const sum = await page.evaluate(() => MSW.more.monthSummary());
  ok('44 ملخص الشهر بيجمع المشاوير', sum.trips === 3, 'trips=' + sum.trips);
  ok('45 الإجمالي = 270', sum.gross === 270, 'gross=' + sum.gross);
  ok('46 العمولة 15% = 41 والصافي 229', sum.commission === 41 && sum.net === 229, sum.commission + '/' + sum.net);
  ok('47 التقييم وأيام الشغل وأحسن يوم موجودين', sum.rating === 5 && sum.workingDays === 3 && !!sum.bestDay, JSON.stringify({ r: sum.rating, d: sum.workingDays }));
  await go('summary');
  await wait(300);
  t = await text();
  ok('48 شاشة الملخص بتعرض الصافي', /الصافي/.test(t) && /229/.test(t));

  /* ================= س. لوحة الشركة ================= */
  await seed(baseState());
  await go('fleet');
  await wait(300);
  t = await text();
  ok('49 لوحة الشركة فيها 3 عربيات', (t.match(/ن ص ر 1188|ط ص ع 4402|أ ب ج 7731/g) || []).length >= 3);
  ok('50 حالة التوثيق بتظهر لكل عربية', /موثّق/.test(t) && /قيد المراجعة/.test(t) && /من غير توثيق/.test(t));
  const fleetInfo = await page.evaluate(() => {
    const b = MSW.fleet.bill(MSW.fleet.state());
    return { total: b.total, rows: b.rows.length, csv: MSW.fleet.carsCsv(MSW.fleet.state()) };
  });
  ok('51 الفاتورة المجمعة = 500 تجربة + 1000 شغّال + 0 موقوف', fleetInfo.total === 1500, 'total=' + fleetInfo.total);
  ok('52 CSV العربيات فيه 3 صفوف + رأس', fleetInfo.csv.trim().split(/\r\n/).length === 4);
  ok('53 اللوحة مش بتعرض أرقام قومية ولا صور', !/[0-9]{14}/.test(t));

  /* ================= ع. تحقق من الفاتورة ================= */
  const checkSeed = baseState({ history: [rideFixture('r-chk', 90, 0)] });
  await seed(checkSeed);
  await go('check');
  await wait(300);
  await page.evaluate(() => {
    document.getElementById('ckInv').value = 'M-999999-999';
    document.getElementById('ckGo').click();
  });
  await wait(200);
  t = await text();
  ok('54 فاتورة مش موجودة = بيقول مش موجودة بصراحة', /مش موجودة على الجهاز/.test(t));
  const good = await page.evaluate(() => {
    const r = MSW.state().history[0];
    const tot = MSW.fareFinal(r.fare);
    const code = MSW.more.vcode(r.invoice, tot);
    document.getElementById('ckInv').value = r.invoice;
    document.getElementById('ckAmt').value = String(tot);
    document.getElementById('ckCode').value = code;
    document.getElementById('ckGo').click();
    return { inv: r.invoice, tot: tot, code: code };
  });
  await wait(200);
  t = await text();
  ok('55 فاتورة موجودة وكود صح = مطابقة', /موجودة ومطابقة/.test(t), good.inv);
  await page.evaluate(() => {
    document.getElementById('ckCode').value = 'MK-XXX-XXX';
    document.getElementById('ckGo').click();
  });
  await wait(200);
  t = await text();
  ok('56 كود غلط = مش مطابقة', /مش مطابقة/.test(t));

  /* ================= ف. بيانات الجهاز والمسح ================= */
  await go('data');
  await wait(300);
  t = await text();
  ok('57 شاشة البيانات بتقول إيه المتخزّن وإيه اللي بيتبعت', /متخزّن على الجهاز/.test(t) && /بيتبعت للسيرفر/.test(t));
  ok('58 شاشة البيانات بتذكر إن سياسات السيرفر مفتوحة', /سياسات القراءة/.test(t));
  await page.evaluate(() => document.getElementById('wipe1').click());
  await wait(200);
  const armed = await page.evaluate(() => document.getElementById('wipe1').innerText);
  ok('59 المسح محتاج تأكيد تاني', /متأكد/.test(armed), armed);
  const stillThere = await page.evaluate(() => (MSW.state().history || []).length);
  ok('60 الضغطة الأولى مش بتمسح', stillThere === 1);
  await page.evaluate(() => document.getElementById('wipe1').click());
  await wait(400);
  const wiped = await page.evaluate(() => ({ hist: (MSW.state().history || []).length, raw: localStorage.getItem('mashwarak.v1') }));
  ok('61 الضغطة التانية بتمسح البيانات', wiped.hist === 0, JSON.stringify(wiped.hist));

  /* ================= ص. الإنجليزي على الشاشات الجديدة ================= */
  await seed(baseState());
  await page.evaluate(() => localStorage.setItem('mashwarak.lang.v1', 'en'));
  const arRe = /[\u0600-\u06FF]/;
  for (const r of ['verify', 'review', 'checklist', 'fleet', 'check', 'data', 'summary']) {
    await go(r);
    await wait(320);
    const body = await page.evaluate(() => document.getElementById('app').innerText);
    const bad = body.split('\n').filter(l => arRe.test(l) && !/^[\s·—]*$/.test(l));
    ok('62 إنجليزي نضيف على ' + r, bad.length === 0, bad.slice(0, 2).join(' | '));
  }

  /* ================= ق. مفيش أخطاء ولا نداءات إنتاج ================= */
  ok('63 مفيش أخطاء صفحة', errors.length === 0, errors.slice(0, 2).join(' | '));
  ok('64 كل نداءات السيرفر والخرايط الخارجية اتقفلت في الفحص', blocked > 0, 'blocked=' + blocked);
  ok('65 الإصدار 2.10.0', await page.evaluate(() => MSW.VERSION === '2.10.0'));

  console.log('\n== ' + pass + ' passed, ' + fail + ' failed ==');
  await browser.close();
})().catch(e => { console.error('ERROR', e); process.exit(1); });
