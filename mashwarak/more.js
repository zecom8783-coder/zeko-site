/* ==========================================================
   مشوارك — دفعة الراكب والسائق (2.10.x)
   صدق الأجرة، توفّر السائقين، كارت المشوار المحجوز، فاتورة كصورة
   مع كود تحقق، تصدير سجل المشاوير CSV، ملخص الشهر، وتنبيه السائق
   الواقف. كل الأرقام من سجل الجهاز — مفيش فلوس حقيقية.
   محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW, el = M.el, esc = M.esc, money = M.money;
  var DAY = 86400000;
  var STOP_ALERT_MS = 3 * 60000; /* 3 دقايق من غير حركة = تنبيه */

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

  /* ---------- كود التحقق من الفاتورة ----------
     بيتحسب من رقم الفاتورة + الإجمالي، فمفيش حاجة مخزّنة زيادة،
     وأي حد عنده الفاتورة يقدر يتأكد إن الرقمين متطابقين. */
  function vcode(invoice, total) {
    var s = String(invoice || '').toUpperCase() + '|' + Math.round(Number(total) || 0);
    var h1 = 7, h2 = 13, i;
    for (i = 0; i < s.length; i++) {
      h1 = (h1 * 31 + s.charCodeAt(i) * 3) % 99991;
      h2 = (h2 * 17 + s.charCodeAt(i) * 7 + i) % 88883;
    }
    function part(n) { var t = (n % 46656).toString(36).toUpperCase(); while (t.length < 3) t = '0' + t; return t; }
    return 'MK-' + part(h1) + '-' + part(h2);
  }

  /* ---------- صدق الأجرة ---------- */
  function fareRange(total) {
    var t = Number(total) || 0;
    return { low: Math.max(0, Math.round(t * 0.85)), high: Math.round(t * 1.15), mid: Math.round(t) };
  }
  /* draft.source: 'osrm' (طريق حقيقي) أو 'estimate' (خط مباشر) */
  function fareNoteHtml(source, total) {
    if (source === 'osrm') {
      return '<p class="src" data-fare-note="fixed">' +
        esc(L('الأجرة دي ثابتة للطريق ده. أي مصاريف يضيفها السائق (كوبري أو انتظار) بتظهر قبل الدفع.',
          'This fare is fixed for this route. Any charge the driver adds (toll or waiting) appears before you pay.')) + '</p>';
    }
    var r = fareRange(total);
    return '<p class="src" data-fare-note="range">' +
      esc(L('الأجرة تقدير من ' + money(r.low) + ' لـ ' + money(r.high) + ' ' + M.CURRENCY +
        ' — محسوبة بالخط المباشر لأن خدمة المسارات مش متاحة دلوقتي. الرقم النهائي بيتأكد أول ما الطريق يتحسب، قبل ما تأكد الطلب.',
        'The fare is an estimate, from ' + money(r.low) + ' to ' + money(r.high) + ' EGP — worked out on a straight line because the routing service is unavailable now. The final number is confirmed once the route is computed, before you confirm the request.')) + '</p>';
  }

  /* ---------- توفّر السائقين قبل الطلب ---------- */
  /* بيسأل السيرفر: فيه كام سائق متاح دلوقتي؟ ولو مفيش، يقول الحقيقة
     ويقترح حجز بعد 30 دقيقة. ولو السيرفر مش بيرد، بيقول إنه مش عارف. */
  function availability() {
    var out = { key: 'unknown', count: null, text: '', canBookLater: false };
    var remote = M.remote;
    if (!remote || !remote.enabled || !remote.enabled()) {
      out.text = L('مش متصلين بشبكة السائقين دلوقتي — مش قادرين نتأكد فيه سائق متاح ولا لأ.',
        'Not connected to the driver network right now — we cannot confirm whether a driver is available.');
      return Promise.resolve(out);
    }
    var probe = remote.probe ? remote.probe() : Promise.resolve(true);
    return Promise.resolve(probe).catch(function () { return false; }).then(function (ok) {
      if (!ok) {
        out.text = L('السيرفر مش بيرد — مش قادرين نتأكد من السائقين المتاحين دلوقتي.',
          'The server is not answering — we cannot confirm available drivers right now.');
        return out;
      }
      return Promise.resolve(remote.onlineCount()).then(function (n) {
        n = Number(n) || 0;
        if (n > 0) {
          out.key = 'some'; out.count = n;
          out.text = n === 1 ? L('فيه سائق واحد متاح دلوقتي على الشبكة.', 'One driver is available on the network right now.')
            : L('فيه ' + n + ' سائق متاحين دلوقتي على الشبكة.', n + ' drivers are available on the network right now.');
        } else {
          out.key = 'none'; out.count = 0; out.canBookLater = true;
          out.text = L('مفيش سائق متاح دلوقتي. تقدر تحجز المشوار بعد 30 دقيقة، وبيظهر للسواقين في ميعاده.',
            'No driver is available right now. You can book the ride in 30 minutes and it goes to drivers at that time.');
        }
        return out;
      }).catch(function () {
        out.text = L('مش قادرين نتأكد من السائقين المتاحين دلوقتي.', 'We cannot confirm available drivers right now.');
        return out;
      });
    });
  }

  /* ---------- تنبيه السائق الواقف ---------- */
  var posLog = {};
  function stoppedInfo(ride) {
    if (!ride || !ride.driverPos) return null;
    if (!(ride.status === 'accepted' || ride.status === 'arrived' || ride.status === 'started')) return null;
    var id = ride.id || ride.remoteId || 'ride';
    var p = ride.driverPos;
    var rec = posLog[id];
    var now = Date.now();
    if (!rec || Math.abs(rec.lat - p.lat) > 1e-5 || Math.abs(rec.lng - p.lng) > 1e-5) {
      posLog[id] = { lat: p.lat, lng: p.lng, at: now };
      return null;
    }
    var ms = now - rec.at;
    if (ms < STOP_ALERT_MS) return null;
    return { mins: Math.floor(ms / 60000), at: rec.at };
  }
  function seedPos(ride, at) {
    if (!ride || !ride.driverPos) return;
    var id = ride.id || ride.remoteId || 'ride';
    posLog[id] = { lat: ride.driverPos.lat, lng: ride.driverPos.lng, at: at || Date.now() };
  }

  /* ---------- تنزيل ملف ---------- */
  function download(filename, text, mime) {
    try {
      var blob = new Blob([text], { type: mime || 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      return true;
    } catch (e) { return false; }
  }
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCsv(rows) {
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  /* ---------- سجل المشاوير CSV ---------- */
  function tripCsv() {
    var h = (M.state().history || []);
    var rows = [[
      L('رقم الفاتورة', 'Invoice'), L('التاريخ', 'Date'), L('من', 'From'), L('إلى', 'To'),
      L('كم', 'Km'), L('دقيقة', 'Minutes'), L('الفئة', 'Class'), L('أساسي', 'Base'),
      L('مسافة', 'Distance'), L('وقت', 'Time'), L('مصاريف إضافية', 'Extras'), L('الإجمالي', 'Total'),
      L('الدفع', 'Payment'), L('كود التحقق', 'Verification code')
    ]];
    h.forEach(function (r) {
      var f = r.fare || {};
      var tot = M.fareFinal(f) + Number(r.tip || 0);
      var d = new Date(r.finishedAt || r.createdAt || Date.now());
      rows.push([
        r.invoice || '', d.toISOString().slice(0, 10), (r.pickup || {}).label || '', (r.dropoff || {}).label || '',
        M.kmText(r.distanceM), M.minText(r.durationS), f.classLabel || '',
        f.base != null ? f.base : '', f.kmCost != null ? f.kmCost : '', f.minCost != null ? f.minCost : '',
        M.extrasTotal(f), tot, r.paid === 'wallet' ? L('محفظة (تجريبي)', 'Wallet (demo)') : L('كاش', 'Cash'),
        r.invoice ? vcode(r.invoice, tot) : ''
      ]);
    });
    return toCsv(rows);
  }

  /* ---------- ملخص الشهر ---------- */
  function monthSummary(ts) {
    var s = M.state();
    var now = ts ? new Date(ts) : new Date();
    var start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    var items = (s.history || []).filter(function (r) { return Number(r.finishedAt || r.createdAt || 0) >= start; });
    var gross = 0, extras = 0, ratingSum = 0, ratingN = 0;
    var days = {}, best = { day: null, total: 0 };
    items.forEach(function (r) {
      var f = r.fare || {};
      var tot = M.fareFinal(f);
      gross += tot;
      extras += M.extrasTotal(f);
      if (r.rating) { ratingSum += Number(r.rating); ratingN++; }
      var d = new Date(r.finishedAt || r.createdAt || Date.now());
      var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      days[k] = days[k] || { trips: 0, total: 0 };
      days[k].trips++; days[k].total += tot;
      if (days[k].total > best.total) best = { day: k, total: days[k].total };
    });
    var commission = Math.round(gross * 0.15);
    return {
      trips: items.length,
      gross: gross,
      extras: extras,
      commission: commission,
      net: gross - commission,
      rating: ratingN ? Math.round((ratingSum / ratingN) * 10) / 10 : null,
      workingDays: Object.keys(days).length,
      bestDay: best.day ? { day: best.day, total: best.total } : null,
      days: days
    };
  }
  function summaryCsv(sum) {
    var rows = [[L('البند', 'Item'), L('القيمة', 'Value')]];
    rows.push([L('المشاوير', 'Trips'), sum.trips]);
    rows.push([L('الإجمالي', 'Gross'), sum.gross]);
    rows.push([L('مصاريف إضافية', 'Extras'), sum.extras]);
    rows.push([L('عمولة 15%', 'Commission 15%'), sum.commission]);
    rows.push([L('الصافي', 'Net'), sum.net]);
    rows.push([L('التقييم', 'Rating'), sum.rating == null ? '' : sum.rating]);
    rows.push([L('أيام العمل', 'Working days'), sum.workingDays]);
    rows.push([L('أحسن يوم', 'Best day'), sum.bestDay ? sum.bestDay.day + ' (' + sum.bestDay.total + ')' : '']);
    return toCsv(rows);
  }

  function viewSummary() {
    var sum = monthSummary();
    var monthName = new Date().toLocaleDateString(M.i18n && M.i18n.en() ? 'en-GB' : 'ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
    var node = el('<div class="screen">' + bar(L('ملخص الشهر', 'Month summary'), monthName, backBtn('drive')) +
      '<div class="content">' +
        '<div class="card"><div class="mc-row">' +
          '<div class="hs"><small>' + esc(L('مشاوير', 'Trips')) + '</small><b>' + sum.trips + '</b></div>' +
          '<div class="hs"><small>' + esc(L('الإجمالي', 'Gross')) + '</small><b>' + money(sum.gross) + ' ' + esc(CUR()) + '</b></div>' +
          '<div class="hs"><small>' + esc(L('الصافي', 'Net')) + '</small><b>' + money(sum.net) + ' ' + esc(CUR()) + '</b></div>' +
        '</div></div>' +
        '<div class="card"><div class="kv">' +
          '<div><span>' + esc(L('مصاريف إضافية محصّلة', 'Extras collected')) + '</span><b>' + money(sum.extras) + ' ' + esc(CUR()) + '</b></div>' +
          '<div><span>' + esc(L('عمولة المنصة 15%', 'Platform commission 15%')) + '</span><b>− ' + money(sum.commission) + ' ' + esc(CUR()) + '</b></div>' +
          '<div><span>' + esc(L('التقييم', 'Rating')) + '</span><b>' + (sum.rating == null ? '—' : '★ ' + sum.rating) + '</b></div>' +
          '<div><span>' + esc(L('أيام الشغل', 'Working days')) + '</span><b>' + sum.workingDays + '</b></div>' +
          '<div><span>' + esc(L('أحسن يوم', 'Best day')) + '</span><b>' + (sum.bestDay ? esc(sum.bestDay.day) + ' · ' + money(sum.bestDay.total) + ' ' + esc(CUR()) : '—') + '</b></div>' +
        '</div></div>' +
        '<div class="btn-row"><button class="btn ghost" id="sumCsv">' + esc(L('تصدير CSV', 'Export CSV')) + '</button>' +
        '<button class="btn ghost" data-go="drive">' + esc(L('رجوع', 'Back')) + '</button></div>' +
        '<p class="tiny">' + esc(L('الأرقام من سجل المشاوير على الجهاز ده. العمولة 15% هي اللي التطبيق بيخصمها في النسخة دي.',
          'The numbers come from the trip log on this device. The 15% commission is what the app deducts in this version.')) + '</p>' +
      '</div></div>');
    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      if (e.target.closest('#sumCsv')) {
        download('mashwarak-month-' + new Date().toISOString().slice(0, 7) + '.csv', summaryCsv(sum));
        M.toast(L('اتنزل ملف الملخص', 'Summary file downloaded'));
      }
    });
    return node;
  }

  /* ---------- الفاتورة كصورة ---------- */
  function invoiceImage(ride) {
    var W = 900, H = 920;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    var f = ride.fare || {};
    var tot = M.fareFinal(f) + Number(ride.tip || 0);
    var code = ride.invoice ? vcode(ride.invoice, tot) : '';
    g.fillStyle = '#08121f'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0e1a2b'; g.fillRect(40, 40, W - 80, H - 80);
    /* الترويسة */
    g.fillStyle = '#22d3a6';
    g.beginPath(); g.arc(100, 108, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#08121f'; g.font = 'bold 24px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('MM', 100, 117);
    g.textAlign = 'right'; g.fillStyle = '#e8f1fb'; g.font = 'bold 30px system-ui, sans-serif';
    g.fillText('مشوارك · Mashwarak', W - 80, 100);
    g.font = '17px system-ui, sans-serif'; g.fillStyle = '#8fa6bf';
    g.fillText('فاتورة مشوار — Trip invoice', W - 80, 130);
    g.textAlign = 'left'; g.fillStyle = '#7ee0ff'; g.font = 'bold 20px ui-monospace, monospace';
    g.fillText(ride.invoice || '—', W - 80 - 210, 172);
    g.textAlign = 'right';

    var y = 220;
    function row(k, v, bold) {
      g.textAlign = 'right'; g.fillStyle = bold ? '#e8f1fb' : '#b6c6da';
      g.font = (bold ? 'bold 20px' : '19px') + ' system-ui, sans-serif';
      g.fillText(k, W - 90, y);
      g.textAlign = 'left'; g.fillStyle = '#e8f1fb';
      g.fillText(String(v), 90, y);
      y += 34;
    }
    var when = new Date(ride.finishedAt || ride.createdAt || Date.now());
    row('التاريخ', when.toISOString().slice(0, 10) + ' · ' + M.clock(when.getTime()));
    row('من', (ride.pickup || {}).label || '');
    row('إلى', (ride.dropoff || {}).label || '');
    row('المسافة', M.kmText(ride.distanceM) + ' كم');
    row('الوقت', M.minText(ride.durationS) + ' دقيقة');
    row('فئة العربية', f.classLabel || '');
    row('السائق', (ride.driver || {}).name || '');
    y += 10;
    g.strokeStyle = '#22374f'; g.beginPath(); g.moveTo(90, y); g.lineTo(W - 90, y); g.stroke();
    y += 40;
    row('الأجرة الأساسية', money(f.base));
    row('المسافة (' + M.kmExact(ride.distanceM) + ' كم × ' + (M.state().fares.perKm) + ')', money(f.kmCost));
    row('الوقت (' + M.minExact(ride.durationS) + ' دقيقة × ' + (M.state().fares.perMin) + ')', money(f.minCost));
    if (f.discount) row('خصم كوبون ' + (f.coupon || ''), '− ' + money(f.discount));
    M.fareExtras(f).forEach(function (x) {
      row('مصاريف إضافية — ' + (M.EXTRA_LABEL[x.k] || 'تانية'), '+ ' + money(x.amount));
    });
    if (ride.tip) row('بقشيش', '+ ' + money(ride.tip));
    y += 6;
    g.strokeStyle = '#22374f'; g.beginPath(); g.moveTo(90, y); g.lineTo(W - 90, y); g.stroke();
    y += 44;
    g.textAlign = 'right'; g.fillStyle = '#8fa6bf'; g.font = 'bold 22px system-ui, sans-serif';
    g.fillText('الإجمالي', W - 90, y);
    g.textAlign = 'left'; g.fillStyle = '#22d3a6'; g.font = 'bold 30px system-ui, sans-serif';
    g.fillText(money(tot) + ' ' + M.CURRENCY, 90, y);
    y += 52;
    if (code) {
      g.textAlign = 'right'; g.fillStyle = '#b6c6da'; g.font = '18px system-ui, sans-serif';
      g.fillText('كود التحقق', W - 90, y);
      g.textAlign = 'left'; g.fillStyle = '#7ee0ff'; g.font = 'bold 21px ui-monospace, monospace';
      g.fillText(code, 90, y);
      y += 44;
    }
    /* التذييل */
    g.textAlign = 'right'; g.fillStyle = '#8fa6bf'; g.font = '17px system-ui, sans-serif';
    g.fillText('نسخة تجريبية — مفيش فلوس حقيقية اتحصلت في المشوار ده', W - 90, H - 110);
    g.fillStyle = '#e8f1fb'; g.font = 'bold 18px system-ui, sans-serif';
    g.fillText('محمد ماجد، مالك ومطوّر', W - 90, H - 78);
    g.textAlign = 'left'; g.fillStyle = '#8fa6bf'; g.font = '15px ui-monospace, monospace';
    g.fillText('ENG/ MOHAMED MAGED · OWNER & DEVELOPER', 90, H - 78);
    return { canvas: c, code: code, total: tot, dataUrl: c.toDataURL('image/png') };
  }

  function findRideById(id) {
    var h = M.state().history || [];
    for (var i = 0; i < h.length; i++) if (h[i].id === id) return h[i];
    var r = M.state().ride;
    if (r && (r.id === id || r.invoice === id)) return r;
    return null;
  }
  function rideFromHash() {
    var hash = location.hash || '';
    var id = decodeURIComponent((hash.split('id=')[1] || '').split('&')[0] || '');
    return id ? findRideById(id) : (M.state().ride && M.state().ride.status === 'finished' ? M.state().ride : null);
  }

  /* ---------- حقن بعد الرسم ---------- */
  function wrap(name, fn) {
    var orig = M.views[name];
    if (!orig) return;
    M.views[name] = function () {
      var node = orig.apply(this, arguments);
      try {
        setTimeout(function () {
          try { if (node && node.isConnected) fn(node); } catch (e) { if (window.console) console.error('[more]', e); }
        }, 0);
      } catch (e) {}
      return node;
    };
  }

  /* كارت المشوار المحجوز على الرئيسية */
  wrap('home', function (node) {
    var s = M.state();
    var ride = s.ride;
    if (!ride || !ride.scheduledAt || ride.scheduledAt <= Date.now()) return;
    var content = node.querySelector('.content');
    if (!content || content.querySelector('#bookedCard')) return;
    var card = el('<div class="card" id="bookedCard" style="border-color:#2f5a4e">' +
      '<div class="mc-h"><b>' + esc(L('مشوار محجوز', 'Booked ride')) + '</b><small>' + esc(M.clock(ride.scheduledAt)) + ' · ' + esc(M.dayText(ride.scheduledAt)) + '</small></div>' +
      '<div class="lt-route">' +
        '<div><i style="color:var(--accent)">●</i><span>' + esc((ride.pickup || {}).label || '') + '</span></div>' +
        '<div><i style="color:#ffd166">■</i><span>' + esc((ride.dropoff || {}).label || '') + '</span></div>' +
      '</div>' +
      '<button class="btn soft" id="bookedOpen" style="margin-top:8px">' + esc(L('افتح المشوار', 'Open the ride')) + '</button>' +
    '</div>');
    card.addEventListener('click', function (e) {
      if (e.target.closest('#bookedOpen')) M.go('ride');
    });
    var hero = content.querySelector('.hero');
    if (hero && hero.nextSibling) content.insertBefore(card, hero.nextSibling);
    else content.insertBefore(card, content.firstChild);
  });

  /* شاشة المشوار: توفّر السائقين قبل الطلب، صدق الأجرة، وتنبيه الوقوف */
  wrap('ride', function (node) {
    var content = node.querySelector('.content') || node.querySelector('#sheet') || node;
    var s = M.state();
    var ride = s.ride;

    /* توفّر السائقين: بس لما مفيش مشوار شغّال وزراير الطلب موجودة */
    var req = node.querySelector('#reqBtn');
    if (req && !ride && !node.querySelector('#availCard')) {
      var card = el('<div class="status-card" id="availCard" style="border-color:#22374f"><div><b>' +
        esc(L('السائقين المتاحين', 'Available drivers')) + '</b><small id="availTxt">' +
        esc(L('بنسأل الشبكة…', 'Asking the network…')) + '</small></div>' +
        '<div id="availAct"></div></div>');
      /* الكارت بيتحط فوق كروت الفئات — الراكب يشوف التوفّر قبل ما يختار */
      var anchor = node.querySelector('.ccards') || node.querySelector('.fare') || node.querySelector('.cta');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor);
      else if (content) content.insertBefore(card, content.firstChild);
      availability().then(function (a) {
        var t = node.querySelector('#availTxt');
        if (t) t.textContent = a.text;
        var act = node.querySelector('#availAct');
        if (act && a.canBookLater) {
          act.innerHTML = '<button class="btn soft sm" id="availLater" style="margin-top:8px">' +
            esc(L('احجز بعد 30 دقيقة', 'Book in 30 minutes')) + '</button>';
          act.addEventListener('click', function (e) {
            if (!e.target.closest('#availLater')) return;
            var st = M.state();
            st.ride = {
              id: 'sch-' + Date.now(), status: 'searching', createdAt: Date.now(),
              scheduledAt: Date.now() + 30 * 60000,
              pickup: (st.draft && st.draft.pickup) || null, dropoff: (st.draft && st.draft.dropoff) || null,
              fare: (st.draft && st.draft.fare) || { total: 0, classLabel: 'عادي' },
              distanceM: (st.draft && st.draft.distanceM) || 0, durationS: (st.draft && st.draft.durationS) || 0,
              code: 'S-' + String(Math.floor(Math.random() * 9000) + 1000),
              driver: null, bookedLater: true
            };
            M.save(); M.go('ride');
            M.toast(L('اتحجز بعد 30 دقيقة', 'Booked in 30 minutes'));
          });
        }
        card.setAttribute('data-avail', a.key);
      });
    }

    /* صدق الأجرة على شاشة المشوار الشغّال */
    if (ride && (ride.status === 'searching' || ride.status === 'accepted' || ride.status === 'arrived' || ride.status === 'started')) {
      var fareBox = node.querySelector('.fare');
      if (fareBox && !fareBox.querySelector('[data-fare-note]')) {
        var src = ride.source || (ride.fare && ride.fare.source) || 'estimate';
        var tot = M.fareFinal(ride.fare || {});
        var note = el('<div>' + fareNoteHtml(src, tot) + '</div>');
        fareBox.appendChild(note.firstChild);
      }
      /* تنبيه السائق الواقف */
      var stp = stoppedInfo(ride);
      if (stp && !node.querySelector('#stopAlert')) {
        var alertCard = el('<div class="status-card" id="stopAlert" style="border-color:#7a4a2f">' +
          '<div><b>' + esc(L('السائق واقف من ' + stp.mins + ' دقيقة', 'The driver has not moved for ' + stp.mins + ' minutes')) + '</b>' +
          '<small>' + esc(L('مفيش حركة على الخريطة. كلّمه، ولو مش رد استخدم زرار الطوارئ أو ابعت المشوار لحد تثق فيه.',
            'No movement on the map. Call him, and if he does not answer use the emergency button or share the ride with someone you trust.')) + '</small></div>' +
          '<div class="btn-row" style="margin-top:8px">' +
          ((ride.driver && ride.driver.phone) ? '<a class="btn soft sm" href="tel:' + esc(ride.driver.phone) + '">' + esc(L('اتصل بالسائق', 'Call the driver')) + '</a>' : '') +
          '<button class="btn danger sm" data-go="safety">' + esc(L('الطوارئ', 'Emergency')) + '</button></div></div>');
        var sheetEl = node.querySelector('#sheet') || node.querySelector('.content') || node;
        var handle = sheetEl.querySelector('.handle');
        if (handle && handle.parentNode === sheetEl) sheetEl.insertBefore(alertCard, handle.nextSibling);
        else sheetEl.insertBefore(alertCard, sheetEl.firstChild);
        alertCard.addEventListener('click', function (e) {
          var g = e.target.closest('[data-go]');
          if (g) M.go(g.getAttribute('data-go'));
        });
      }
    }
  });

  /* رحلاتي: تصدير CSV */
  wrap('history', function (node) {
    var content = node.querySelector('.content');
    if (!content || content.querySelector('#csvBtn')) return;
    var row = el('<div class="btn-row" style="margin-top:10px"><button class="btn ghost" id="csvBtn">' +
      esc(L('تصدير سجل المشاوير CSV', 'Export the trip log as CSV')) + '</button></div>');
    var foot = content.querySelector('.foot');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(row, foot);
    else content.appendChild(row);
    row.addEventListener('click', function (e) {
      if (!e.target.closest('#csvBtn')) return;
      var n = (M.state().history || []).length;
      if (!n) { M.toast(L('مفيش مشاوير تتصدّر', 'No trips to export')); return; }
      download('mashwarak-trips.csv', tripCsv());
      M.toast(L('اتنزل ملف المشاوير — ' + n + ' مشوار', 'Trip file downloaded — ' + n + ' trips'));
    });
  });

  /* الفاتورة: صورة + كود التحقق */
  wrap('invoice', function (node) {
    var ride = rideFromHash();
    if (!ride) return;
    var content = node.querySelector('.content');
    if (!content || content.querySelector('#invImg')) return;
    var tot = M.fareFinal(ride.fare || {}) + Number(ride.tip || 0);
    var code = ride.invoice ? vcode(ride.invoice, tot) : '';
    if (code) {
      var kv = el('<div class="kv" id="invCode" style="margin-top:12px"><div><span>' +
        esc(L('كود التحقق', 'Verification code')) + '</span><b dir="ltr">' + esc(code) + '</b></div>' +
        '<div><span>' + esc(L('بيتحسب من', 'Worked out from')) + '</span><b>' + esc(L('رقم الفاتورة + الإجمالي', 'the invoice number + the total')) + '</b></div></div>');
      var invCard = content.querySelector('.card.invoice');
      if (invCard) invCard.appendChild(kv);
    }
    var row = el('<div class="btn-row"><button class="btn ghost" id="invImg">' +
      esc(L('حفظ الفاتورة كصورة', 'Save the invoice as an image')) + '</button></div>');
    var btnRow = content.querySelector('.btn-row');
    if (btnRow && btnRow.parentNode) btnRow.parentNode.insertBefore(row, btnRow);
    else content.appendChild(row);
    row.addEventListener('click', function (e) {
      if (!e.target.closest('#invImg')) return;
      var img = invoiceImage(ride);
      try {
        var a = document.createElement('a');
        a.href = img.dataUrl;
        a.download = 'mashwarak-invoice-' + (ride.invoice || 'x') + '.png';
        document.body.appendChild(a); a.click();
        setTimeout(function () { a.remove(); }, 1200);
        M.toast(L('اتنزلت صورة الفاتورة', 'The invoice image downloaded'));
      } catch (er) { M.toast(L('مش قادر أحفظ الصورة', 'Could not save the image')); }
    });
  });

  /* شاشة السائق: مدخل التوثيق وملخص الشهر */
  wrap('drive', function (node) {
    var content = node.querySelector('.content');
    if (!content || content.querySelector('#drvTools')) return;
    var box = el('<div class="card" id="drvTools" style="padding:6px 8px">' +
      (M.verify ? M.verify.driverBadgeRow() : '') +
      '<button class="support-row" id="sumRow" type="button" style="text-align:right">' +
        '<span class="si">Σ</span><span style="flex:1;min-width:0"><b>' + esc(L('ملخص الشهر', 'Month summary')) + '</b>' +
        '<small>' + esc(L('مشاوير، إجمالي، عمولة، صافي', 'Trips, gross, commission, net')) + '</small></span>' +
        '<span class="pill">' + esc(L('افتح', 'Open')) + '</span></button>' +
    '</div>');
    box.addEventListener('click', function (e) {
      if (e.target.closest('#verifyRow')) { M.go('verify'); return; }
      if (e.target.closest('#sumRow')) { M.go('summary'); return; }
    });
    content.insertBefore(box, content.firstChild);
  });

  M.more = {
    vcode: vcode, fareRange: fareRange, fareNoteHtml: fareNoteHtml, availability: availability,
    stoppedInfo: stoppedInfo, seedPos: seedPos, tripCsv: tripCsv, monthSummary: monthSummary,
    summaryCsv: summaryCsv, invoiceImage: invoiceImage, download: download, toCsv: toCsv,
    STOP_ALERT_MS: STOP_ALERT_MS
  };
  M.views.summary = viewSummary;
})();
