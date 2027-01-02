/* ==========================================================
   مشوارك — لوحة التشغيل (شاشة المالك)
   محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW;
  var el = M.el, esc = M.esc, money = M.money;

  var ST = {
    searching: 'بيدوّر على سائق',
    accepted: 'السائق جاي',
    arrived: 'السائق وصل',
    started: 'المشوار شغّال',
    finished: 'خلص',
    canceled: 'اتلغى'
  };
  var LIVE = ['searching', 'accepted', 'arrived', 'started'];

  function bar() {
    return '<header class="bar"><div class="mm">MM</div>' +
      '<div class="grow"><h1>لوحة التشغيل</h1><p class="sub" data-notr>' + M.i18n.brandSub() + '</p></div>' +
      '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '</header>';
  }

  function stat(label, value, hint, cls) {
    return '<div class="ops-stat ' + (cls || '') + '"><small>' + esc(label) + '</small><b>' + value + '</b>' +
      (hint ? '<i>' + esc(hint) + '</i>' : '') + '</div>';
  }

  function viewOps() {
    var node = el('<div class="screen">' + bar() +
      '<div class="content" id="opsBody"><div class="card"><div class="empty">بنجيب أرقام التشغيل…</div></div></div>' +
      '</div>');
    var body = node.querySelector('#opsBody');
    var timer = null;

    function paint(snap) {
      if (!snap) {
        body.innerHTML = '<div class="card"><div class="empty">اللوحة محتاجة حسابات. بعد تأمين البيانات كل جهاز بيشوف مشاويره هو بس، فالأرقام العامة (كل السائقين وكل المشاوير) مش هتظهر غير لما الحسابات تتفعّل.</div></div>';
        return;
      }
      var staleBefore = Date.now() - 10 * 60 * 1000;
      var deadBefore = Date.now() - 30 * 60 * 1000;
      function lastMove(r) {
        return Math.max(new Date(r.updated_at || 0).getTime() || 0, new Date(r.created_at || 0).getTime() || 0);
      }
      var live = snap.rides.filter(function (r) {
        if (LIVE.indexOf(r.status) < 0) return false;
        /* طلب من غير سائق وعدّى 10 دقايق = راكب قفل التطبيق، مش طلب شغّال */
        if (r.status === 'searching' && lastMove(r) < staleBefore) return false;
        /* مشوار مفتوح من غير أي حركة نص ساعة = اتساب، مش شغّال */
        if (lastMove(r) < deadBefore) return false;
        return true;
      });
      var done = snap.rides.filter(function (r) { return r.status === 'finished'; });
      var gross = done.reduce(function (a, r) { return a + M.fareFinal(r.fare); }, 0);
      var extrasGross = done.reduce(function (a, r) { return a + M.extrasTotal(r.fare); }, 0);
      var commission = Math.round(Math.max(0, gross - extrasGross) * 0.15);
      var fresh = Date.now() - 3 * 60 * 1000;
      function isOnline(d) { return !!d.online && d.updated_at && new Date(d.updated_at).getTime() > fresh; }
      var online = snap.drivers.filter(isOnline);
      var searching = snap.rides.filter(function (r) { return r.status === 'searching'; });
      var stepBacks = snap.rides.filter(function (r) { return !!r.driver_cancel_reason; });
      var riderCancels = snap.rides.filter(function (r) { return r.status === 'canceled' && !r.driver_cancel_reason; });

      var html = '<div class="ops-grid">' +
        stat('طلبات شغّالة دلوقتي', String(live.length), searching.length ? searching.length + ' بيدوّر على سائق' : (live.length ? 'كلهم مع سائق' : 'مفيش طلب مستني'), live.length ? 'hot' : '') +
        stat('سائقين متاحين', String(online.length), 'من ' + snap.drivers.length + ' سائق مسجّل') +
        stat('مشاوير مكتملة (24 ساعة)', String(done.length), 'إجمالي ' + money(gross) + ' ' + M.CURRENCY + (extrasGross ? ' · منها ' + money(extrasGross) + ' مصاريف' : '')) +
        stat('عمولة مشوارك 15%', money(commission) + ' ' + M.CURRENCY, 'صافي السائقين ' + money(gross - commission) + ' ' + M.CURRENCY, 'money') +
        stat('اعتذارات السائقين (24 ساعة)', String(stepBacks.length), stepBacks.length ? 'آخر سبب: ' + (stepBacks[0].driver_cancel_reason || '—') : 'مفيش اعتذارات', stepBacks.length ? 'warn' : '') +
        stat('إلغاءات الركاب (24 ساعة)', String(riderCancels.length), riderCancels.length ? 'آخر سبب: ' + (riderCancels[0].rider_cancel_reason || 'من غير سبب') : 'مفيش إلغاءات', riderCancels.length ? 'warn' : '') +
        '</div>';

      html += '<div class="card"><h2>الطلبات الحالية</h2>' +
        (live.length ? '<div class="ops-list">' + live.map(function (r) {
          return '<div class="ops-row"><span class="pill ' + (r.status === 'searching' ? 'warn' : 'live') + '">' + esc(ST[r.status] || r.status) + '</span>' +
            '<div class="grow"><b>' + esc(r.pickup_label) + ' ← ' + esc(r.dropoff_label) + '</b>' +
            '<small>' + (r.driver_name ? esc(r.driver_name) : (r.status && r.status !== 'searching' ? 'سائق متعيّن' : 'من غير سائق')) + ' · ' + money((r.fare && r.fare.total) || 0) + ' ' + M.CURRENCY +
            (r.driver_cancel_reason ? ' · سائق اعتذر: ' + esc(r.driver_cancel_reason) : '') + '</small></div></div>';
        }).join('') + '</div>' : '<div class="empty">مفيش طلبات شغّالة دلوقتي.</div>') +
        '</div>';

      html += '<div class="card"><h2>الدعم والتواصل</h2>' +
        '<a class="sos-line" href="tel:' + esc(M.SUPPORT.phone) + '"><span class="ic">☎</span><span class="name">اتصال <span dir="ltr">' + esc(M.SUPPORT.display) + '</span></span></a>' +
        '<a class="sos-line" href="mailto:' + esc(M.SUPPORT.email) + '"><span class="ic">✉</span><span class="name">إيميل <span dir="ltr">' + esc(M.SUPPORT.email) + '</span></span></a>' +
        '</div>';
      html += '<div class="card"><h2>السائقين</h2>' +
        (snap.drivers.length ? '<div class="ops-list">' + snap.drivers.map(function (d) {
          var st = snap.stats[d.id] || { trips: 0, avg: 0 };
          var onl = isOnline(d);
          var complete = !!(d.name && d.car && d.plate);
          var verified = M.remote.isVerified(st, complete);
          var demo = String(d.name || '').indexOf('سائق مشوارك') === 0;
          return '<div class="ops-row"><span class="pill ' + (onl ? 'live' : '') + '">' + (onl ? 'متاح' : 'مش متاح') + '</span>' +
            '<div class="grow"><b>' + esc(d.name || 'سائق') + (verified ? ' <span class="cbadge">بيانات كاملة ✓</span>' : '') +
            (demo ? ' <span class="pill" style="font-size:9px">تجريبي</span>' : '') + '</b>' +
            '<small>' + esc(d.car || 'من غير عربية') + (d.plate ? ' · ' + esc(d.plate) : '') + '</small>' +
            '<small>' + st.trips + ' مشوار · تقييم ' + (st.avg ? st.avg : '—') + '</small></div></div>';
        }).join('') + '</div>' : '<div class="empty">مفيش سائقين مسجّلين.</div>') +
        '</div>';

      var u = (M.usage && M.usage()) || { opens: 0, days: {} };
      var week = [];
      for (var wi = 6; wi >= 0; wi--) {
        var wd = new Date(); wd.setDate(wd.getDate() - wi);
        var key = wd.getFullYear() + '-' + String(wd.getMonth() + 1).padStart(2, '0') + '-' + String(wd.getDate()).padStart(2, '0');
        var rec = (u.days && u.days[key]) || { rides: 0 };
        var loc = 'ar-EG';
        try { if (M.i18n && M.i18n.lang() === 'en') loc = 'en-GB'; } catch (e) {}
        week.push({ key: key, rides: Number(rec.rides) || 0, label: wd.toLocaleDateString(loc, { weekday: 'short' }) });
      }
      var maxRides = Math.max(1, Math.max.apply(null, week.map(function (w) { return w.rides; })));
      var weekRides = week.reduce(function (a, w) { return a + w.rides; }, 0);
      html += '<div class="card"><h2>استخدام التطبيق — على الجهاز ده</h2>' +
        '<div class="ops-grid">' +
          stat('مرات فتح التطبيق', String(Number(u.opens) || 0), 'من أول تثبيت') +
          stat('طلبات آخر 7 أيام', String(weekRides), 'محسوبة محليًا') +
        '</div>' +
        '<div class="ubars">' + week.map(function (w) {
          return '<div class="ubar"><i style="height:' + Math.round((w.rides / maxRides) * 44) + 'px"></i><small>' + esc(w.label) + '</small><b>' + w.rides + '</b></div>';
        }).join('') + '</div>' +
        '<p class="tiny">الأرقام دي من الجهاز نفسه — مش من السيرفر، ومفيش أي بيانات بتطلع بره.</p>' +
        '</div>';

      /* أسباب الإلغاء — من الجهاز ده بس */
      var cancels = ((M.state().reports) || []).filter(function (r) { return r && r.kind === 'cancel'; });
      var byReason = {};
      cancels.forEach(function (r) { byReason[r.reason] = (byReason[r.reason] || 0) + 1; });
      var reasons = Object.keys(byReason).sort(function (a, b) { return byReason[b] - byReason[a]; });
      html += '<div class="card"><h2>أسباب الإلغاء — على الجهاز ده</h2>' +
        (reasons.length
          ? '<div class="ops-list">' + reasons.map(function (k) {
              return '<div class="ops-row"><span class="pill warn">' + byReason[k] + '</span>' +
                '<div class="grow"><b>' + esc(k) + '</b><small>' +
                (function () {
                  var one = cancels.filter(function (r) { return r.reason === k; })[0] || {};
                  return (one.code ? '<span>آخر كود</span> <span dir="ltr">' + esc(one.code) + '</span> · ' : '') + esc(M.clock(one.at));
                })() +
                '</small></div></div>';
            }).join('') + '</div>'
          : '<div class="empty">مفيش إلغاءات متسجلة على الجهاز ده.</div>') +
        '<p class="tiny">الأسباب بتتسجل على الجهاز اللي لغى المشوار، مش على السيرفر. أول ما تبقى فيه حسابات هتتجمع في مكان واحد.</p>' +
        '</div>';

      html += '<div class="card"><h2>اعتذارات السائقين (24 ساعة)</h2>' +
        (stepBacks.length
          ? '<div class="ops-list">' + stepBacks.map(function (r) {
              return '<div class="ops-row"><span class="pill warn">' + esc(r.driver_cancel_reason || 'بدون سبب') + '</span>' +
                '<div class="grow"><b>' + esc(r.pickup_label) + ' ← ' + esc(r.dropoff_label) + '</b>' +
                '<small>' + (r.driver_name ? esc(r.driver_name) : 'من غير سائق') + ' · ' +
                (r.driver_canceled_at ? esc(M.clock(new Date(r.driver_canceled_at).getTime())) : '—') + '</small></div></div>';
            }).join('') + '</div>'
          : '<div class="empty">مفيش اعتذارات من سائقين في آخر 24 ساعة.</div>') +
        '<p class="tiny">السبب بيتسجل على السيرفر مع المشوار نفسه، فأي جهاز بيفتح اللوحة بيشوفه.</p>' +
        '</div>';

      html += '<div class="card"><h2>علامة «بيانات كاملة»</h2>' +
        '<p class="tiny">العلامة دي معناها إن بيانات السائق مكتملة (اسم + عربية + لوحة) وخلّص 3 مشاوير على الأقل وتقييمه 4.5 أو أعلى — دي مش تحقق هوية. التحقق الحقيقي (بطاقة رقم قومي + رخصة) لسه مش مبني، وعشان كده الراكب بيشوف «غير موثّق» على كارت السائق.</p>' +
        '</div>' +
        '<p class="tiny" style="text-align:center;padding:6px 0 18px">الشاشة دي للمالك — لسه من غير تسجيل دخول، وهتتقفل أول ما حسابات المستخدمين تتفعّل.</p>';

      body.innerHTML = html;
    }

    function pull() {
      M.remote.opsSnapshot().then(paint).catch(function () { paint(null); });
    }

    window.__msCleanup = function () { if (timer) { clearInterval(timer); timer = null; } };
    pull();
    timer = setInterval(pull, 10000);

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
    });
    return node;
  }

  M.views.ops = viewOps;
})();
