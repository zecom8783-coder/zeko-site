/* ==========================================================
   مشوارك — دفعة الشركة والثقة (2.10.x)
   لوحة شركة (عربيات + سائق + حالة توثيق من غير مستندات)،
   فاتورة شهرية مجمعة، حالة اشتراك كل عربية، تحقق من الفاتورة
   بكود، وشاشة بيانات الجهاز مع مسح بتأكيد تاني.
   أرقام الشركة هنا نموذج توضيحي — مفيش دفع ولا اشتراك حقيقي.
   محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW, el = M.el, esc = M.esc, money = M.money;
  var DAY = 86400000;

  /* أسعار الاشتراك — زي ما محمد حدّدها: 1,000 للعربية في الشهر،
     وأول 3 شهور 500، والمراقبة بس 300 (مش داخلة في الفاتورة هنا). */
  var PLAN = { trial: 500, active: 1000, suspended: 0, introMonths: 3 };

  function L(ar, en) { try { if (M.i18n && M.i18n.en && M.i18n.en()) return en; } catch (e) {} return ar; }
  function CUR() { return L(M.CURRENCY, 'EGP'); }
  function bar(title, sub, back) {
    return '<header class="bar"><div class="mm">MM</div>' +
      '<div class="grow"><h1>' + esc(title) + '</h1><p class="sub" data-notr>' + esc(sub) + '</p></div>' +
      (back || '') + '</header>';
  }
  function backBtn(route) {
    return '<button class="icon-btn" data-go="' + esc(route) + '" aria-label="' + esc(L('رجوع', 'Back')) + '">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>';
  }

  /* ---------- بيانات الشركة (نموذج) ---------- */
  function fs() {
    var s = M.state();
    if (!s.fleet || typeof s.fleet !== 'object') {
      var now = Date.now();
      s.fleet = {
        company: 'شركة نموذج للنقل', companyEn: 'Sample transport company',
        cars: [
          { id: 'c1', plate: 'ن ص ر 1188', model: 'فيات تيبو — أزرق', modelEn: 'Fiat Tipo — blue', driver: 'سائق نموذج ١', driverEn: 'Sample driver 1', verify: 'approved', sub: 'trial', subEnd: now + 10 * DAY, trips: 42, gross: 3820 },
          { id: 'c2', plate: 'ط ص ع 4402', model: 'سكودا أوكتافيا — أبيض', modelEn: 'Skoda Octavia — white', driver: 'سائق نموذج ٢', driverEn: 'Sample driver 2', verify: 'pending', sub: 'active', subEnd: now + 24 * DAY, trips: 61, gross: 5990 },
          { id: 'c3', plate: 'أ ب ج 7731', model: 'هيونداي إلنترا — فضي', modelEn: 'Hyundai Elantra — silver', driver: 'من غير سائق', driverEn: 'No driver', verify: 'none', sub: 'suspended', subEnd: now - 3 * DAY, trips: 48, gross: 4310 }
        ]
      };
      M.save(true);
    }
    if (!Array.isArray(s.fleet.cars)) s.fleet.cars = [];
    return s.fleet;
  }
  var SUB_LABEL = {
    trial: function () { return L('تجربة', 'Trial'); },
    active: function () { return L('شغّال', 'Active'); },
    suspended: function () { return L('موقوف', 'Suspended'); }
  };
  var VERIFY_LABEL = {
    approved: function () { return L('موثّق', 'Verified'); },
    pending: function () { return L('قيد المراجعة', 'Under review'); },
    none: function () { return L('من غير توثيق', 'Not verified'); }
  };
  function subAmount(car) {
    if (car.sub === 'active') return PLAN.active;
    if (car.sub === 'trial') return PLAN.trial;
    return PLAN.suspended;
  }
  function dayText(ts) {
    try { return new Date(ts).toLocaleDateString(M.i18n && M.i18n.en() ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long' }); }
    catch (e) { return '—'; }
  }
  function billOf(f) {
    var rows = (f.cars || []).map(function (c) {
      return { plate: c.plate, model: c.model, driver: c.driver, sub: c.sub, subEnd: c.subEnd, amount: subAmount(c), verify: c.verify };
    });
    var total = rows.reduce(function (a, r) { return a + r.amount; }, 0);
    return { rows: rows, total: total };
  }
  function carsCsv(f) {
    var rows = [[
      L('اللوحة', 'Plate'), L('العربية', 'Car'), L('السائق', 'Driver'), L('التوثيق', 'Verification'),
      L('الاشتراك', 'Subscription'), L('آخر يوم', 'Ends'), L('مشاوير الشهر', 'Trips this month'),
      L('إجمالي الشهر', 'Month gross'), L('قيمة الاشتراك', 'Subscription amount')
    ]];
    (f.cars || []).forEach(function (c) {
      rows.push([c.plate, L(c.model, c.modelEn || c.model), L(c.driver, c.driverEn || c.driver), (VERIFY_LABEL[c.verify] || VERIFY_LABEL.none)(), (SUB_LABEL[c.sub] || SUB_LABEL.suspended)(),
        new Date(c.subEnd).toISOString().slice(0, 10), c.trips, c.gross, subAmount(c)]);
    });
    return M.more.toCsv(rows);
  }

  /* ---------- لوحة الشركة ---------- */
  function viewFleet() {
    var f = fs();
    var bill = billOf(f);
    var rows = (f.cars || []).map(function (c, i) {
      return '<div class="book-row" data-car="' + esc(c.id) + '">' +
        '<span class="grow"><b>' + esc(c.plate) + ' · ' + esc(L(c.model, c.modelEn || c.model)) + '</b>' +
        '<small>' + esc(L(c.driver, c.driverEn || c.driver)) + ' · ' + esc((VERIFY_LABEL[c.verify] || VERIFY_LABEL.none)()) +
        ' · ' + esc((SUB_LABEL[c.sub] || SUB_LABEL.suspended)()) + ' ' + esc(L('لحد', 'until')) + ' ' + esc(dayText(c.subEnd)) + '</small></span>' +
        '<b style="font-size:12px;color:var(--accent)">' + money(subAmount(c)) + '</b>' +
        '</div>';
    }).join('');

    var node = el('<div class="screen">' + bar(L('لوحة الشركة', 'Company panel'), esc(L(f.company, f.companyEn || f.company)), backBtn('about')) +
      '<div class="content">' +
        '<div class="card"><div class="mc-h"><b>' + esc(L('العربيات', 'Cars')) + '</b><small>' + esc(L('نموذج', 'Demo')) + '</small></div>' +
          rows +
          '<p class="tiny" style="margin-top:10px">' + esc(L('الشركة بتشوف حالة التوثيق بس — مفيش صور مستندات ولا أرقام قومية بتظهر هنا.',
            'The company sees verification status only — no document images or ID numbers appear here.')) + '</p>' +
        '</div>' +
        '<div class="card"><div class="mc-h"><b>' + esc(L('فاتورة الشهر', 'The month bill')) + '</b><small>' + esc(L('محسوبة من حالة الاشتراك', 'From each subscription state')) + '</small></div>' +
          bill.rows.map(function (r) {
            return '<div class="frow"><span>' + esc(r.plate) + ' — ' + esc((SUB_LABEL[r.sub] || SUB_LABEL.suspended)()) + '</span><b>' + money(r.amount) + ' ' + esc(CUR()) + '</b></div>';
          }).join('') +
          '<div class="frow tot"><span>' + esc(L('الإجمالي', 'Total')) + '</span><b>' + money(bill.total) + ' ' + esc(CUR()) + '</b></div>' +
          '<p class="tiny" style="margin-top:8px">' + esc(L('تجربة ' + PLAN.trial + ' · شغّال ' + PLAN.active + ' · موقوف ' + PLAN.suspended + ' جنيه للعربية في الشهر. دي أرقام نموذج، مفيش تحصيل.',
            'Trial ' + PLAN.trial + ' · Active ' + PLAN.active + ' · Suspended ' + PLAN.suspended + ' EGP per car per month. These are sample numbers, nothing is collected.')) + '</p>' +
        '</div>' +
        '<div class="btn-row"><button class="btn ghost" id="carsCsv">' + esc(L('تصدير عربيات الشركة CSV', 'Export the cars CSV')) + '</button>' +
        '<button class="btn ghost" data-go="check">' + esc(L('تحقق من فاتورة', 'Verify an invoice')) + '</button></div>' +
      '</div></div>');
    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      if (e.target.closest('#carsCsv')) {
        M.more.download('mashwarak-company-cars.csv', carsCsv(f));
        M.toast(L('اتنزل ملف العربيات', 'Cars file downloaded'));
      }
    });
    return node;
  }

  /* ---------- تحقق من فاتورة بكود ---------- */
  function viewCheck() {
    var node = el('<div class="screen">' + bar(L('تحقق من فاتورة', 'Verify an invoice'), L('بكود التحقق', 'With the verification code'), backBtn('fleet')) +
      '<div class="content">' +
        '<div class="card">' +
          '<div class="kv">' +
            '<div><span>' + esc(L('رقم الفاتورة', 'Invoice number')) + '</span>' +
              '<input id="ckInv" dir="ltr" placeholder="M-261214-101" style="background:#0e1a2b;border:1px solid var(--line);color:var(--text);border-radius:9px;padding:6px 8px;font-family:inherit;font-size:12px;width:150px"></div>' +
            '<div><span>' + esc(L('الإجمالي', 'Total')) + '</span>' +
              '<input id="ckAmt" dir="ltr" inputmode="numeric" placeholder="90" style="background:#0e1a2b;border:1px solid var(--line);color:var(--text);border-radius:9px;padding:6px 8px;font-family:inherit;font-size:12px;width:90px"></div>' +
            '<div><span>' + esc(L('كود التحقق', 'Verification code')) + '</span>' +
              '<input id="ckCode" dir="ltr" placeholder="MK-XXX-XXX" style="background:#0e1a2b;border:1px solid var(--line);color:var(--text);border-radius:9px;padding:6px 8px;font-family:inherit;font-size:12px;width:130px"></div>' +
          '</div>' +
          '<button class="btn" id="ckGo" style="margin-top:12px">' + esc(L('تحقق', 'Verify')) + '</button>' +
          '<div id="ckOut" style="margin-top:10px"></div>' +
        '</div>' +
        '<p class="tiny">' + esc(L('الكود بيتحسب من رقم الفاتورة والإجمالي. التحقق بيقارن الفاتورة اللي على الجهاز ده — لو مش موجودة، التطبيق بيقول إنه مش قادر يتحقق بدل ما يخترع نتيجة.',
          'The code is worked out from the invoice number and the total. Verification compares against the invoice on this device — if it is not there, the app says it cannot verify instead of inventing an answer.')) + '</p>' +
      '</div></div>');

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      if (!e.target.closest('#ckGo')) return;
      var inv = (node.querySelector('#ckInv').value || '').trim().toUpperCase();
      var amt = Number(String(node.querySelector('#ckAmt').value || '').replace(/[^\d.]/g, ''));
      var code = (node.querySelector('#ckCode').value || '').trim().toUpperCase();
      var out = node.querySelector('#ckOut');
      if (!inv) { out.innerHTML = '<div class="status-card" style="border-color:#5a4a2f"><div><b>' + esc(L('اكتب رقم الفاتورة', 'Enter the invoice number')) + '</b></div></div>'; return; }
      var hist = M.state().history || [];
      var found = null;
      for (var i = 0; i < hist.length; i++) if (String(hist[i].invoice || '').toUpperCase() === inv) { found = hist[i]; break; }
      if (!found) {
        out.innerHTML = '<div class="status-card" style="border-color:#7a4a2f"><div><b>' +
          esc(L('الفاتورة دي مش موجودة على الجهاز', 'That invoice is not on this device')) + '</b><small>' +
          esc(L('مفيش سجل بالرقم ده، فمفيش تحقق ممكن. لو الفاتورة من جهاز تاني، لازم تفتح على الجهاز اللي عمل المشوار.',
            'There is no record with that number, so no verification is possible. If the invoice came from another device, it has to be checked on the device that made the trip.')) + '</small></div></div>';
        return;
      }
      var tot = M.fareFinal(found.fare || {}) + Number(found.tip || 0);
      var expect = M.more.vcode(found.invoice, tot);
      var okAmt = !amt || Math.round(amt) === Math.round(tot);
      var okCode = !code || code === expect;
      if (okAmt && okCode) {
        out.innerHTML = '<div class="status-card" style="border-color:#2f5a4e"><div class="okmark">✓</div><div><b>' +
          esc(L('الفاتورة موجودة ومطابقة', 'The invoice is on this device and matches')) + '</b><small>' +
          esc(L('الإجمالي ' + money(tot) + ' ' + M.CURRENCY + ' · ' + dayText(found.finishedAt || found.createdAt) + ' · الكود ' + expect,
            'Total ' + money(tot) + ' EGP · ' + dayText(found.finishedAt || found.createdAt) + ' · code ' + expect)) + '</small></div></div>';
      } else {
        out.innerHTML = '<div class="status-card" style="border-color:#7a3a3a"><div><b>' +
          esc(L('مش مطابقة', 'Does not match')) + '</b><small>' +
          esc(L((okAmt ? '' : L('الإجمالي مختلف. ', 'The total differs. ')) + (okCode ? '' : L('كود التحقق غلط. ', 'The verification code is wrong. ')) +
            L('الفاتورة الأصلية إجماليها ' + money(tot) + ' وكودها ' + expect + '.', 'The original invoice totals ' + money(tot) + ' with code ' + expect + '.'))) + '</small></div></div>';
      }
    });
    return node;
  }

  /* ---------- بيانات الجهاز ---------- */
  function deviceData() {
    var s = M.state();
    var items = [
      { k: L('المشاوير المحفوظة', 'Saved trips'), v: (s.history || []).length + '' },
      { k: L('المحفظة (تجريبي)', 'Wallet (demo)'), v: money(s.wallet && s.wallet.balance) + ' ' + CUR() },
      { k: L('أماكن محفوظة', 'Saved places'), v: ((s.savedPlaces || []).length) + '' },
      { k: L('بلاغات محفوظة', 'Saved reports'), v: ((s.reports || []).length) + '' },
      { k: L('توثيق السائق', 'Driver verification'), v: M.verify ? M.verify.status().label : '—' },
      { k: L('بيانات الشركة (نموذج)', 'Company data (demo)'), v: ((s.fleet && s.fleet.cars) || []).length + ' ' + L('عربية', 'cars') }
    ];
    return items;
  }
  function viewData() {
    var items = deviceData();
    var node = el('<div class="screen">' + bar(L('بياناتي', 'My data'), L('إيه اللي متخزّن وإيه اللي بيتبعت', 'What is stored and what is sent'), backBtn('about')) +
      '<div class="content">' +
        '<div class="card"><div class="mc-h"><b>' + esc(L('متخزّن على الجهاز', 'Stored on this device')) + '</b><small></small></div>' +
          items.map(function (x) { return '<div class="frow"><span>' + esc(x.k) + '</span><b>' + esc(x.v) + '</b></div>'; }).join('') +
        '</div>' +
        '<div class="card"><div class="mc-h"><b>' + esc(L('بيتبعت للسيرفر', 'Sent to the server')) + '</b><small></small></div>' +
          '<p class="tiny">' + esc(L('المشوار (نقطة الركوب والوصول والأجرة والحالة)، موقع السائق أثناء المشوار، وحالة الاتاحة. مفيش صور مستندات ولا أرقام قومية بتتبعت. في النسخة التجريبية سياسات القراءة على السيرفر مفتوحة، فأي حد عنده مفتاح التطبيق يقدر يقرا المشاوير — لازم حسابات وسياسات مربوطة بالمستخدم قبل أي بيانات ناس حقيقية.',
            'The ride (pickup, drop-off, fare and status), the driver position during the trip, and the online state. No document images and no ID numbers are sent. In this demo the read policies on the server are open, so anyone with the app key can read the rides — accounts and per-user policies are needed before any real people data.')) + '</p>' +
        '</div>' +
        '<button class="btn danger" id="wipe1">' + esc(L('امسح بيانات الجهاز', 'Delete the device data')) + '</button>' +
        '<p class="tiny" id="wipeHint">' + esc(L('المسح بيشيل المشاوير والأماكن والتوثيق من الجهاز ده. لازم تأكيد تاني.',
          'Deleting removes the trips, places and verification from this device. It needs a second confirmation.')) + '</p>' +
      '</div></div>');
    var armed = false;
    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      var b = e.target.closest('#wipe1');
      if (!b) return;
      if (!armed) {
        armed = true;
        b.textContent = L('متأكد؟ اضغط تاني للمسح', 'Sure? Tap again to delete');
        b.classList.add('armed');
        var hint = node.querySelector('#wipeHint');
        if (hint) hint.textContent = L('الضغطة التانية بتمسح كل حاجة على الجهاز. مش ممكن ترجع.', 'The second tap deletes everything on this device. It cannot be undone.');
        return;
      }
      try { localStorage.removeItem('mashwarak.v1'); } catch (er) {}
      M.reload();
      M.save(true);
      M.toast(L('اتمسحت بيانات الجهاز', 'The device data is deleted'));
      M.go('home');
    });
    return node;
  }

  /* ---------- كارت الأدوات في «عن التطبيق» ---------- */
  var origAbout = M.views.about;
  if (origAbout) {
    M.views.about = function () {
      var node = origAbout.apply(this, arguments);
      try {
        setTimeout(function () {
          if (!node || !node.isConnected) return;
          var content = node.querySelector('.content');
          if (!content || content.querySelector('#toolsCard')) return;
          var card = el('<div class="card" id="toolsCard" style="padding:6px 8px">' +
            '<div class="mc-h" style="padding:6px 6px 2px"><b>' + esc(L('أدوات', 'Tools')) + '</b><small>' + esc(L('نموذج', 'Demo')) + '</small></div>' +
            '<button class="support-row" data-go="fleet" type="button" style="text-align:right"><span class="si">▦</span>' +
              '<span style="flex:1;min-width:0"><b>' + esc(L('لوحة الشركة', 'Company panel')) + '</b><small>' + esc(L('عربيات، اشتراك، فاتورة الشهر', 'Cars, subscriptions, month bill')) + '</small></span><span class="pill">' + esc(L('افتح', 'Open')) + '</span></button>' +
            '<button class="support-row" data-go="check" type="button" style="text-align:right"><span class="si">✓</span>' +
              '<span style="flex:1;min-width:0"><b>' + esc(L('تحقق من فاتورة', 'Verify an invoice')) + '</b><small>' + esc(L('بكود التحقق', 'With the verification code')) + '</small></span><span class="pill">' + esc(L('افتح', 'Open')) + '</span></button>' +
            '<button class="support-row" data-go="data" type="button" style="text-align:right"><span class="si">⌫</span>' +
              '<span style="flex:1;min-width:0"><b>' + esc(L('بياناتي', 'My data')) + '</b><small>' + esc(L('إيه المتخزّن وإيه اللي بيتبعت', 'What is stored and what is sent')) + '</small></span><span class="pill">' + esc(L('افتح', 'Open')) + '</span></button>' +
            '<button class="support-row" data-go="summary" type="button" style="text-align:right"><span class="si">Σ</span>' +
              '<span style="flex:1;min-width:0"><b>' + esc(L('ملخص الشهر', 'Month summary')) + '</b><small>' + esc(L('للسائق', 'For the driver')) + '</small></span><span class="pill">' + esc(L('افتح', 'Open')) + '</span></button>' +
          '</div>');
          card.addEventListener('click', function (e) {
            var g = e.target.closest('[data-go]');
            if (g) M.go(g.getAttribute('data-go'));
          });
          content.appendChild(card);
        }, 0);
      } catch (e) {}
      return node;
    };
  }

  M.fleet = { PLAN: PLAN, state: fs, bill: billOf, carsCsv: carsCsv, deviceData: deviceData, subAmount: subAmount };
  M.views.fleet = viewFleet;
  M.views.check = viewCheck;
  M.views.data = viewData;
})();
