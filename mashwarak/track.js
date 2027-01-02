/* ==========================================================
   مشوارك — لينك متابعة المشوار لشخص تثق فيه + شاشة الأمان
   محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW;
  var el = M.el, esc = M.esc, money = M.money;

  var ST = {
    searching: 'بندوّر على سائق',
    accepted: 'السائق في الطريق ليك',
    arrived: 'السائق وصل لنقطة الركوب',
    started: 'المشوار شغّال دلوقتي',
    finished: 'المشوار خلص بالسلامة',
    canceled: 'المشوار اتلغى'
  };

  function baseUrl() { return location.origin + location.pathname; }

  /* لينك المتابعة: نفس التطبيق، صفحة قراءة فقط للمشوار ده */
  /* لينك متابعة بتوكن عشوائي، بينتهي بعد 24 ساعة، وينلغي بضغطة.
     الصفحة بتفتح لوحدها من غير التطبيق وبترجع مشوار واحد بس. */
  function baseUrlShare() {
    return location.origin + location.pathname.replace(/index\.html$/, '');
  }
  function createShareLink(ride, hours) {
    if (!ride || !ride.remoteId || !M.remote || !M.remote.createShare) return Promise.resolve('');
    return M.remote.createShare(ride.remoteId, hours || 24).then(function (tok) {
      return tok ? baseUrlShare() + 'track.html?t=' + encodeURIComponent(tok) : '';
    });
  }
  M.createShareLink = createShareLink;
  M.shareLink = function (ride) { return ''; };

  /* تحويل الرقم لصيغة دولية عشان واتساب يفتح صح */
  function normPhone(p) {
    var d = String(p || '').replace(/[^\d]/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = '20' + d.slice(1);
    else if (d.length === 10 && d.charAt(0) === '1') d = '20' + d;
    return d;
  }
  M.normPhone = normPhone;

  function trackId() {
    var h = location.hash || '';
    var i = h.indexOf('/t/');
    return i < 0 ? '' : h.slice(i + 3).split('?')[0].replace(/\/$/, '');
  }

  function bar(title, sub) {
    return '<header class="bar"><div class="mm">MM</div>' +
      '<div class="grow"><h1>' + esc(title) + '</h1><p class="sub"' + (sub === M.i18n.brandSub() ? ' data-notr' : '') + '>' + esc(sub) + '</p></div>' +
      '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '</header>';
  }

  /* ---------- نص رسالة الطوارئ / المشاركة ---------- */
  function sosText(ride, linkArg) {
    var link = linkArg || '';
    var out = ['مشوارك — محتاج مساعدة', 'أنا في مشوار ومحتاج حد يتابعني.'];
    if (ride) {
      out.push('من: ' + ride.pickup.label + ' إلى: ' + ride.dropoff.label);
      /* المحطات جزء من المسار — رسالة الطوارئ لازم توصف الطريق اللي ماشي فعلًا */
      var stopsTxt = (ride.stops || []).filter(Boolean).map(function (sp, i) { return (i + 1) + '. ' + (sp.label || ''); }).join(' · ');
      if (stopsTxt) out.push('محطات في الطريق: ' + stopsTxt);
      if (ride.driver && ride.driver.name && ride.driver.name !== 'سائق مشوارك') {
        out.push('السائق: ' + ride.driver.name +
          (ride.driver.car ? ' — ' + ride.driver.car : '') +
          (ride.driver.plate ? ' — لوحة ' + ride.driver.plate : ''));
      }
      if (link) out.push('تابع المشوار مباشرة: ' + link);
    }
    return out.join('\n');
  }
  M.sosText = sosText;

  /* ---------- صفحة متابعة المشوار ---------- */
  var tk = { row: null, map: null, car: null, path: null, unwatch: null, poll: null, ago: null, at: 0, done: false };

  function stopTrack() {
    if (tk.unwatch) { try { tk.unwatch(); } catch (e) {} tk.unwatch = null; }
    if (tk.poll) { clearInterval(tk.poll); tk.poll = null; }
    if (tk.ago) { clearInterval(tk.ago); tk.ago = null; }
    tk.map = null; tk.car = null; tk.path = null; tk.row = null; tk.done = false;
  }

  function fmtAgo(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    if (s < 6) return 'تحديث لحظي';
    if (s < 60) return 'آخر تحديث قبل ' + s + ' ثانية';
    return 'آخر تحديث قبل ' + Math.round(s / 60) + ' دقيقة';
  }

  function viewTrack() {
    var id = trackId();
    var node = el('<div class="screen">' + bar('متابعة مشوار', M.i18n.brandSub()) +
      '<div class="content" id="tkBody"></div>' +
      '<div class="owner-foot"><b>محمد ماجد، مالك ومطوّر</b><small dir="ltr">ENG/ MOHAMED MAGED &middot; OWNER &amp; DEVELOPER</small></div>' +
      '</div>');
    var body = node.querySelector('#tkBody');

    stopTrack();

    function fail(msg) {
      body.innerHTML = '<div class="card"><div class="empty">' + esc(msg) + '</div></div>' +
        '<button class="btn ghost" data-go="home" style="margin-top:10px">افتح مشوارك</button>';
    }

    if (!id) { fail('اللينك ناقص. اطلب من صاحب المشوار يبعتهولك تاني.'); return node; }
    if (!M.remote || !M.remote.enabled()) { fail('المتابعة المباشرة محتاجة إنترنت واتصال بالسيرفر.'); return node; }

    body.innerHTML = '<div class="card"><div class="empty">بنجيب بيانات المشوار…</div></div>';

    function skeleton() {
      body.innerHTML =
        '<div class="tk-head">' +
          '<span class="pill live"><span class="dot pulse"></span><b id="tkStatus">…</b></span>' +
          '<span class="tk-ago" id="tkAgo">…</span>' +
        '</div>' +
        '<div class="tk-stale" id="tkStale" style="display:none"></div>' +
        '<div class="mapwrap tk-mapwrap"><div id="map"></div></div>' +
        '<div class="live-row">' +
          '<div class="live-box"><small>المسافة الباقية</small><b id="tkDist">—</b></div>' +
          '<div class="live-box"><small>الوصول المتوقع</small><b id="tkEta">—</b></div>' +
          '<div class="live-box"><small>الأجرة</small><b id="tkFare">—</b></div>' +
        '</div>' +
        '<div class="card" id="tkDrvCard"><h2>السائق</h2><div id="tkDrv"><div class="empty">لسه مفيش سائق قبل المشوار.</div></div></div>' +
        '<div class="card"><h2>المسار</h2><div class="route-line" id="tkRoute"></div></div>' +
        '<p class="tiny">اللينك ده بيعرض المشوار بس: الطريق والسائق وموقعه. مفيش فيه أرقام تليفونات ولا بيانات حساب.</p>';

      var mapNode = body.querySelector('#map');
      if (!mapNode || !window.L) return;
      var r = tk.row;
      var center = r && r.pickup_lat ? { lat: r.pickup_lat, lng: r.pickup_lng } : M.CAIRO;
      tk.map = M.mountMap(mapNode, center, 13);
      if (!tk.map) return;

      var p = { lat: r.pickup_lat, lng: r.pickup_lng };
      var d = { lat: r.dropoff_lat, lng: r.dropoff_lng };
      L.marker([p.lat, p.lng], { icon: M.pinIcon('pick') }).addTo(tk.map);
      L.marker([d.lat, d.lng], { icon: M.pinIcon('dest') }).addTo(tk.map);
      var passedN = (r.status === 'started') ? (r.stop_idx || 0) : 0;
      (r.stops || []).forEach(function (sp, i) {
        if (!sp) return;
        var passed = i < passedN;
        L.marker([sp.lat, sp.lng], {
          icon: L.divIcon({ className: '', html: '<div class="stop-marker' + (passed ? ' passed' : '') + '">' + (passed ? '✓' : (i + 1)) + '</div>', iconSize: [22, 22], iconAnchor: [11, 11] })
        }).addTo(tk.map);
      });
      tk.stopCount = (r.stops || []).length;
      tk.stopIdx = passedN;
      try { tk.map.fitBounds(L.latLngBounds([[p.lat, p.lng], [d.lat, d.lng]]), { padding: [40, 40], maxZoom: 15, animate: false }); } catch (e) {}

      M.fetchRoute(p, d).then(function (route) {
        if (!tk.map || !route || !route.geo) return;
        tk.path = L.polyline(route.geo.map(function (c) { return [c[1], c[0]]; }),
          { color: '#22d3a6', weight: 5, opacity: .85, lineJoin: 'round' }).addTo(tk.map);
      });
    }

    function paintDriver(r) {
      var box = body.querySelector('#tkDrv');
      if (!box) return;
      if (!r.driver_name && !r.driver_car && !r.driver_plate) {
        box.innerHTML = '<div class="empty">لسه مفيش سائق قبل المشوار.</div>';
        return;
      }
      box.innerHTML = '<div class="driver-card" style="margin:0">' +
        '<div class="avatar">' + esc(String(r.driver_name || 'س').trim().charAt(0)) + '</div>' +
        '<div class="info"><b>' + esc(r.driver_name || 'سائق مشوارك') + ' <span class="badge-demo" id="tkBadge">تجريبي</span></b>' +
        '<small>' + esc(r.driver_car || '—') + (r.driver_plate ? ' · ' + esc(r.driver_plate) : '') + '</small>' +
        '<small>' + esc((r.fare && r.fare.classLabel) || 'عادي') + '</small></div>' +
        '<div class="plate">' + esc(r.driver_plate || '—') + '</div></div>';
    }

    function paintRoute(r) {
      var box = body.querySelector('#tkRoute');
      if (!box) return;
      var rows = '<div class="row"><div class="rail"><span class="dotmark"></span><span class="ln"></span></div>' +
        '<div class="txt"><small>الركوب</small><b>' + esc(r.pickup_label) + '</b></div></div>';
      var passedR = (r.status === 'started') ? (r.stop_idx || 0) : 0;
      (r.stops || []).forEach(function (sp, i) {
        var passed = i < passedR;
        rows += '<div class="row" style="opacity:' + (passed ? '.5' : '1') + '"><div class="rail"><span class="dotmark stop"></span><span class="ln"></span></div>' +
          '<div class="txt"><small>محطة ' + (i + 1) + (passed ? ' ✓' : '') + '</small><b>' + esc(sp.label) + '</b></div></div>';
      });
      rows += '<div class="row"><div class="rail"><span class="dotmark dest"></span></div>' +
        '<div class="txt"><small>الوصول</small><b>' + esc(r.dropoff_label) + '</b></div></div>';
      box.innerHTML = rows;
    }

    function paintLive(r) {
      var pos = r.driver_lat && r.driver_lng ? { lat: r.driver_lat, lng: r.driver_lng } : null;
      var target = r.status === 'started' ? { lat: r.dropoff_lat, lng: r.dropoff_lng } : { lat: r.pickup_lat, lng: r.pickup_lng };
      var dist = body.querySelector('#tkDist'), eta = body.querySelector('#tkEta');
      var stale = body.querySelector('#tkStale');
      if (pos) {
        var m = M.haversine(pos, target);
        /* الوقت المتوقع: تقدير بسرعة 25 كم/س + الساعة اللي هيوصل فيها فعليًا */
        var mins = Math.max(1, Math.round((m / 1000 / 25) * 60));
        if (dist) dist.textContent = M.kmText(m) + ' كم';
        if (eta) eta.textContent = M.clock(Date.now() + mins * 60000) + ' · ' + M.minText(mins * 60) + ' دقيقة';
        if (tk.map) {
          if (!tk.car) tk.car = L.marker([pos.lat, pos.lng], { icon: M.carIcon(), zIndexOffset: 600 }).addTo(tk.map);
          else tk.car.setLatLng([pos.lat, pos.lng]);
        }
        /* آخر مرة موقع السائق اتغيّر فعليًا */
        var key = pos.lat.toFixed(4) + ',' + pos.lng.toFixed(4);
        if (key !== tk.posKey) { tk.posKey = key; tk.posAt = Date.now(); }
        if (stale && tk.posAt && Date.now() - tk.posAt > 90000) {
          stale.style.display = '';
          stale.textContent = M.i18n.t('موقع السائق مش بيتحدّث من ' + fmtAgo(Date.now() - tk.posAt) + ' — يمكن النت عنده ضعيف، والساعة اللي فوق تقدير.');
        } else if (stale) { stale.style.display = 'none'; }
      } else {
        if (dist) dist.textContent = '—';
        if (eta) eta.textContent = '—';
        if (stale) stale.style.display = 'none';
      }
      var fare = body.querySelector('#tkFare');
      if (fare) fare.textContent = r.fare && r.fare.total ? money(r.fare.total) + ' ' + M.CURRENCY : '—';
      var st = body.querySelector('#tkStatus');
      if (st) st.textContent = ST[r.status] || 'متابعة المشوار';
    }

    function paint(r) {
      if (!r) { fail('اللينك مش صالح — يمكن المشوار اتشال أو اللينك ناقص.'); return; }
      tk.row = r;
      if (!tk.map) { skeleton(); }
      paintDriver(r);
      paintRoute(r);
      paintLive(r);
      /* محطة اتضافت أو اتعدّت بعد ما الخريطة اترسمت — نعيد رسم العلامات */
      if (tk.map && (tk.stopCount !== (r.stops || []).length || tk.stopIdx !== ((r.status === 'started') ? (r.stop_idx || 0) : 0))) {
        try { tk.map.eachLayer(function (ly) { if (ly && ly.options && ly.options.icon && ly.options.icon.options && String(ly.options.icon.options.html || '').indexOf('stop-marker') >= 0) tk.map.removeLayer(ly); }); } catch (e) {}
        var passedX = (r.status === 'started') ? (r.stop_idx || 0) : 0;
        (r.stops || []).forEach(function (sp, i) {
          if (!sp) return;
          var passed = i < passedX;
          L.marker([sp.lat, sp.lng], {
            icon: L.divIcon({ className: '', html: '<div class="stop-marker' + (passed ? ' passed' : '') + '">' + (passed ? '✓' : (i + 1)) + '</div>', iconSize: [22, 22], iconAnchor: [11, 11] })
          }).addTo(tk.map);
        });
        tk.stopCount = (r.stops || []).length;
        tk.stopIdx = passedX;
      }
      if (r.driver_id && !tk.ver && M.remote && M.remote.enabled()) {
        M.remote.driverStats(r.driver_id).then(function (st) {
          var ok = M.remote.isVerified(st, !!(r.driver_name && r.driver_car && r.driver_plate));
          tk.ver = ok;
          var b = document.getElementById('tkBadge');
          if (ok && b) { b.className = 'cbadge'; b.textContent = M.i18n.t('موثّق ✓'); b.title = M.i18n.t(st.trips + ' مشوار · تقييم ' + st.avg); }
        });
      }
      tk.at = Date.now();
      var ago = body.querySelector('#tkAgo');
      if (ago) ago.textContent = fmtAgo(0);
      if ((r.status === 'finished' || r.status === 'canceled') && !tk.done) {
        tk.done = true;
        if (tk.poll) { clearInterval(tk.poll); tk.poll = null; }
        var head = body.querySelector('.tk-head');
        if (head) {
          var note = el('<div class="status-card" style="margin-bottom:10px;' + (r.status === 'canceled' ? 'border-color:#6b2b2b' : 'border-color:#2f5a4e') + '">' +
            '<div class="okmark">' + (r.status === 'canceled' ? '✕' : '✓') + '</div><div><b>' +
            (r.status === 'canceled' ? 'المشوار اتلغى' : 'وصل بالسلامة') + '</b><small>' +
            esc(r.dropoff_label) + (r.finished_at ? ' · ' + esc(M.clock(new Date(r.finished_at).getTime())) : '') + '</small></div></div>');
          body.insertBefore(note, head);
        }
      }
    }

    function pull() {
      M.remote.getRide(id).then(function (r) {
        if (M.currentRoute().indexOf('t/') !== 0) return;
        paint(r);
      });
    }

    window.__msCleanup = stopTrack;
    pull();
    tk.poll = setInterval(pull, 8000);
    tk.ago = setInterval(function () {
      var a = body.querySelector('#tkAgo');
      if (a && tk.at) a.textContent = fmtAgo(Date.now() - tk.at);
    }, 1000);
    tk.unwatch = M.remote.watchRide(id, function (row) {
      if (M.currentRoute().indexOf('t/') !== 0) return;
      paint(row);
    });
    return node;
  }

  /* ---------- شاشة الأمان وجهة اتصال الطوارئ ---------- */
  function viewSafety() {
    var s = M.state();
    var em = s.emergency || {};
    var node = el('<div class="screen">' + bar('الأمان والطوارئ', 'جهة الاتصال وزر الطوارئ') +
      '<div class="content">' +
        '<div class="card">' +
          '<h2>جهة اتصال الطوارئ</h2>' +
          '<p class="tiny">لما تدوس «طوارئ» وانت في مشوار، التطبيق بيجهّز رسالة فيها لينك متابعة مشوارك ويفتحها على واتساب أو الرسايل للرقم ده. التطبيق مش بيبعت حاجة لوحده.</p>' +
          '<div class="setting"><label>الاسم<small>اللي هيظهرلك في زرار الطوارئ</small></label><input id="emName" value="' + esc(em.name || '') + '" placeholder="مثلاً: ماما"></div>' +
          '<div class="setting"><label>رقم الموبايل<small>مصري أو دولي — بيتظبط لوحده</small></label><input id="emPhone" dir="ltr" inputmode="tel" value="' + esc(em.phone || '') + '" placeholder="01xxxxxxxxx"></div>' +
          '<button class="btn" id="saveEm" style="margin-top:8px">حفظ جهة الاتصال</button>' +
          (em.phone ? '<p class="tiny" style="margin-top:8px">محفوظة: <b>' + esc(em.name || 'جهة الاتصال') + '</b> — <span dir="ltr">' + esc('+' + normPhone(em.phone)) + '</span></p>' : '') +
        '</div>' +
        '<div class="card"><h2>العرض والوصول</h2>' +
          '<p class="tiny">كبر الخط لو بتقرأ من بعيد، أو شغّل تباين أعلى لو الشاشة بتتعب عينك في الشمس.</p>' +
          '<div class="chips" id="txtChips" style="display:flex;gap:7px;margin-top:10px">' +
            [['md', 'خط عادي'], ['lg', 'خط كبير'], ['xl', 'خط أكبر']].map(function (o) {
              var on = ((s.ui || {}).text || 'md') === o[0];
              return '<button class="chip ' + (on ? 'on' : '') + '" data-text="' + o[0] + '">' + o[1] + '</button>';
            }).join('') +
          '</div>' +
          '<button class="sos-line" id="hcToggle" style="margin-top:10px"><span class="ic">◐</span>' +
            '<span class="name">تباين أعلى — ' + ((s.ui || {}).hc ? 'شغّال' : 'مقفول') + '</span></button>' +
        '</div>' +
        '<div class="card"><h2>نسخة احتياطية</h2>' +
          '<p class="tiny">بياناتك (المشاوير، الأماكن المحفوظة، جهة اتصال الطوارئ، البلاغات) محفوظة على الجهاز ده. نزّل نسخة تحتفظ بيها، أو رجّعها على موبايل تاني.</p>' +
          '<div class="btn-row" style="margin-top:10px">' +
            '<button class="btn ghost" id="bkExport">نزّل نسخة</button>' +
            '<button class="btn" id="bkImport">استرجاع من ملف</button>' +
          '</div>' +
          '<input type="file" id="bkFile" accept="application/json,.json" style="display:none">' +
        '</div>' +
        '<div class="card"><h2>أرقام الطوارئ في مصر</h2>' +
          '<a class="sos-line" href="tel:122"><span class="ic" style="color:#ff6b6b">☎</span><span class="name">الشرطة — 122</span></a>' +
          '<a class="sos-line" href="tel:123"><span class="ic" style="color:#ffd166">☎</span><span class="name">الإسعاف — 123</span></a>' +
          '<a class="sos-line" href="tel:180"><span class="ic">☎</span><span class="name">المطافئ — 180</span></a>' +
        '</div>' +
        (function () {
          var reps = (M.state().reports || []).slice(0, 6);
          if (!reps.length) return '';
          return '<div class="card"><h2>بلاغاتي</h2><div class="ops-list">' + reps.map(function (r) {
            return '<div class="ops-row"><span class="pill">' + (r.role === 'driver' ? 'سائق' : 'راكب') + '</span>' +
              '<div class="grow"><b>' + esc(r.reason) + '</b><small>' + esc(M.dayText(r.at)) + ' · ' + esc(M.clock(r.at)) +
              (r.note ? ' · ' + esc(r.note).slice(0, 40) : '') + '</small></div></div>';
          }).join('') + '</div></div>';
        })() +
        '<div class="card"><h2>الدعم</h2>' +
          '<a class="sos-line" href="tel:' + esc(M.SUPPORT.phone) + '"><span class="ic">☎</span><span class="name">' + esc(M.SUPPORT.name) + ' — الدعم <span dir="ltr">' + esc(M.SUPPORT.local) + '</span></span></a>' +
          '<a class="sos-line" href="mailto:' + esc(M.SUPPORT.email) + '"><span class="ic">✉</span><span class="name">الإيميل <span dir="ltr">' + esc(M.SUPPORT.email) + '</span></span></a>' +
        '</div>' +
      '</div></div>');

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }

      var tx = e.target.closest('[data-text]');
      if (tx) {
        var st0 = M.state();
        st0.ui = st0.ui || { text: 'md', hc: false };
        st0.ui.text = tx.getAttribute('data-text');
        M.save(); M.applyUI(); M.render();
        return;
      }
      if (e.target.closest('#hcToggle')) {
        var st1 = M.state();
        st1.ui = st1.ui || { text: 'md', hc: false };
        st1.ui.hc = !st1.ui.hc;
        M.save(); M.applyUI(); M.render();
        M.toast(st1.ui.hc ? 'تباين أعلى شغّال' : 'رجعنا للوضع العادي');
        return;
      }
      if (e.target.closest('#bkExport')) {
        var data = JSON.stringify(M.state(), null, 2);
        var blob = new Blob([data], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'mashwarak-backup-' + M.todayISO() + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        M.toast('نزّلنا نسخة من بياناتك');
        return;
      }
      if (e.target.closest('#bkImport')) {
        var f = node.querySelector('#bkFile');
        if (f) f.click();
        return;
      }
      if (e.target.closest('#saveEm')) {
        var n = (node.querySelector('#emName') || {}).value || '';
        var p = (node.querySelector('#emPhone') || {}).value || '';
        if (!normPhone(p) || normPhone(p).length < 9) { M.toast('اكتب رقم موبايل صح'); return; }
        var st = M.state();
        st.emergency = { name: n.trim() || 'جهة اتصال الطوارئ', phone: p.trim() };
        M.save();
        M.toast('اتحفظت جهة الاتصال');
        M.render();
      }
    });
    var fileInput = node.querySelector('#bkFile');
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var incoming = JSON.parse(String(reader.result || '{}'));
            if (!incoming || typeof incoming !== 'object' || (!incoming.history && !incoming.savedPlaces && !incoming.wallet)) {
              M.toast('الملف ده مش نسخة من مشوارك');
              return;
            }
            var st = M.state();
            ['history', 'savedPlaces', 'wallet', 'emergency', 'reports', 'ui', 'rider'].forEach(function (k) {
              if (incoming[k] !== undefined) st[k] = incoming[k];
            });
            M.save(); M.applyUI(); M.render();
            M.toast('تم الاسترجاع — ' + ((st.history || []).length) + ' مشوار في السجل');
          } catch (err) {
            M.toast('مقدرناش نقرا الملف');
          }
        };
        reader.readAsText(file);
      });
    }

    return node;
  }

  M.views.track = viewTrack;
  M.views.safety = viewSafety;
})();
