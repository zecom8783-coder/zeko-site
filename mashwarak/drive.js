/* مشوارك — شاشة السائق */
(function () {
  'use strict';
  var M = window.MSW;
  var el = M.el, esc = M.esc, money = M.money;

  /* العنوان الفرعي بيقول الحالة الحقيقية: في مشوار ولا مستني طلبات */
  function subtitle(s) {
    var r = s.ride;
    if (r && r.status === 'accepted') return 'في طريقي لنقطة الركوب';
    if (r && r.status === 'arrived') return 'وصلت — مستني الراكب يركب';
    if (r && r.status === 'started') return 'مشوار شغّال دلوقتي';
    if (s.driver.breakUntil && s.driver.breakUntil > Date.now()) return 'في بريك';
    return s.driver.online ? 'متاح — مستني طلبات' : 'مش متاح دلوقتي';
  }

  function header() {
    var s = M.state();
    return '<header class="bar">' +
      '<div class="mm">MM</div>' +
      '<div class="grow"><h1>أنا سائق</h1><p class="sub">' + subtitle(s) + '</p></div>' +
      '<button class="icon-btn" data-go="history" aria-label="السجل"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg></button>' +
      '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '</header>';
  }

  function weekStats(s, fromDaysAgo, toDaysAgo) {
    var now = Date.now(), a = now - fromDaysAgo * 86400000, b = now - toDaysAgo * 86400000;
    var list = (s.history || []).filter(function (r) {
      var t = Number(r.finishedAt || r.createdAt || 0);
      return t >= a && t < b;
    });
    var total = list.reduce(function (x, r) { return x + M.fareFinal(r.fare); }, 0);
    return { trips: list.length, total: total, avg: list.length ? Math.round(total / list.length) : 0 };
  }

  function weeklyCard(s) {
    var now = weekStats(s, 7, 0), prev = weekStats(s, 14, 7);
    function delta(a, b) {
      if (!b) return a ? 'جديد' : '—';
      var d = Math.round(((a - b) / b) * 100);
      return (d > 0 ? '+' : '') + d + '%';
    }
    return '<div class="card"><h2>الأسبوع ده مقابل اللي فات</h2>' +
      '<div class="earn">' +
        '<div class="box"><b>' + money(now.total) + '</b><small>كسبت آخر 7 أيام</small></div>' +
        '<div class="box"><b>' + now.trips + '</b><small>مشاوير آخر 7 أيام</small></div>' +
      '</div>' +
      '<div class="lines" style="margin-top:10px;padding-top:10px;border-top:1px dashed #2b4257;display:grid;gap:6px">' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>الأسبوع اللي فات</span><b>' + money(prev.total) + ' ' + esc(M.CURRENCY) + ' · ' + prev.trips + ' مشوار</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>التغيير في الأرباح</span><b>' + delta(now.total, prev.total) + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>متوسط المشوار (7 أيام)</span><b>' + money(now.avg) + ' ' + esc(M.CURRENCY) + '</b></div>' +
      '</div></div>';
  }

  function ratingsCard(s) {
    var rated = (s.history || []).filter(function (r) { return Number(r.rating) >= 1; });
    var counts = [0, 0, 0, 0, 0];
    rated.forEach(function (r) { var n = Math.min(5, Math.max(1, Math.round(Number(r.rating)))); counts[n - 1] += 1; });
    var avg = rated.length ? (rated.reduce(function (a, r) { return a + Number(r.rating); }, 0) / rated.length) : 0;
    var max = Math.max(1, Math.max.apply(null, counts));
    var comments = (s.history || []).filter(function (r) { return r.comment || r.note; }).slice(-5).reverse();
    return '<div class="card"><h2>تقييمات الركاب</h2>' +
      '<div class="lines" style="display:grid;gap:6px">' +
        [5, 4, 3, 2, 1].map(function (n) {
          var c = counts[n - 1];
          return '<div class="rate-row"><span>' + n + ' ★</span><i style="width:' + Math.round((c / max) * 100) + '%"></i><b>' + c + '</b></div>';
        }).join('') +
      '</div>' +
      '<p class="tiny" style="margin-top:10px">' + (rated.length ? 'متوسط ' + avg.toFixed(1) + ' من ' + rated.length + ' تقييم' : 'لسه مفيش تقييمات — التقييمات بتيجي من الركاب بعد كل مشوار.') + '</p>' +
      (comments.length ? '<div class="hist" style="margin-top:8px">' + comments.map(function (r) {
        return '<div class="item"><div class="ic">★</div><div class="info"><b>' + esc(String(r.comment || r.note).slice(0, 90)) + '</b><small>' + esc(M.dayText(r.finishedAt || r.createdAt)) + ' · ' + (Number(r.rating) || 0) + ' ★</small></div></div>';
      }).join('') + '</div>' : '') +
    '</div>';
  }

  /* أدائي: نسبة القبول والإلغاء على الجهاز ده */
  function perfCard(s) {
    var st = s.driver.stats || {};
    var offers = st.offers || 0, acc = st.accepted || 0, rej = st.rejected || 0;
    var rate = offers ? Math.round((acc / offers) * 100) : 0;
    var known = acc + rej > 0;
    return '<div class="card" style="margin-top:10px">' +
      '<h2>أدائي على الجهاز ده</h2>' +
      '<div class="earn">' +
        '<div class="box"><b>' + (known ? rate + '%' : '—') + '</b><small>نسبة القبول</small></div>' +
        '<div class="box"><b>' + offers + '</b><small>' + (M.i18n.en() ? (offers === 1 ? 'Request received' : 'Requests received') : 'طلبات وصلتلك') + '</small></div>' +
      '</div>' +
      '<div class="lines" style="margin-top:10px;padding-top:10px;border-top:1px dashed #2b4257;display:grid;gap:6px">' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>قبلتها</span><b>' + acc + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>رفضتها</span><b>' + rej + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>اعتذرت بعد القبول</span><b>' + (st.canceled || 0) + '</b></div>' +
      '</div>' +
      '<p class="tiny" style="margin-top:8px">الأرقام دي من الطلبات اللي وصلت للتطبيق على الجهاز ده. لما الحسابات تتفعّل هتتجمع على السيرفر لكل السائقين.</p>' +
    '</div>';
  }

  function earnings(s) {
    var today = s.driver.today;
    var list = s.history.filter(function (r) {
      return new Date(r.finishedAt || r.createdAt).toDateString() === new Date().toDateString();
    });
    var avg = list.length ? Math.round(today.total / list.length) : 0;
    /* المصاريف الإضافية (كوبري/انتظار) بتروح للسائق كاملة، والعمولة على الأجرة بس */
    var extrasToday = list.reduce(function (a, r) { return a + M.extrasTotal(r.fare); }, 0);
    var tipToday = list.reduce(function (a, r) { return a + Number(r.tip || 0); }, 0);
    var fareToday = Math.max(0, today.total - extrasToday - tipToday);
    var commissionToday = Math.round(fareToday * 0.15);
    var netToday = fareToday - commissionToday + extrasToday + tipToday;
    return '<div class="card" style="margin-top:0">' +
      '<h2>لوحة أرباح النهارده</h2>' +
      '<div class="earn">' +
        '<div class="box"><b>' + money(today.total) + '</b><small>كسبت النهارده (' + esc(M.CURRENCY) + ')</small></div>' +
        '<div class="box"><b>' + today.trips + '</b><small>' + (M.i18n.en() ? (today.trips === 1 ? 'Trip' : 'Trips') : 'عدد المشاوير') + '</small></div>' +
      '</div>' +
      '<div class="lines" style="margin-top:10px;padding-top:10px;border-top:1px dashed #2b4257;display:grid;gap:6px">' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>متوسط المشوار</span><b>' + money(avg) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>أرباح مسجّلة على السيرفر</span><b id="srvEarn">—</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>حالة المحفظة</span><b>' + (s.driver.online ? 'شغّال' : 'واقف') + '</b></div>' +
      '</div>' +
      '<div class="lines" style="margin-top:8px;padding-top:10px;border-top:1px dashed #2b4257;display:grid;gap:6px">' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>الكاش اللي معاك النهارده</span><b>' + money(today.total) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        (extrasToday ? '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#ffd166"><span>مصاريف إضافية محصّلة (كوبري/انتظار)</span><b>' + money(extrasToday) + ' ' + esc(M.CURRENCY) + '</b></div>' : '') +
        (tipToday ? '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#ffd166"><span>بقشيش من الركاب</span><b>' + money(tipToday) + ' ' + esc(M.CURRENCY) + '</b></div>' : '') +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da"><span>عمولة مشوارك 15% (على الأجرة بس)</span><b>' + money(commissionToday) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--accent)"><span>صافي اللي يفضل معاك</span><b>' + money(netToday) + ' ' + esc(M.CURRENCY) + '</b></div>' +
      '</div>' +
      '<p class="tiny" style="margin-top:8px">الأرقام دي حساب توضيحي للأرباح. في النسخة التجريبية مفيش فلوس بتتحول ولا عمولة بتتخصم فعليًا — الدفع كاش بينك وبين الراكب.</p>' +
      perfCard(s) +
      weeklyCard(s) +
      ratingsCard(s) +
      (list.length ? '<div class="hist" style="margin-top:12px">' + list.slice().reverse().slice(0, 4).map(function (r) {
        return '<div class="item"><div class="ic">✓</div><div class="info"><b>' + esc(r.dropoff.label) + '</b>' +
          '<small>' + esc(M.clock(r.finishedAt)) + ' · ' + esc(M.kmText(r.distanceM)) + ' كم</small></div>' +
          '<div class="amount">' + money(M.fareFinal(r.fare)) + '</div></div>';
      }).join('') + '</div>' : '<div class="empty-card" style="margin-top:10px;padding:20px 16px"><div class="ec-ic" style="width:42px;height:42px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9a2 2 0 011.9 1.3L20 13v4H4z"/><circle cx="8" cy="13.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="13.5" r="1.1" fill="currentColor" stroke="none"/></svg></div><b>لسه مفيش مشاوير مكتملة النهارده</b><p>أول مشوار تكمله هيظهر هنا بأجره ومسافته.</p></div>') +
      '<p class="foot">الأرباح دي محسوبة من المشاوير اللي خلصتها في التطبيق على الجهاز ده.</p>' +
      '</div>';
  }

  /* ---------- بريك مؤقت ---------- */
  function onBreak(s) { return (s.driver.breakUntil || 0) > Date.now(); }
  function breakRow(s) {
    if (onBreak(s)) {
      var mins = Math.max(1, Math.round((s.driver.breakUntil - Date.now()) / 60000));
      return '<div class="break-row on"><div class="grow"><b>في بريك — فاضل ' + mins + ' دقيقة</b><small>الطلبات مقفولة وهترجع متاح لوحدك</small></div>' +
        '<button class="btn ghost sm" id="breakEnd">رجعت</button></div>';
    }
    return '<div class="break-row"><div class="grow"><b>محتاج بريك؟</b><small>اقفل الطلبات مؤقتًا</small></div>' +
      '<div class="chips" style="display:flex;gap:6px">' +
        '<button class="chip" data-break="15">١٥ د</button>' +
        '<button class="chip" data-break="30">٣٠ د</button>' +
        '<button class="chip" data-break="60">ساعة</button>' +
      '</div></div>';
  }

  /* ---------- فلتر فئات العربية للسائق ---------- */
  /* بيانات الراكب اللي بتظهر للسائق قبل القبول — متخزنة عشان الكارت مايفضلش «بنجيب…» */
  var riderCache = {}, riderPending = {};
  function riderLine(key) {
    if (!key) return '';
    var v = riderCache[key];
    if (v === undefined) return 'بنجيب بيانات الراكب…';
    if (v === null) return 'مش قادرين نجيب بيانات الراكب دلوقتي';
    if (!v.trips) return 'راكب جديد على مشوارك';
    return (v.avg ? 'تقييم الراكب ★ ' + v.avg : 'لسه من غير تقييم') + ' · ' + v.trips + ' مشوار';
  }
  function loadRider(key) {
    if (!key || riderCache[key] !== undefined || riderPending[key]) return;
    if (!M.remote || !M.remote.enabled()) { riderCache[key] = null; return; }
    riderPending[key] = true;
    /* key هنا رقم المشوار — الدالة على السيرفر بتجيب مفتاح الراكب من غير ما تكشفه */
    (M.remote.riderStatsForRide || M.remote.riderStats)(key).then(function (st) {
      riderPending[key] = false;
      riderCache[key] = st;
      try { M.render(true); } catch (e) {}
    });
  }

  function acceptsClass(s, row) {
    var key = (row.fare && row.fare.classKey) || row.class_key || 'normal';
    return (s.driver.classes || {})[key] !== false;
  }
  function openCount(s) {
    return (s.openRides || []).filter(function (r) { return acceptsClass(s, r); }).length;
  }

  function sheet(s, ride) {
    var html = '<div class="handle"></div>';

    if (ride && ride.status === 'canceled') {
      return html +
        '<div class="status-card" style="border-color:#5a2f2f"><div class="okmark" style="background:#3a1d1d;color:#ff8f8f">✕</div>' +
        '<div><b>الراكب ألغى المشوار</b><small>' + (ride.riderCancelReason ? 'السبب: ' + esc(ride.riderCancelReason) : 'من غير سبب مسجّل') + '</small></div></div>' +
        '<button class="btn" id="nextRide" style="margin-top:10px">تمام</button>';
    }

    if (ride && ride.status === 'finished') {
      return html +
        '<div class="status-card" style="border-color:#2f5a4e"><div class="okmark">✓</div>' +
        '<div><b>خلصت المشوار</b><small>' + esc(ride.dropoff.label) + ' · ' + money(M.fareFinal(ride.fare)) + ' ' + esc(M.CURRENCY) + ' · ' + (ride.paid === 'wallet' ? 'دفع محفظة' : 'كاش') + '</small></div></div>' +
        (ride.tip ? '<div class="status-card" style="border-color:#5a4a2f;margin-top:8px"><div class="okmark" style="background:#3a2f1d;color:#ffd166">★</div>' +
          '<div><b>بقشيش من الراكب</b><small>' + money(ride.tip) + ' ' + esc(M.CURRENCY) + ' كاش</small></div></div>' : '') +
        '<div class="card" style="margin-top:10px"><h2 style="text-align:center;font-size:13px">قيّم الراكب</h2>' +
        '<div class="stars" id="rateRider">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<button data-rstar="' + n + '" class="' + (ride.riderRating && n <= ride.riderRating ? 'on' : '') + '">★</button>';
        }).join('') + '</div></div>' +
        (ride.riderRatingUnsynced ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>تقييمك للراكب ما وصلش للسيرفر</b><small>اتسجل على جهازك بس. جرّب تبعته تاني.</small></div></div>' +
          '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryRiderRatingBtn">جرّب التقييم تاني</button></div>' : '') +
        '<div class="btn-row" style="margin-top:10px"><button class="btn ghost" data-invoice="' + esc(ride.id) + '">الفاتورة</button>' +
        '<button class="btn" id="nextRide">جاهز لمشوار جديد</button></div>';
    }

    if (ride && (ride.status === 'accepted' || ride.status === 'arrived' || ride.status === 'started')) {
      var label = ride.status === 'accepted' ? 'روح لنقطة الركوب' : (ride.status === 'arrived' ? 'مستني الراكب يركب' : 'المشوار شغّال');
      var btn = ride.status === 'accepted' ? '<button class="btn" id="arrivedBtn">وصلت لنقطة الركوب</button>'
        : ride.status === 'arrived' ? '<button class="btn" id="startBtn">بدأت المشوار</button>'
        : '<button class="btn" id="finishBtn">إنهاء المشوار</button>';
      return html +
        '<div class="status-card"><div class="spin"></div><div><b>' + label + '</b><small id="dEta">' + eta(ride) + '</small></div></div>' +
        (ride.extrasUnsynced && ride.extrasUnsynced.length ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>المصاريف الإضافية ما وصلتش للسيرفر</b><small>الراكب لسه شايف الأجرة القديمة من غير المصاريف دي. جرّب تاني.</small></div></div>' +
          '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryExtrasBtn">جرّب المصاريف تاني</button></div>' : '') +
        (ride.cancelUnsynced ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>الاعتذار ما وصلش للسيرفر</b><small>الراكب لسه شايفك على المشوار. جرّب الاعتذار تاني.</small></div></div>' +
          '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryDriverCancelBtn">جرّب الاعتذار تاني</button></div>' : '') +
        (ride.finishUnsynced ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>المشوار لسه مفتوح على السيرفر</b><small>السيرفر ما أكدش إن المشوار خلص، والراكب لسه شايفه شغّال. اضغط «إنهاء المشوار» تاني لما الشبكة ترجع.</small></div></div>' : '') +
        (ride.arriveUnsynced ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>الوصول ما وصلش للسيرفر</b><small>الراكب لسه شايفك في الطريق. اضغط «وصلت لنقطة الركوب» تاني لما الشبكة ترجع.</small></div></div>' : '') +
        '<div class="req" style="margin-top:10px;border-color:#2b4257;background:linear-gradient(155deg,#16263b,#111c2d)">' +
          '<div class="top"><b>الراكب: ' + esc(ride.rider.name) + '</b><span class="pill">' + esc(ride.fare.classLabel) + '</span></div>' +
          '<div class="route-line">' +
            '<div class="row"><div class="rail"><span class="dotmark"></span><span class="ln"></span></div><div class="txt"><small>الركوب</small><b>' + esc(ride.pickup.label) + '</b></div></div>' +
            (ride.stops || []).map(function (sp, i) {
              var passed = ride.status === 'started' && i < ((ride.stopIdx || 0));
              return '<div class="row" style="opacity:' + (passed ? '.45' : '1') + '"><div class="rail"><span class="dotmark stop"></span><span class="ln"></span></div><div class="txt"><small>محطة ' + (i + 1) + '</small><b>' + esc(sp.label) + '</b></div></div>';
            }).join('') +
            '<div class="row"><div class="rail"><span class="dotmark dest"></span></div><div class="txt"><small>الوصول</small><b>' + esc(ride.dropoff.label) + '</b></div></div>' +
          '</div>' +
          '<div class="lines" style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da">' +
            '<span>' + esc(M.kmText(ride.distanceM)) + ' كم · ' + esc(M.minText(ride.durationS)) + ' دقيقة</span>' +
            '<b style="color:var(--accent)">' + money(M.fareFinal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
          (M.fareExtras(ride.fare).length
            ? '<div class="lines" style="display:flex;justify-content:space-between;font-size:11px;color:#ffd166;margin-top:4px">' +
                '<span>مصاريف إضافية</span><b>+ ' + money(M.extrasTotal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>'
            : '') +
        '</div>' +
        '<div class="nav-card" id="navCard">' +
          '<div class="nav-ic" id="navIc">↑</div>' +
          '<div class="grow"><b id="navTxt">بنجهّز خطوات الطريق…</b><small id="navDist"></small></div>' +
        '</div>' +
        (ride.stopUnsynced
          ? '<div class="nav-card" style="border-color:#7a3a3a"><div class="nav-ic">!</div><div class="grow"><b>وصلت المحطة بس متسجلتش</b><small>الراكب لسه شايفها جاية</small></div><button class="btn sm" id="stopRetryBtn" style="width:auto;padding:8px 12px">أعد المحاولة</button></div>'
          : '') +
        (ride.status === 'started' && stopsLeft(ride).length
          ? '<div class="nav-card" id="stopCard" style="border-color:#3a5a7a">' +
              '<div class="nav-ic">◆</div>' +
              '<div class="grow"><b>المحطة القادمة</b><small id="stopTxt">' + esc(stopsLeft(ride)[0].label) + '</small></div>' +
              '<button class="btn sm" id="stopReachedBtn" style="width:auto;padding:8px 12px">وصلت المحطة</button>' +
            '</div>'
          : '') +
        '<a class="btn ghost sm" id="gmapBtn" href="#" target="_blank" rel="noopener" style="margin-top:8px">افتح في خرائط جوجل</a>' +
        (ride.status === 'started' && (ride.stops || []).length < 3
          ? '<button class="linkbtn" id="addStopBtn" style="margin-top:8px">+ محطة في الطريق</button>' + ''
          : '') +
        (ride.stopAddFailed
          ? '<div class="nav-card" style="border-color:#7a3a3a"><div class="nav-ic">!</div><div class="grow"><b>المحطة ما اتضافتش على السيرفر</b><small>الراكب مش شايفها لسه</small></div><button class="btn sm" id="addStopRetry" style="width:auto;padding:8px 12px">أعد المحاولة</button></div>'
          : '') +
        (ride.status === 'arrived' && ride.arrivedLocalAt
          ? '<div class="nav-card" style="border-color:#3a5a7a"><div class="nav-ic">⏱</div><div class="grow"><b>' + esc(M.i18n.t('مستني الراكب من {t}').replace('{t}', M.clock(ride.arrivedLocalAt))) + '</b><small>' + esc(M.i18n.t('الانتظار مش محسوب على الأجرة في النسخة التجريبية')) + '</small></div></div>'
          : '') +
        '<button class="linkbtn" id="chatBtn" style="margin-top:8px">محادثة مع الراكب' +
          (chatBadge(ride) ? ' · <b class="chatbadge">' + chatBadge(ride) + '</b>' : '') + '</button>' +
        '<button class="linkbtn" id="reportBtn" style="margin-top:8px">بلّغ عن مشكلة</button>' +
        (ride.status === 'started' ? '<button class="linkbtn" id="extrasBtn" style="margin-top:8px">مصاريف إضافية (كوبري/انتظار)</button>' : '') +
        btn +
        '<button class="linkbtn" id="driverCancelBtn" style="margin-top:10px;color:#ff8f8f">مش قادر أكمل المشوار</button>';
    }

    if (ride && ride.status === 'searching' && s.driver.online) {
      var pos0 = s.driver.pos;
      var distM = pos0 ? M.haversine(pos0, ride.pickup) : 0;
      var net = Math.round((ride.fare.total || 0) * 0.85);
      loadRider(ride.remoteId);
      return html +
        '<div class="req">' +
          '<div class="req-head">' +
            '<div class="ring" id="reqRing" style="--p:100"><b id="ringTxt">25</b></div>' +
            '<div class="req-head-txt"><b>طلب مشوار جديد</b>' +
              '<small>' + (distM ? 'يبعد عنك ' + esc(M.kmText(distM)) + ' كم' : 'طلب من راكب على الشبكة') +
              (ride.code ? ' · كود <span dir="ltr">' + esc(ride.code) + '</span>' : '') + '</small>' +
              '<small style="color:#dbe6f3">' + esc(ride.rider_name || 'راكب مشوارك') + '</small>' +
              (ride.remoteId ? '<small id="riderScore" style="color:#9db0c9">' + esc(riderLine(ride.remoteId)) + '</small>' : '') + '</div>' +
          '</div>' +
          '<div class="route-line">' +
            '<div class="row"><div class="rail"><span class="dotmark"></span><span class="ln"></span></div><div class="txt"><small>الركوب</small><b>' + esc(ride.pickup.label) + '</b></div></div>' +
            (ride.stops || []).map(function (sp, i) {
              return '<div class="row"><div class="rail"><span class="dotmark stop"></span><span class="ln"></span></div><div class="txt"><small>محطة ' + (i + 1) + '</small><b>' + esc(sp.label) + '</b></div></div>';
            }).join('') +
            '<div class="row"><div class="rail"><span class="dotmark dest"></span></div><div class="txt"><small>الوصول</small><b>' + esc(ride.dropoff.label) + '</b></div></div>' +
          '</div>' +
          '<div class="lines" style="display:flex;justify-content:space-between;font-size:11.5px;color:#b6c6da;margin-bottom:6px">' +
            '<span>' + esc(M.kmText(ride.distanceM)) + ' كم · ' + esc(M.minText(ride.durationS)) + ' دقيقة · ' + esc(ride.fare.classLabel) + '</span>' +
            '<b style="color:var(--accent)">' + money(ride.fare.total) + ' ' + esc(M.CURRENCY) + '</b></div>' +
          '<div class="net-line"><span>صافي بعد عمولة ١٥٪</span><b>' + money(net) + ' ' + esc(M.CURRENCY) + '</b></div>' +
          '<div class="btn-row" style="margin-top:10px"><button class="btn danger" id="rejectBtn">رفض</button><button class="btn" id="acceptBtn">قبول المشوار</button></div>' +
        '</div>';
    }

    /* فاضي */
    return html +
      '<div class="online-row">' +
        '<div><b>' + (s.driver.online ? 'انت متاح دلوقتي' : 'انزل الشغل') + '</b>' +
        '<small>' + (s.driver.online ? 'الطلبات اللي جاية من راكبين على الشبكة هتظهرلك هنا' : 'شغّل الاستقبال عشان توصلك الطلبات') + '</small></div>' +
        '<button class="switch ' + (s.driver.online ? 'on' : '') + '" id="onlineSwitch" aria-label="تبديل الاتاحة"><i></i></button>' +
      '</div>' +
      (s.driver.onlineUnsynced ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>الوضع على الشبكة ما اتغيّرش</b><small>السيرفر لسه شايفك على الوضع القديم، والراكب مش شايف التغيير. جرّب تاني.</small></div></div>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryOnlineBtn">جرّب تاني</button></div>' : '') +
      (s.driver.profileUnsynced ? '<div class="status-card" style="border-color:#7a4a2f;margin-top:8px"><div><b>بياناتك ما وصلتش للسيرفر</b><small>الراكب لسه شايف البيانات القديمة. جرّب تحفظ تاني.</small></div></div>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryProfileBtn">جرّب حفظ البيانات تاني</button></div>' : '') +
      '<div class="driver-self">' +
        '<div class="ds-info"><b>' + esc(s.driver.name) + '</b><small>' + esc(s.driver.car || 'من غير عربية مسجّلة') + ' · ' + esc(s.driver.plate || '—') + '</small>' +
        '<small class="ver-note">حالة التوثيق: غير موثّق — التحقق من الهوية والرخصة مطلوب قبل استقبال ركاب حقيقيين</small></div>' +
        '<button class="btn ghost sm" id="editDriver">تعديل بياناتي</button>' +
      '</div>' +
      '<div class="driver-self" style="margin-top:8px"><div class="ds-info"><b>الفئات اللي بتقبلها</b><small>الطلبات من فئة مقفولة مش هتظهرلك</small></div></div>' +
      '<div class="chips" id="clsFilter" style="display:flex;gap:7px;margin-top:8px">' +
        M.CLASSES.map(function (c) {
          var on = (s.driver.classes || {})[c.key] !== false;
          return '<button class="chip ' + (on ? 'on' : '') + '" data-cls-filter="' + c.key + '">' + esc(c.label) + '</button>';
        }).join('') +
      '</div>' +
      breakRow(s) +
      (openCount(s) ? '<div class="pill ok" style="margin-top:8px"><span class="dot pulse"></span>' + openCount(s) + ' طلب متاح دلوقتي على السيرفر</div>' : '') +
      '<p class="tiny" style="margin-top:10px">' + (s.driver.online
        ? 'مستني طلب من راكب على الشبكة… الطلب بيظهر هنا لحظة ما يتعمل، وبيقفل تلقائيًا لو عدّى وقته.'
        : (ride && ride.status === 'searching'
          ? 'فيه طلب راكب مستني دلوقتي — فعّل «متاح» عشان يظهرلك.'
          : 'فعّل «متاح» الأول، وبعدها طلبات الركاب هتظهر لك.')) + '</p>';
  }

  /* ---------- مصاريف إضافية من السائق: كوبري/انتظار ---------- */
  function chatBadge(ride) {
    try { return (ride && ride.remoteId && M.chat) ? M.chat.unread(ride.remoteId) : 0; } catch (e) { return 0; }
  }

  function openExtrasSheet(ride) {
    if (!ride || ride.status !== 'started') return;
    var cur = {};
    M.fareExtras(ride.fare).forEach(function (x) { cur[x.k] = Number(x.amount) || 0; });
    function inp(k, label) {
      return '<label class="xrow"><span>' + label + '</span>' +
        '<input type="number" min="0" max="' + M.EXTRA_CAP + '" step="1" inputmode="numeric" id="x-' + k + '" value="' + (cur[k] || '') + '" placeholder="0"></label>';
    }
    var modal = M.el('<div class="modal"><div class="box">' +
      '<h2>مصاريف إضافية</h2>' +
      '<p class="src" style="margin-top:0">الكوبري والانتظار بس، وبتتضاف لأجرة الراكب وبيشوفها قبل ما يدفع. الحد الأقصى ' + M.EXTRA_CAP + ' ' + M.CURRENCY + '.</p>' +
      '<div class="xform">' + inp('toll', 'كوبري') + inp('wait', 'انتظار') + '</div>' +
      '<div class="btn-row" style="margin-top:12px"><button class="btn ghost" id="xCancel">إلغاء</button>' +
      '<button class="btn" id="xSave">حفظ المصاريف</button></div>' +
      '</div></div>');
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#xCancel')) { modal.remove(); return; }
      if (!e.target.closest('#xSave')) return;
      var toll = Math.max(0, Math.round(Number((document.getElementById('x-toll') || {}).value) || 0));
      var wait = Math.max(0, Math.round(Number((document.getElementById('x-wait') || {}).value) || 0));
      if (toll + wait > M.EXTRA_CAP) { M.toast('الحد الأقصى للمصاريف الإضافية ' + M.EXTRA_CAP + ' ' + M.CURRENCY); return; }
      var st = M.state();
      if (!st.ride || st.ride.id !== ride.id || st.ride.status !== 'started') { modal.remove(); return; }
      var list = [];
      if (toll > 0) list.push({ k: 'toll', amount: toll });
      if (wait > 0) list.push({ k: 'wait', amount: wait });
      var prevList = M.fareExtras(st.ride.fare).map(function (x) { return { k: x.k, amount: x.amount }; });
      modal.remove();
      saveExtras(st.ride, list, prevList);
    });
    document.getElementById('app').appendChild(modal);
  }

  /* المصاريف الإضافية: بنقرا الأجرة اللي رجعت من السيرفر قبل ما نقول للراكب شايفها */
  function saveExtras(ride, list, prevList) {
    var st = M.state();
    if (!st.ride) return;
    var want = list || [];
    var prev = prevList || [];
    function applyLocal(l) {
      var s2 = M.state();
      if (!s2.ride) return;
      s2.ride.fare = Object.assign({}, s2.ride.fare, { extras: l });
      M.save(true);
    }
    applyLocal(want);
    M.render(true);
    if (!ride || !ride.remoteId || !M.remote || !M.remote.enabled()) {
      M.toast(want.length ? 'مصاريف ' + money(M.extrasTotal({ extras: want })) + ' ' + M.CURRENCY + ' على الجهاز بس — مفيش اتصال' : 'المصاريف الإضافية اتشالت');
      return;
    }
    M.remote.setRideExtras(ride.remoteId, want).then(function (res) {
      var s2 = M.state();
      if (res && res.ok) {
        if (s2.ride) { s2.ride.extrasUnsynced = null; M.save(true); }
        M.render(true);
        M.toast(want.length ? 'مصاريف إضافية ' + money(M.extrasTotal({ extras: want })) + ' ' + M.CURRENCY + ' — الراكب شايفها' : 'المصاريف الإضافية اتشالت');
        return;
      }
      applyLocal(prev);
      var s3 = M.state();
      if (s3.ride) { s3.ride.extrasUnsynced = want; M.save(true); }
      M.render(true);
      M.toast('المصاريف ما وصلتش للسيرفر — الراكب لسه شايف الأجرة القديمة، جرّب تاني');
    });
  }

  /* ---------- المحطات: الهدف الجاي في المشوار ---------- */
  function stopsLeft(ride) {
    var list = (ride && ride.stops) || [];
    var i = (ride && ride.stopIdx) || 0;
    return list.slice(i);
  }
  function nextTarget(ride) {
    if (!ride) return null;
    if (ride.status === 'accepted' || ride.status === 'arrived') {
      return { point: ride.pickup, label: ride.pickup.label, kind: 'pickup' };
    }
    var left = stopsLeft(ride);
    if (left.length) {
      return { point: left[0], label: left[0].label, kind: 'stop', index: (ride.stopIdx || 0) };
    }
    return { point: ride.dropoff, label: ride.dropoff.label, kind: 'dropoff' };
  }
  /* ---------- إضافة محطة والسواق ماشي ---------- */
  function addStopToRide(ride, stop) {
    if (!ride || !ride.remoteId || !stop) return;
    var key = ride.id;
    M.remote.addStop(ride.remoteId, stop).then(function (r) {
      var st = M.state();
      if (!st.ride || st.ride.id !== key) return;
      if (r && r.ok && r.stops) {
        st.ride.stops = r.stops;
        st.ride.stopAddFailed = false;
        st.ride.pendingStop = null;
        M.save(true);
        buildTripRoute(st.ride, st.driver.pos).then(function (t) {
          var s2 = M.state();
          if (!s2.ride || s2.ride.id !== key) return;
          if (t) { s2.ride.tripGeo = t.geo; s2.ride.tripDur = Math.min(180000, Math.max(90000, t.durationS * 1000)); }
          M.save(true); M.render(true);
        });
        M.render(true);
        M.toast('المحطة اتضافت — الراكب شايفها');
      } else {
        st.ride.stopAddFailed = true;
        st.ride.pendingStop = stop;
        M.save(true); M.render(true);
        M.toast('المحطة ما اتضافتش على السيرفر — جرّب تاني');
      }
    });
  }

  function openAddStop(ride) {
    var modal = M.el('<div class="modal"><div class="panel">' +
      '<div class="head"><b>ضيف محطة في الطريق</b><button class="icon-btn" id="closeAddStop">✕</button></div>' +
      '<div style="padding:0 14px 14px">' +
        '<input id="addStopQ" autocomplete="off" placeholder="اكتب اسم المكان" style="width:100%;padding:11px;border-radius:13px;background:#0e1a2b;border:1px solid var(--line);color:var(--text);font-family:inherit;font-size:13px">' +
        '<div id="addStopRes" class="results" style="margin-top:10px"></div>' +
        '<p class="tiny" style="margin-top:8px">المحطة بتتحفظ على السيرفر، والراكب بيشوفها على طول.</p>' +
      '</div></div></div>');
    document.getElementById('app').appendChild(modal);
    var tmr = null, seq = 0;
    function paint(list) {
      var box = modal.querySelector('#addStopRes');
      if (!list || !list.length) { box.innerHTML = '<div class="empty">مفيش نتايج</div>'; return; }
      box.innerHTML = list.map(function (p) {
        return '<button data-lat="' + p.lat + '" data-lng="' + p.lng + '" data-label="' + M.esc(p.label) + '"><b>' + M.esc(p.label) + '</b><small>' + M.esc(p.area || '') + '</small></button>';
      }).join('');
    }
    modal.addEventListener('input', function (e) {
      if (!e.target.closest('#addStopQ')) return;
      var q = e.target.value.trim();
      clearTimeout(tmr);
      if (q.length < 3) return;
      var my = ++seq;
      tmr = setTimeout(function () {
        M.geocode(q).then(function (list) { if (my === seq) paint(list || []); }).catch(function () {});
      }, 450);
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#closeAddStop')) { modal.remove(); return; }
      var b = e.target.closest('[data-lat]');
      if (!b) return;
      var stop = { label: b.getAttribute('data-label'), lat: parseFloat(b.getAttribute('data-lat')), lng: parseFloat(b.getAttribute('data-lng')) };
      modal.remove();
      addStopToRide(ride, stop);
    });
  }

  /* مسار المشوار بيمشي على المحطات بالترتيب: من نقطة الركوب لكل محطة وبعدين الوصول */
  function buildTripRoute(ride, from) {
    if (!ride) return Promise.resolve(null);
    var pts = [];
    if (from) pts.push(from);
    else pts.push(ride.pickup);
    stopsLeft(ride).forEach(function (sp) { if (sp) pts.push(sp); });
    pts.push(ride.dropoff);
    var totalD = 0, totalT = 0, geo = [], chain = Promise.resolve();
    for (var i = 0; i < pts.length - 1; i++) {
      (function (a, b) {
        chain = chain.then(function () {
          return M.fetchRoute(a, b).then(function (r) {
            totalD += r.distanceM;
            totalT += r.durationS;
            geo = geo.length ? geo.concat(r.geo.slice(1)) : r.geo.slice();
          });
        });
      })(pts[i], pts[i + 1]);
    }
    return chain.then(function () {
      return { distanceM: totalD, durationS: totalT, geo: geo, source: 'osrm' };
    });
  }

  function eta(ride) {
    if (ride.status === 'accepted') return 'المسافة لنقطة الركوب: ' + M.kmText(ride.approachM || 0) + ' كم';
    if (ride.status === 'arrived') return 'اضغط «بدأت المشوار» لما الراكب يركب';
    var nt = nextTarget(ride);
    if (nt && nt.kind === 'stop') return 'المحطة القادمة: ' + nt.label;
    return 'باقي ' + M.kmText(ride.distanceM) + ' كم للوصول';
  }

  /* ---------- الخريطة ---------- */
  function setupMap(node, ride) {
    var mapNode = node.querySelector('#map');
    if (!mapNode || !window.L) return;
    var s = M.state();
    var center = s.driver.pos || M.CAIRO, zoom = 14;
    if (ride) {
      center = ride.pickup;
      zoom = 13;
    }
    var map = M.mountMap(mapNode, center, zoom);
    if (!map) return;

    var me = L.marker([s.driver.pos.lat, s.driver.pos.lng], { icon: M.carIcon(), zIndexOffset: 500 }).addTo(map);
    if (!ride) {
      L.circle([s.driver.pos.lat, s.driver.pos.lng], { radius: 900, color: '#22d3a6', weight: 1, fillColor: '#22d3a6', fillOpacity: .08 }).addTo(map);
      return;
    }

    L.marker([ride.pickup.lat, ride.pickup.lng], { icon: M.pinIcon('pick') }).addTo(map);
    L.marker([ride.dropoff.lat, ride.dropoff.lng], { icon: M.pinIcon('dest') }).addTo(map);

    var geo = ride.status === 'started' ? ride.tripGeo : (ride.approachGeo || ride.geo);
    if (geo && geo.length > 1) {
      var line = L.polyline(geo.map(function (c) { return [c[1], c[0]]; }), { color: '#ffd166', weight: 5, opacity: .9, lineJoin: 'round' }).addTo(map);
      try { map.fitBounds(line.getBounds(), { padding: [46, 46], maxZoom: 15, animate: false }); } catch (e) {}
    }

    if (ride.status === 'accepted' || ride.status === 'started' || ride.status === 'arrived') {
      var tick = function () { try {
        if (!M.map()) return;
        var st = M.state();
        var pos = st.driver.pos;
        if (pos) M.glide(me, pos.lat, pos.lng, 950);
        var nt = nextTarget(ride);
        var target = nt ? nt.point : ride.pickup;
        var dM = M.haversine(pos, target);
        var stTxt = node.querySelector('#stopTxt');
        if (stTxt && nt && nt.kind === 'stop') stTxt.textContent = M.trText(nt.label + ' · باقي ' + M.kmText(dM) + ' كم');
        /* وصلت تلقائيًا لما يبقى قريب من نقطة الركوب */
        if (ride.status === 'accepted' && dM < 80 && !window.__msAutoArrived) {
          window.__msAutoArrived = true;
          var sa = M.state();
          if (sa.ride) {
            sa.ride.status = 'arrived';
            if (sa.ride.remoteId && M.remote && M.remote.enabled()) M.remote.arriveRide(sa.ride.remoteId);
            M.save();
            beep();
            M.render(true);
            M.toast('وصلت نقطة الركوب — مستني الراكب');
          }
          return;
        }
        var e = node.querySelector('#dEta');
        var mins = Math.max(1, Math.round(M.etaSec(dM) / 60));
        if (e && ride.status === 'accepted') e.textContent = M.trText('باقي ' + M.kmText(dM) + ' كم لنقطة الركوب · ' + mins + ' دقيقة');
        if (e && ride.status === 'started') e.textContent = M.trText('باقي ' + M.kmText(dM) + ' كم للوصول · ' + mins + ' دقيقة');
      } catch (err) {} };
      tick();
      window.__msTicker = setInterval(tick, 1000);
    }
  }

  /* ---------- إتمام المشوار ---------- */
  function completeRide(ride) {
    var st = M.state();
    ride.status = 'finished';
    ride.finishedAt = Date.now();
    ride.invoice = ride.invoice || M.invoiceNo(ride.finishedAt);
    ride.paid = ride.payMethod;
    var finalFare = M.fareFinal(ride.fare);
    if (ride.payMethod === 'wallet') {
      st.wallet.balance = Math.max(0, st.wallet.balance - finalFare);
      st.wallet.txs.unshift({ at: ride.finishedAt, amount: -finalFare, note: 'مشوار إلى ' + ride.dropoff.label });
    }
    st.driver.today.total += finalFare;
    st.driver.today.trips += 1;
    st.history.push(JSON.parse(JSON.stringify(ride)));
    st.ride = ride;
    if (window.__msGpsWatch != null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(window.__msGpsWatch); } catch (e) {}
      window.__msGpsWatch = null;
    }
    M.save();

    /* البقشيش: الراكب بيبعته بعد ما المشوار يخلص — السائق لازم يشوفه */
    if (ride.remoteId && M.remote && M.remote.enabled()) {
      var stopTip = M.remote.watchRide(ride.remoteId, function (row) {
        var t = Number((row.fare && row.fare.tip) || 0);
        var st2 = M.state();
        var cur = (st2.ride && st2.ride.remoteId === row.id) ? st2.ride : null;
        if (!cur) { try { stopTip(); } catch (e) {} return; }
        var had = Number(cur.tip || 0);
        if (t > had) {
          cur.tip = t;
          st2.driver.today.total += (t - had);
          (st2.history || []).forEach(function (h) { if (h.id === cur.id) h.tip = t; });
          M.save();
          M.render(true);
          M.toast('بقشيش من الراكب: ' + money(t) + ' ' + M.CURRENCY);
        }
      });
      setTimeout(function () { try { stopTip(); } catch (e) {} }, 20 * 60 * 1000);
    }
  }

  /* ---------- ملاحة السائق: خطوة بخطوة + خرائط جوجل ---------- */
  function navIcon(mod) {
    var m = String(mod || '');
    if (m.indexOf('sharp right') >= 0) return '⤵';
    if (m.indexOf('sharp left') >= 0) return '⤴';
    if (m.indexOf('slight right') >= 0) return '↗';
    if (m.indexOf('slight left') >= 0) return '↖';
    if (m.indexOf('right') >= 0) return '↱';
    if (m.indexOf('left') >= 0) return '↰';
    if (m.indexOf('uturn') >= 0) return '↺';
    return '↑';
  }
  function startNav(node, ride) {
    if (!ride || ['accepted', 'arrived', 'started'].indexOf(ride.status) < 0) return;
    var target = ride.status === 'started' ? ride.dropoff : ride.pickup;
    var st = M.state();
    var from = (st.driver.pos && st.driver.pos.lat) ? st.driver.pos : target;
    if (window.__msNavTimer) { clearInterval(window.__msNavTimer); window.__msNavTimer = null; }
    M.fetchSteps(from, target).then(function (r) {
      if (!r || !r.steps || !r.steps.length) {
        var t0 = document.getElementById('navTxt');
        if (t0) t0.textContent = M.i18n.t('خطوات الطريق مش متاحة دلوقتي — استخدم خرائط جوجل');
        return;
      }
      ride.navSteps = r.steps;
      paintNav(node, ride);
      window.__msNavTimer = setInterval(function () {
        if (!document.getElementById('navCard')) { clearInterval(window.__msNavTimer); window.__msNavTimer = null; return; }
        paintNav(node, ride);
      }, 1500);
    });
  }
  function paintNav(node, ride) {
    var steps = ride.navSteps;
    if (!steps) return;
    var st = M.state();
    var pos = st.driver.pos;
    var target = ride.status === 'started' ? ride.dropoff : ride.pickup;
    var gm = node.querySelector('#gmapBtn');
    if (gm) {
      var o = pos && pos.lat ? (pos.lat + ',' + pos.lng) : '';
      gm.setAttribute('href', 'https://www.google.com/maps/dir/?api=1' +
        (o ? '&origin=' + o : '') + '&destination=' + target.lat + ',' + target.lng + '&travelmode=driving');
    }
    if (!pos || !pos.lat) return;
    var best = 0, bestD = Infinity;
    for (var i = 0; i < steps.length; i++) {
      var sp = steps[i];
      if (sp.lat == null) continue;
      var d = M.haversine(pos, { lat: sp.lat, lng: sp.lng });
      if (d < bestD) { bestD = d; best = i; }
    }
    var next = steps[Math.min(best + 1, steps.length - 1)] || steps[best];
    var t = node.querySelector('#navTxt'), dd = node.querySelector('#navDist'), ic = node.querySelector('#navIc');
    if (t) t.textContent = next.text;
    if (dd) dd.textContent = M.trText('بعد ' + M.kmText(bestD < 70 ? (next.distance || 0) : bestD) + ' كم · باقي ' + M.kmText(M.haversine(pos, target)) + ' كم');
    if (ic) ic.textContent = navIcon(next.modifier);
  }

  /* ---------- الشاشة ---------- */
  function viewDrive() {
    var s = M.state();
    /* بريك خلص؟ ارجع متاح تلقائيًا */
    if (window.__msBreakTimer) { clearInterval(window.__msBreakTimer); window.__msBreakTimer = null; }
    if (s.driver.breakUntil) {
      if (s.driver.breakUntil <= Date.now()) {
        s.driver.breakUntil = 0;
        if (!s.ride) {
          s.driver.online = true;
          if (M.DEMO_LOCK) { M.toast('الاتصال بالسيرفر مقفول مؤقتًا للتأمين — مفيش بيانات سائقين بتتسجل دلوقتي'); return; }
          if (M.remote && M.remote.enabled()) M.remote.setDriver({ online: true, name: s.driver.name, car: s.driver.car, plate: s.driver.plate, pos: s.driver.pos });
        }
        M.save(true);
        M.toast('البريك خلص — انت متاح تاني');
      } else if (s.driver.online) {
        s.driver.online = false;
        M.save(true);
      }
    }
    var ride = s.ride;
    if (ride && ride.remoteId && M.chat) M.chat.watch(ride, 'driver');
    if (ride && ride.status === 'arrived' && !ride.arrivedLocalAt) { ride.arrivedLocalAt = Date.now(); M.save(); }
    var remoteReq = null;
    var shown = (s.openRides || []).filter(function (r) { return acceptsClass(s, r); });
    if (!ride && M.remote && M.remote.enabled() && shown.length) {
      remoteReq = M.remote.rideFromRow(shown[0], {
        id: 'remote-' + shown[0].id, createdAt: Date.now(),
        fare: shown[0].fare || {}, rider: { name: shown[0].rider_name },
        driver: { name: s.driver.name, car: s.driver.car, plate: s.driver.plate }
      });
    }

    if (remoteReq) ride = remoteReq;
    var node = el('<div class="screen">' + header() +
      '<div class="mapwrap"><div id="map"></div>' +
      '<div class="map-flag"><span class="dot ' + (s.driver.online ? 'pulse' : '') + '"></span>' +
      (ride ? esc({
        searching: 'فيه طلب جديد مستني ردك',
        accepted: 'روح لنقطة الركوب',
        arrived: 'مستني الراكب يركب',
        started: 'المشوار شغّال',
        finished: 'خلصت المشوار'
      }[ride.status] || 'مشوار شغّال') : (s.driver.online ? 'متاح لاستقبال الطلبات' : 'مش متاح')) + '</div></div>' +
      '<section class="sheet" id="sheet">' + sheet(s, ride) + earnings(s) + '</section></div>');
    if (M.i18n && M.i18n.apply) { try { M.i18n.apply(node); } catch (e) {} }

    /* عدّاد الطلبات اللي وصلت للجهاز: بنحسب كل طلب مرة واحدة */
    if (remoteReq && remoteReq.id) {
      var sSt = M.state();
      sSt.driver.stats = sSt.driver.stats || { offers: 0, accepted: 0, rejected: 0, canceled: 0, seen: {} };
      sSt.driver.stats.seen = sSt.driver.stats.seen || {};
      if (!sSt.driver.stats.seen[remoteReq.id]) {
        sSt.driver.stats.seen[remoteReq.id] = Date.now();
        sSt.driver.stats.offers = (sSt.driver.stats.offers || 0) + 1;
        var ks = Object.keys(sSt.driver.stats.seen);
        if (ks.length > 200) { delete sSt.driver.stats.seen[ks[0]]; }
        M.save();
      }
    }

    startNav(node, ride);

    function rateRiderNow(v) {
      var st = M.state();
      if (!st.ride) return;
      function applyLocal(val) {
        var s = M.state();
        if (!s.ride) return;
        s.ride.riderRating = val;
        (s.history || []).forEach(function (h) { if (h.id === s.ride.id) h.riderRating = val; });
        M.save(true);
      }
      applyLocal(v);
      M.render(true);
      if (!st.ride.remoteId || !M.remote || !M.remote.enabled() || !M.remote.rateRider) {
        M.toast('التقييم اتحفظ على الجهاز بس — مفيش اتصال');
        return;
      }
      M.remote.rateRider(st.ride.remoteId, v).then(function (ok) {
        if (ok) {
          var s2 = M.state();
          if (s2.ride) { s2.ride.riderRatingUnsynced = false; s2.ride.riderRatingPending = 0; M.save(true); }
          M.render(true);
          M.toast('تم تقييم الراكب — اتسجل على السيرفر');
          return;
        }
        var s3 = M.state();
        if (s3.ride) { s3.ride.riderRatingUnsynced = true; s3.ride.riderRatingPending = v; M.save(true); }
        M.render(true);
        M.toast('التقييم ما وصلش للسيرفر — جرّب تاني');
      });
    }
    window.__msRiderRatingNow = rateRiderNow;

    function applyOnline(desired, okMsg) {
      var st = M.state();
      /* بوابة التوثيق: مفيش شغل قبل توثيق مقبول */
      if (desired && M.verify) {
        var gate = M.verify.gateOnline();
        if (!gate.ok) { M.toast(gate.why); M.go(gate.route || 'verify'); return; }
      }
      st.driver.online = desired;
      M.save(true);
      M.render(true);
      if (!M.remote || !M.remote.enabled()) {
        st.driver.onlineUnsynced = false;
        M.save(true);
        M.toast(okMsg);
        return;
      }
      M.remote.setDriver({ online: desired, name: st.driver.name, car: st.driver.car, plate: st.driver.plate, pos: st.driver.pos }).then(function (row) {
        var s2 = M.state();
        if (row) {
          s2.driver.onlineUnsynced = false;
          M.save(true);
          M.toast(okMsg);
          return;
        }
        /* السيرفر ما خدش التغيير: نرجع الحقيقة ونقولها بدل ما السواق يفضل مستني طلبات مش جاية */
        s2.driver.online = !desired;
        s2.driver.onlineUnsynced = true;
        M.save(true);
        M.render(true);
        M.toast('مش قادر أوصل للسيرفر — الوضع ما اتغيّرش، جرّب تاني');
      });
    }

    M.driverSetOnline = applyOnline;

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }

      if (e.target.closest('#onlineSwitch')) {
        var st = M.state();
        applyOnline(!st.driver.online, !st.driver.online ? 'انت متاح دلوقتي' : 'قفلت الاستقبال');
        return;
      }
      if (e.target.closest('#retryExtrasBtn')) {
        var sx = M.state();
        saveExtras(sx.ride, (sx.ride && sx.ride.extrasUnsynced) || [], []);
        return;
      }
      if (e.target.closest('#retryDriverCancelBtn')) {
        var sdc = M.state();
        doDriverCancel(sdc.ride, sdc.ride && sdc.ride.cancelReason);
        return;
      }
      if (e.target.closest('#retryProfileBtn')) {
        pushDriverProfile();
        return;
      }
      if (e.target.closest('#retryOnlineBtn')) {
        applyOnline(M.state().driver.online, 'الوضع وصل للسيرفر');
        return;
      }
      var bk = e.target.closest('[data-break]');
      if (bk) {
        var sb = M.state();
        var mins = parseInt(bk.getAttribute('data-break'), 10) || 30;
        sb.driver.breakUntil = Date.now() + mins * 60000;
        M.save(true);
        applyOnline(false, 'بريك ' + mins + ' دقيقة — هترجع متاح لوحدك');
        return;
      }
      if (e.target.closest('#breakEnd')) {
        var sbe = M.state();
        sbe.driver.breakUntil = 0;
        M.save(true);
        applyOnline(true, 'رجعت متاح');
        return;
      }
      var cf = e.target.closest('[data-cls-filter]');
      if (cf) {
        var sc = M.state();
        sc.driver.classes = sc.driver.classes || { normal: true, ac: true, van: true };
        var key = cf.getAttribute('data-cls-filter');
        var nextOn = sc.driver.classes[key] === false;
        var countOn = Object.keys(sc.driver.classes).filter(function (k) { return sc.driver.classes[k] !== false; }).length;
        if (!nextOn && countOn <= 1) { M.toast('لازم تقبل فئة واحدة على الأقل'); return; }
        sc.driver.classes[key] = nextOn;
        M.save(); M.render(true);
        return;
      }
      if (e.target.closest('#chatBtn')) { var rd0 = M.state().ride; if (rd0 && M.chat) M.chat.open(rd0, 'driver'); return; }
      if (e.target.closest('#reportBtn')) { M.openReport('driver', M.state().ride); return; }
      if (e.target.closest('#acceptBtn')) {
        if (M.verify) {
          var gateA = M.verify.gateOnline();
          if (!gateA.ok) { M.toast(gateA.why); M.go(gateA.route || 'verify'); return; }
        }
        var st1 = M.state();
        st1.driver.stats = st1.driver.stats || { offers: 0, accepted: 0, rejected: 0, canceled: 0 };
        st1.driver.stats.accepted = (st1.driver.stats.accepted || 0) + 1;
        if (!st1.ride && remoteReq) {
          var rr = remoteReq;
          rr.status = 'accepted';
          rr.acceptedAt = Date.now();
          var src0 = (st1.openRides && st1.openRides[0]) || remoteReq || {};
          rr.remoteId = src0.id || src0.remoteId || rr.remoteId || null;
          rr.code = src0.code || rr.code;
          rr.driver = { name: st1.driver.name, car: st1.driver.car, plate: st1.driver.plate, phone: st1.driver.phone };
          st1.ride = rr;
          st1.openRides = [];
          M.save();
          M.render(true);
          if (rr.remoteId) {
            M.remote.acceptRide(rr.remoteId, { pos: st1.driver.pos }).then(function (row) {
              if (row) {
                if (window.__msStartGPS) window.__msStartGPS(rr.remoteId);
                return;
              }
              /* الطلب اتاخد من سائق تاني أو اتلغى */
              var s0 = M.state();
              s0.ride = null;
              s0.openRides = [];
              M.save();
              M.render(true);
              var sess0 = 'ok';
              try { sess0 = (M.remote.session ? M.remote.session() : 'ok'); } catch (e) {}
              if (sess0 !== 'ok') M.toast('مش قادر أوصل للسيرفر — الطلب ما اتقبلش، جرّب تاني');
              else M.toast('الطلب ده اتاخد من سائق تاني — بنجيب اللي بعده');
            });
          }
          return;
        }
        if (!st1.ride) return;
        var r = st1.ride;
        r.status = 'accepted';
        r.acceptedAt = Date.now();
        var drv = st1.driver.pos;
        M.fetchRoute({ lat: drv.lat, lng: drv.lng }, r.pickup).then(function (a) {
          var st2 = M.state();
          if (!st2.ride || st2.ride.id !== r.id) return;
          st2.ride.approachGeo = a.geo;
          st2.ride.approachM = a.distanceM;
          st2.ride.approachDur = Math.min(150000, Math.max(60000, a.durationS * 1000));
          M.save(true);
          M.render(true);
        });
        r.approachGeo = [[drv.lng, drv.lat], [r.pickup.lng, r.pickup.lat]];
        r.approachDur = 90000;
        r.approachM = M.haversine({ lat: drv.lat, lng: drv.lng }, r.pickup);
        M.save();
        M.render(true);
        return;
      }
      if (e.target.closest('#rejectBtn')) {
        var st3 = M.state();
        st3.driver.stats = st3.driver.stats || { offers: 0, accepted: 0, rejected: 0, canceled: 0 };
        st3.driver.stats.rejected = (st3.driver.stats.rejected || 0) + 1;
        if (st3.ride) { st3.ride = null; M.save(); M.render(true); M.toast('رفضت الطلب'); }
        return;
      }
      if (e.target.closest('#arrivedBtn')) {
        var st4 = M.state();
        st4.ride.status = 'arrived';
        M.save(); M.render(true);
        if (st4.ride.remoteId && M.remote && M.remote.enabled()) {
          M.remote.arriveRide(st4.ride.remoteId).then(function (ar) {
            if (ar && ar.ok) {
              var sOk = M.state();
              if (sOk.ride) { sOk.ride.arriveUnsynced = false; M.save(true); }
              return;
            }
            var sN = M.state();
            if (sN.ride) { sN.ride.arriveUnsynced = true; M.save(true); }
            M.render(true);
            M.toast('الوصول ما وصلش للسيرفر — جرّب تاني');
          });
        }
        return;
      }
      if (e.target.closest('#startBtn')) {
        var st5 = M.state();
        var r5 = st5.ride;
        askStartCode(r5);
        return;
      }
      if (false) {
        var st5b = M.state();
        var r5b = st5b.ride;
        r5b.status = 'started';
        r5.startedAt = Date.now();
        /* الحالة اتغيّرت على السيرفر في start_ride بعد ما الكود اتأكد */
        M.fetchRoute(r5.pickup, r5.dropoff).then(function (t) {
          var st6 = M.state();
          if (!st6.ride || st6.ride.id !== r5.id) return;
          st6.ride.tripGeo = t.geo;
          st6.ride.tripDur = Math.min(180000, Math.max(90000, t.durationS * 1000));
          M.save(true);
          M.render(true);
        });
        r5.tripGeo = r5.geo;
        r5.tripDur = 120000;
        M.save();
        M.render(true);
        return;
      }
      if (e.target.closest('#driverCancelBtn')) {
        askDriverCancel(M.state().ride);
        return;
      }
      if (e.target.closest('#stopReachedBtn')) {
        var stS = M.state();
        var rs0 = stS.ride;
        if (!rs0) return;
        var wantIdx = (rs0.stopIdx || 0) + 1;
        var rideKey0 = rs0.id, rideRemote0 = rs0.remoteId;
        rs0.stopIdx = wantIdx;
        M.save();
        var fromPt = stS.driver.pos || null;
        buildTripRoute(rs0, fromPt).then(function (t) {
          var stS2 = M.state();
          if (!stS2.ride || stS2.ride.id !== rideKey0) return;
          if (t) { stS2.ride.tripGeo = t.geo; stS2.ride.tripDur = Math.min(180000, Math.max(90000, t.durationS * 1000)); }
          M.save(true);
          M.render(true);
        });
        M.render(true);
        /* السيرفر هو المرجع: لو الطلب ماتكتبش، الراكب مش شايف المحطة خلصت، فمنقولش إنها خلصت */
        if (rideRemote0 && M.remote && M.remote.enabled() && M.remote.setStopIdx) {
          M.remote.setStopIdx(rideRemote0, wantIdx).then(function (r) {
            var stS3 = M.state();
            if (!stS3.ride || stS3.ride.id !== rideKey0) return;
            if (r && r.ok) {
              stS3.ride.stopUnsynced = false;
              M.save(true); M.render(true);
              M.toast('تمام، وصلت المحطة — بنكمل');
            } else {
              stS3.ride.stopUnsynced = true;
              M.save(true); M.render(true);
              M.toast('المحطة متسجلتش على السيرفر — اضغط "أعد المحاولة"');
            }
          });
        } else {
          M.toast('تمام، وصلت المحطة — بنكمل');
        }
        return;
      }
      if (e.target.closest('#addStopBtn')) {
        var rsA = M.state().ride;
        if (rsA) openAddStop(rsA);
        return;
      }
      if (e.target.closest('#addStopRetry')) {
        var rsB = M.state().ride;
        if (rsB && rsB.pendingStop) addStopToRide(rsB, rsB.pendingStop);
        return;
      }
      if (e.target.closest('#stopRetryBtn')) {
        var stR0 = M.state().ride;
        if (!stR0 || !stR0.remoteId) return;
        M.remote.setStopIdx(stR0.remoteId, stR0.stopIdx || 0).then(function (r) {
          var stR1 = M.state();
          if (!stR1.ride || stR1.ride.id !== stR0.id) return;
          if (r && r.ok) { stR1.ride.stopUnsynced = false; M.save(true); M.render(true); M.toast('اتسجلت على السيرفر'); }
          else { M.toast('لسه مش راضية تتسجل — جرّب تاني'); }
        });
        return;
      }
      if (e.target.closest('#finishBtn')) {
        var st7 = M.state();
        if (st7.ride) {
          var fin = st7.ride;
          var doneLocal = function () {
            var s7 = M.state();
            if (s7.ride) s7.ride.finishUnsynced = false;
            M.save();
            completeRide(fin);
            M.render(true); M.toast('تم إنهاء المشوار');
          };
          if (!fin.remoteId || !M.remote || !M.remote.enabled()) { doneLocal(); return; }
          M.remote.finishRide(fin.remoteId, { invoice: fin.invoice || M.invoiceNo(), fare: fin.fare }).then(function (res) {
            if (res && res.ok) { window.__msFinishRetry = null; doneLocal(); return; }
            var s8 = M.state();
            if (s8.ride) { s8.ride.finishUnsynced = true; M.save(true); }
            window.__msFinishRetry = function () {
              var s9 = M.state();
              if (!s9.ride || !s9.ride.finishUnsynced) { window.__msFinishRetry = null; return; }
              var b = document.getElementById('finishBtn');
              if (b) b.click();
            };
            M.render(true);
            M.toast('السيرفر ما أكدش إن المشوار خلص — جرّب تاني');
          });
        }
        return;
      }
      if (e.target.closest('#nextRide')) {
        var st8 = M.state();
        st8.ride = null;
        M.save(); M.render(true); return;
      }
      if (e.target.closest('#extrasBtn')) {
        openExtrasSheet(M.state().ride);
        return;
      }
      var rs = e.target.closest('[data-rstar]');
      if (rs) {
        rateRiderNow(parseInt(rs.getAttribute('data-rstar'), 10));
        return;
      }
      if (e.target.closest('#retryRiderRatingBtn')) { rateRiderNow((M.state().ride || {}).riderRatingPending || 0); return; }
      if (e.target.closest('#editDriver')) { editDriver(); return; }
      var inv = e.target.closest('[data-invoice]');
      if (inv) { M.go('invoice?id=' + inv.getAttribute('data-invoice')); return; }
    });

    if (M.remote && M.remote.enabled()) {
      if (!window.__msDriveWatch) {
        window.__msDriveWatch = M.remote.watchOpenRides(function (rows) {
          var st = M.state();
          var before = (st.openRides || []).length;
          st.openRides = rows || [];
          M.save(true);
          if (!before && st.openRides.length && st.driver.online && !st.ride) {
            try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
            beep();
          }
          if (M.currentRoute() === 'drive') M.render(true);
        });
      }
      M.remote.setDriver({ online: s.driver.online, name: s.driver.name, car: s.driver.car, plate: s.driver.plate, pos: s.driver.pos })
        .then(function () { paintServerEarnings(); });
    }

    /* الراكب ممكن يلغي وهو السائق في الطريق — لازم السائق يعرف فورًا */
    if (ride && ride.remoteId && M.remote && M.remote.enabled() &&
        (ride.status === 'accepted' || ride.status === 'arrived' || ride.status === 'started') &&
        window.__msDriveRideWatch !== ride.remoteId) {
      window.__msDriveRideWatch = ride.remoteId;
      if (window.__msDriveUnwatch) { try { window.__msDriveUnwatch(); } catch (e) {} }
      window.__msDriveUnwatch = M.remote.watchRide(ride.remoteId, function (row) {
        var st0 = M.state();
        if (!st0.ride || st0.ride.remoteId !== row.id) return;
        if (row.status === 'canceled' && st0.ride.status !== 'canceled') {
          st0.ride.status = 'canceled';
          if (row.rider_cancel_reason) st0.ride.riderCancelReason = row.rider_cancel_reason;
          M.save();
          M.render(true);
          M.toast('الراكب ألغى المشوار' + (row.rider_cancel_reason ? ' — ' + row.rider_cancel_reason : ''));
        }
      });
    }
    if (ride && ride.status === 'searching' && s.driver.online && ride.remoteId) startRequestTimer(ride.remoteId);
    paintServerEarnings();

    M.views.__afterMap = function () { setupMap(node, ride); };
    return node;
  }

  /* أرباح مسجّلة فعليًا على السيرفر (من صفوف المشاوير اللي عليها اسمه) */
  function paintServerEarnings() {
    var st = M.state();
    if (!M.remote || !M.remote.enabled() || !st.driver.serverId) return;
    M.remote.driverRides(st.driver.serverId).then(function (rows) {
      var today = new Date().toDateString(), sum = 0, n = 0;
      (rows || []).forEach(function (r) {
        if (r.status !== 'finished') return;
        var at = r.finished_at ? new Date(r.finished_at) : new Date(r.created_at);
        if (at.toDateString() !== today) return;
        sum += M.fareFinal(r.fare) + Number((r.fare && r.fare.tip) || 0);
        n++;
      });
      var b = document.getElementById('srvEarn');
      var enD = false;
      try { enD = !!(M.i18n && M.i18n.lang && M.i18n.lang() === 'en'); } catch (e) {}
      if (b) b.textContent = enD ? (money(sum) + ' ' + M.CURRENCY + ' · ' + n + (n === 1 ? ' trip' : ' trips'))
                                 : (money(sum) + ' ' + M.CURRENCY + ' · ' + n + ' مشوار');
    });
  }

  /* بدء المشوار: لازم كود الراكب — أمان حقيقي مش شكلي */
  function startTrip() {
    var st5 = M.state();
    var r5 = st5.ride;
    if (!r5) return;
    r5.status = 'started';
    r5.startedAt = Date.now();
    if (r5.remoteId && M.remote && M.remote.enabled()) M.remote.patchRide(r5.remoteId, { status: 'started', started_at: new Date().toISOString() });
    r5.stopIdx = 0;
    buildTripRoute(r5).then(function (t) {
      if (!t) return;
      var st6 = M.state();
      if (!st6.ride || st6.ride.id !== r5.id) return;
      st6.ride.tripGeo = t.geo;
      st6.ride.tripDur = Math.min(180000, Math.max(90000, t.durationS * 1000));
      M.save(true);
      M.render(true);
    });
    r5.tripGeo = r5.geo;
    r5.tripDur = 120000;
    M.save();
    M.render(true);
  }

  function askStartCode(ride) {
    if (!ride) return;
    var expected = String(ride.code || '').trim();
    var inp = 'width:100%;padding:14px 16px;border-radius:14px;background:#0b1626;border:1px solid #24374f;color:#eaf2fb;font-family:inherit;font-size:22px;font-weight:900;letter-spacing:10px;text-align:center';
    var modal = M.el('<div class="modal"><div class="box">' +
      '<h2>كود بدء المشوار</h2>' +
      '<p class="tiny" style="margin:0 0 12px">اسأل الراكب عن الكود الرباعي اللي في شاشته واكتبه هنا قبل ما تبدأ.</p>' +
      '<input id="startCode" inputmode="numeric" maxlength="4" style="' + inp + '" placeholder="----">' +
      '<div class="btn-row" style="margin-top:14px"><button class="btn ghost" id="codeCancel">إلغاء</button><button class="btn" id="codeOk">ابدأ المشوار</button></div>' +
      '<p class="tiny" id="codeErr" style="margin-top:8px;color:var(--danger)"></p>' +
      '</div></div>');
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#codeCancel')) { modal.remove(); return; }
      if (e.target.closest('#codeOk')) {
        var v = (modal.querySelector('#startCode').value || '').replace(/\D/g, '');
        var err = modal.querySelector('#codeErr');
        var okBtn = modal.querySelector('#codeOk');
        function bad(msg) {
          if (err) err.textContent = msg;
          if (navigator.vibrate) { try { navigator.vibrate(180); } catch (er) {} }
        }
        /* من غير سيرفر: بنقارن محليًا زي الأول */
        if (!ride.remoteId || !M.remote || !M.remote.enabled()) {
          if (!expected || v === expected) { modal.remove(); startTrip(); }
          else bad('الكود مش مظبوط — اتأكد من الراكب وجرب تاني');
          return;
        }
        /* مع السيرفر: الكود بيتأكد في الدالة start_ride، مش في المتصفح */
        if (okBtn) { okBtn.disabled = true; okBtn.textContent = M.i18n.t('بنتأكد…'); }
        M.remote.startRide(ride.remoteId, v).then(function (res) {
          if (okBtn) { okBtn.disabled = false; okBtn.textContent = M.i18n.t('ابدأ المشوار'); }
          if (res && res.ok) { modal.remove(); startTrip(); return; }
          var reason = (res && res.reason) || '';
          if (reason === 'code') bad('الكود مش مظبوط — اتأكد من الراكب وجرب تاني');
          else if (reason === 'not_yours') bad('المشوار ده مش عليك — اتأكد من الطلب اللي قبلته');
          else if (reason === 'status') bad('حالة المشوار اتغيرت — اقفل الشاشة وافتحها تاني');
          else bad('مش عارف أبدأ المشوار دلوقتي — جرّب تاني');
        });
      }
    });
    document.body.appendChild(modal);
    if (M.i18n && M.i18n.apply) { try { M.i18n.apply(modal); } catch (e) {} }
    setTimeout(function () { try { modal.querySelector('#startCode').focus(); } catch (e) {} }, 120);
  }

  /* السائق بيعتذر: ليه؟ وبعدها الطلب يرجع للسيرفر أو يتلغي */
  var DRIVER_CANCEL_REASONS = ['الراكب مش موجود', 'عطل في العربية', 'الطريق مقفول', 'حاجة طارئة', 'حاجة تانية'];

  function askDriverCancel(ride) {
    if (!ride) return;
    var started = ride.status === 'started';
    var modal = M.el('<div class="modal"><div class="box">' +
      '<h2>' + (started ? 'إلغاء المشوار' : 'الاعتذار عن المشوار') + '</h2>' +
      '<p class="tiny" style="margin:0 0 10px">' +
        (started ? 'المشوار بدأ بالفعل — لو لغيت، الراكب هيتنبه فورًا.' : 'الطلب هيرجع للسيرفر وسائق تاني يقدر ياخده.') +
      '</p>' +
      '<div class="chips" id="dcReasons" style="display:flex;flex-wrap:wrap;gap:7px">' + DRIVER_CANCEL_REASONS.map(function (r, i) {
        return '<button class="chip" data-dcancel="' + i + '">' + esc(r) + '</button>';
      }).join('') + '</div>' +
      '<div class="btn-row" style="margin-top:14px"><button class="btn ghost" id="dcCancel">رجوع</button></div>' +
      '</div></div>');
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#dcCancel')) { modal.remove(); return; }
      var b = e.target.closest('[data-dcancel]');
      if (!b) return;
      var reason = DRIVER_CANCEL_REASONS[parseInt(b.getAttribute('data-dcancel'), 10)] || 'حاجة تانية';
      modal.remove();
      doDriverCancel(ride, reason);
    });
    document.body.appendChild(modal);
    if (M.i18n && M.i18n.apply) { try { M.i18n.apply(modal); } catch (e) {} }
  }

  function doDriverCancel(ride, reason) {
    var st = M.state();
    var rid = (ride && ride.remoteId) || (st.ride && st.ride.remoteId) || null;
    function bumpStat() {
      var s = M.state();
      s.driver.stats = s.driver.stats || { offers: 0, accepted: 0, rejected: 0, canceled: 0 };
      s.driver.stats.canceled = (s.driver.stats.canceled || 0) + 1;
    }
    if (!rid || !M.remote || !M.remote.enabled()) {
      bumpStat();
      st.ride = null;
      M.save();
      M.render(true);
      M.toast('اعتذرت عن المشوار');
      return;
    }
    /* المشوار بيفضل على الشاشة لحد ما السيرفر يأكد — الراكب لسه شايف السواق لحد اللحظة دي */
    M.remote.driverCancelRide(rid, reason).then(function (res) {
      var s2 = M.state();
      if (res && res.ok) {
        bumpStat();
        s2.ride = null;
        M.save();
        M.render(true);
        M.toast(res.back === 'searching' ? 'اعتذرت — الطلب رجع للسيرفر' : 'اتلغى المشوار — الراكب اتنبه');
        return;
      }
      if (s2.ride) { s2.ride.cancelUnsynced = true; s2.ride.cancelReason = reason || null; }
      M.save(true);
      M.render(true);
      M.toast('السيرفر ما أكدش الاعتذار — المشوار لسه عليك، جرّب تاني');
    });
  }

  /* عدّاد قبول الطلب: لو عدّى وقته الطلب بيختفي من عنده */
  function startRequestTimer(id) {
    if (window.__msReqTimer) { clearInterval(window.__msReqTimer); window.__msReqTimer = null; }
    var t0 = Date.now(), LIMIT = 25000;
    function tick() {
      var ring = document.getElementById('reqRing');
      if (!ring) { clearInterval(window.__msReqTimer); window.__msReqTimer = null; return; }
      var left = Math.max(0, LIMIT - (Date.now() - t0));
      ring.style.setProperty('--p', Math.round(left / LIMIT * 100));
      var txt = document.getElementById('ringTxt');
      if (txt) txt.textContent = Math.ceil(left / 1000);
      if (left <= 0) {
        clearInterval(window.__msReqTimer); window.__msReqTimer = null;
        var st = M.state();
        st.openRides = (st.openRides || []).filter(function (r) { return r.id !== id; });
        M.save(true);
        if (M.currentRoute() === 'drive') M.render(true);
      }
    }
    tick();
    window.__msReqTimer = setInterval(tick, 250);
  }

  /* حفظ بيانات السائق: بنقرا الصف اللي رجع من السيرفر قبل ما نقول اتحفظت */
  function pushDriverProfile() {
    var st = M.state();
    var want = { name: st.driver.name, car: st.driver.car || '', plate: st.driver.plate || '' };
    if (!M.remote || !M.remote.enabled()) {
      M.toast('اتحفظت على الجهاز بس — مفيش اتصال');
      return;
    }
    M.remote.setDriver({ online: st.driver.online, name: want.name, car: want.car, plate: want.plate, pos: st.driver.pos }).then(function (row) {
      var s2 = M.state();
      var okRow = !!row && String(row.name || '') === String(want.name || '') &&
        String(row.car || '') === String(want.car || '') && String(row.plate || '') === String(want.plate || '');
      s2.driver.profileUnsynced = !okRow;
      M.save(true);
      M.render(true);
      M.toast(okRow ? 'اتحفظت بياناتك' : 'بياناتك ما وصلتش للسيرفر — جرّب تاني');
    });
  }
  window.__msProfileNow = pushDriverProfile;

  /* تعديل بيانات السائق (بتظهر للراكب من السيرفر) */
  function editDriver() {
    var st = M.state();
    var inp = 'width:100%;padding:11px 13px;border-radius:12px;background:#0b1626;border:1px solid #24374f;color:#eaf2fb;font-family:inherit;font-size:13px';
    var lbl = 'display:block;font-size:11px;color:#8fa6bf;margin-bottom:6px';
    var modal = M.el('<div class="modal"><div class="box">' +
      '<h2>بياناتك كسائق</h2>' +
      '<div style="margin-bottom:10px"><small style="' + lbl + '">الاسم</small><input id="edName" style="' + inp + '" value="' + esc(st.driver.name) + '"></div>' +
      '<div style="margin-bottom:10px"><small style="' + lbl + '">العربية</small><input id="edCar" style="' + inp + '" value="' + esc(st.driver.car || '') + '"></div>' +
      '<div style="margin-bottom:10px"><small style="' + lbl + '">اللوحة</small><input id="edPlate" style="' + inp + '" value="' + esc(st.driver.plate || '') + '"></div>' +
      '<div class="btn-row" style="margin-top:14px"><button class="btn ghost" id="edCancel">إلغاء</button><button class="btn" id="edSave">حفظ</button></div>' +
      '<p class="tiny" style="margin-top:10px">البيانات دي بتظهر للراكب في شاشة المشوار، وبتتخزن على السيرفر.</p>' +
      '</div></div>');
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#edCancel')) { modal.remove(); return; }
      if (e.target.closest('#edSave')) {
        var s2 = M.state();
        s2.driver.name = (modal.querySelector('#edName').value || '').trim() || 'سائق مشوارك';
        s2.driver.car = (modal.querySelector('#edCar').value || '').trim();
        s2.driver.plate = (modal.querySelector('#edPlate').value || '').trim();
        M.save();
        modal.remove();
        M.render(true);
        pushDriverProfile();
      }
    });
    document.body.appendChild(modal);
  }

  /* لو قفل الصفحة أو خرج منها: السائق بيتقفل من الشبكة */
  function goOffline() {
    try {
      var st = M.state();
      if (!st.driver.online) return;
      st.driver.online = false;
      M.save(true);
      if (M.remote && M.remote.enabled()) {
        M.remote.setDriver({ online: false, name: st.driver.name, car: st.driver.car, plate: st.driver.plate, pos: st.driver.pos });
      }
    } catch (e) {}
  }
  window.addEventListener('pagehide', goOffline);

  /* صوت تنبيه بسيط من غير أي ملفات */
  function beep() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.value = 0.06;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      setTimeout(function () { try { o.stop(); ctx.close(); } catch (e) {} }, 220);
    } catch (e) {}
  }

  /* بث موقع السائق الحقيقي أثناء المشوار */
  function startGPS(remoteId) {
    if (!navigator.geolocation || !remoteId) return;
    if (window.__msGpsWatch != null) return;
    var last = 0;
    window.__msGpsWatch = navigator.geolocation.watchPosition(function (pos) {
      var st = M.state();
      st.driver.pos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      M.save(true);
      var now = Date.now();
      if (now - last > 5000 && M.remote && M.remote.enabled()) {
        last = now;
        M.remote.pingLocation(remoteId, st.driver.pos);
      }
    }, function () {}, { enableHighAccuracy: true, maximumAge: 4000, timeout: 12000 });
  }
  window.__msStartGPS = startGPS;

  /* لو الشبكة رجعت بعد ما المشوار خلص محليًا، بنحاول نقفله على السيرفر لوحده */
  window.addEventListener('mashwarak:session', function (ev) {
    if (ev && ev.detail === 'ok' && window.__msFinishRetry) {
      try { window.__msFinishRetry(); } catch (e) {}
    }
    if (ev && ev.detail === 'ok') {
      var sq = M.state();
      if (sq.ride && sq.ride.riderRatingUnsynced && window.__msRiderRatingNow) {
        try { window.__msRiderRatingNow(sq.ride.riderRatingPending || 0); } catch (e) {}
      }
    }
  });

  M.views.drive = viewDrive;
  M.completeRide = completeRide;
})();
