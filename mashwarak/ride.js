/* مشوارك — شاشة الراكب */
(function () {
  'use strict';
  var M = window.MSW;
  var el = M.el, esc = M.esc, money = M.money;

  var STATUS_AR = {
    searching: 'بندوّر على سائق قريب منك',
    accepted: 'السائق قبل المشوار وجاي عليك',
    arrived: 'السائق وصل لنقطة الركوب',
    started: 'المشوار بدأ — في الطريق',
    finished: 'المشوار خلص',
    canceled: 'المشوار اتلغى'
  };
  M.statusText = STATUS_AR;

  function header() {
    return '<header class="bar">' +
      '<div class="mm">MM</div>' +
      '<div class="grow"><h1>أنا راكب</h1><p class="sub" data-notr>' + M.i18n.brandSub() + '</p></div>' +
      '<button class="icon-btn" data-go="wallet" aria-label="المحفظة"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 8.5A2.5 2.5 0 015.5 6H18a3 3 0 013 3v7a3 3 0 01-3 3H6a3 3 0 01-3-3z"/><path d="M16.5 12.5h.01"/></svg></button>' +
      '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '</header>';
  }

  /* ---------- لوحة اختيار المشوار ---------- */
  /* شاشة تفصيل الأجرة — أرقام مكشوفة مش رقم واحد */
  function openFareSheet(q, draft) {
    var fares = M.state().fares;
    function row(k, v, cls) {
      return '<div class="frow ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
    }
    var rows = '';
    rows += row('الأجرة الأساسية', money(q.base) + ' ' + esc(M.CURRENCY));
    rows += row('المسافة ' + esc(M.kmExact(draft.distanceM)) + ' كم × ' + esc(fares.perKm), money(q.kmCost) + ' ' + esc(M.CURRENCY));
    rows += row('الوقت ' + esc(M.minExact(draft.durationS)) + ' دقيقة × ' + esc(fares.perMin), money(q.minCost) + ' ' + esc(M.CURRENCY));
    if (q.classMult !== 1) rows += row('فئة ' + esc(q.classLabel) + ' ×' + esc(q.classMult), '+ ' + money(q.subtotal - (q.base + q.kmCost + q.minCost)) + ' ' + esc(M.CURRENCY));
    if (q.surge !== 1) rows += row('وقت الذروة ×' + esc(q.surge), 'مطبّق');
    if (q.discount) rows += row(M.i18n.t('خصم كود تجريبي') + ' ' + esc(q.coupon || ''), '− ' + money(q.discount) + ' ' + esc(M.CURRENCY), 'disc');
    M.fareExtras(q).forEach(function (x) {
      rows += row('مصاريف إضافية — ' + esc(M.EXTRA_LABEL[x.k] || M.EXTRA_LABEL.other), money(x.amount) + ' ' + esc(M.CURRENCY), 'add');
    });
    var modal = M.el('<div class="modal"><div class="box">' +
      '<h2>تفاصيل الأجرة</h2>' +
      '<div class="fsheet">' + rows +
        '<div class="frow tot"><span>الإجمالي</span><b>' + money(M.fareFinal(q)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
      '</div>' +
      '<p class="src" style="margin-top:10px">' + (draft.source === 'osrm'
        ? 'المسافة والوقت محسوبين على الطريق الفعلي من خدمة المسارات (OSRM).'
        : 'خدمة المسارات مش متاحة دلوقتي، فالمسافة تقديرية بالخط المباشر.') + '</p>' +
      (M.more ? M.more.fareNoteHtml(draft.source, M.fareFinal(q)) : '') +
      '<button class="btn" id="fareOk" style="margin-top:12px">تمام</button>' +
      '</div></div>');
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#fareOk')) modal.remove();
    });
    document.getElementById('app').appendChild(modal);
  }

  function sheetIdle(draft) {
    draft = draft || {};
    var s = M.state();
    var p = draft.pickup, d = draft.dropoff;
    var cls = draft.classKey || 'normal';
    var offLine = false;
    try { offLine = (navigator.onLine === false); } catch (e) {}
    var lc = s.lastCancel;
    var cancelCard = (lc && !s.ride && (Date.now() - lc.at) < 600000) ?
      '<div class="status-card" style="border-color:#2f5a4e"><div class="okmark">✓</div><div><b>المشوار اتلغى</b>' +
      '<small>من غير أي رسوم. كود المشوار <b dir="ltr" style="display:inline-block">' + esc(lc.code) + '</b> اتقفل، والسائق مش هيشوفه تاني.</small></div>' +
      '<button class="btn soft sm" id="dismissCancel" style="margin-top:8px">تم</button></div>' : '';
    var ge = s.geoError;
    var geoCard = (ge && (Date.now() - ge.at) < 120000) ?
      '<div class="status-card" style="border-color:#5a4a2f"><div><b>' +
        (ge.kind === 'denied' ? 'المتصفح رافض إذن الموقع' : 'مش قادرين نحدد موقعك') + '</b><small>' +
        (ge.kind === 'denied' ? 'اسمح للموقع من إعدادات المتصفح وزوّد الصفحة تاني، أو اختار مكانك من الخريطة — الاتنين شغالين.'
                              : 'الإشارة ضعيفة أو الموقع مقفول. جرّب تاني، أو اختار مكانك من الخريطة.') + '</small></div>' +
      '<div class="btn-row" style="margin-top:8px"><button class="btn soft sm" id="geoRetry">جرّب تاني</button>' +
      '<button class="btn ghost sm" data-pick="pickup">اختار من الخريطة</button></div></div>' : '';
    var html = '<div class="handle"></div>' + cancelCard + geoCard +
      (offLine ? '<div class="status-card" style="border-color:#5a4a2f"><div><b>مفيش نت دلوقتي</b>' +
        '<small>مش هينفع نبعت الطلب من غير اتصال. أول ما النت يرجع كل حاجة هتشتغل عادي، والأجرة اللي شايفها لسه محفوظة.</small></div></div>' : '') +
      '<button class="field" data-pick="pickup">' +
        '<span class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="5"/></svg></span>' +
        '<span class="txt"><span class="lbl">نقطة الركوب</span><span class="val ' + (p ? '' : 'empty') + '">' + (p ? esc(p.label) : 'اختار مكانك') + '</span></span>' +
        '<span class="edit">' + (p ? 'تعديل' : 'اختار') + '</span>' +
      '</button>' +
      '<button class="field" data-pick="dropoff">' +
        '<span class="ic dest"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v18M6 4h11l-2.4 3.4L17 11H6"/></svg></span>' +
        '<span class="txt"><span class="lbl">رايح فين؟</span><span class="val ' + (d ? '' : 'empty') + '">' + (d ? esc(d.label) : 'حدد مكان الوصول') + '</span></span>' +
        '<span class="edit">' + (d ? 'تعديل' : 'اختار') + '</span>' +
      '</button>';

    function lastTripBtn() {
      var lastTrip = (M.state().history || []).slice(-1)[0];
      if (!lastTrip || !lastTrip.pickup || lastTrip.pickup.lat == null || !lastTrip.dropoff || lastTrip.dropoff.lat == null) return '';
      return '<button class="linkbtn" data-lastride="1" style="margin-top:6px"><span>اطلب زي آخر مشوار</span> (' +
        esc(lastTrip.pickup.label) + ' ← ' + esc(lastTrip.dropoff.label) + ')</button>';
    }

    if (!p || !d) {
      html += '<p class="tiny" style="margin:6px 0 0">اختار نقطة الركوب ومكان الوصول، وهنحسب لك الأجرة قبل ما تأكد.</p>' + lastTripBtn();
      return html;
    }

    if (draft.loading) {
      html += '<div class="status-card" style="margin-top:8px"><div class="spin"></div><div><b>بنحسب الطريق…</b><small>بنجيب المسافة والزمن من خدمة المسارات</small></div></div>';
      return html;
    }

    /* المحطات */
    var stops = draft.stops || [];
    var stopsHtml = stops.map(function (sp, i) {
      return '<div class="stop-row"><span class="ic">' + (i + 1) + '</span><span class="name">' + esc(sp.label) +
        '</span><button class="rm" data-rmstop="' + i + '">حذف</button></div>';
    }).join('');
    var addStop = stops.length < 2 ? '<button class="addstop" data-addstop="1">+ إضافة محطة في الطريق</button>' : '';

    /* معاد المشوار */
    var when = draft.when || 0;
    var whenHtml = '<div class="whenrow">' +
      [[0, 'دلوقتي'], [30, 'بعد ٣٠ دقيقة'], [60, 'بعد ساعة']].map(function (o) {
        return '<button class="whenbtn ' + (when === o[0] ? 'on' : '') + '" data-when="' + o[0] + '">' + o[1] + '</button>';
      }).join('') +
      '<button class="whenbtn ' + (draft.repeat === 'daily' ? 'on' : '') + '" data-repeat="daily">كل يوم</button></div>';

    /* احفظ مكان الوصول كبيت أو شغل بضغطة */
    var sv = '<div class="saveas">' +
      '<button data-saveas="home">' + (s.home && s.home.label === d.label ? '✓ البيت' : 'احفظ كـ البيت') + '</button>' +
      '<button data-saveas="work">' + (s.work && s.work.label === d.label ? '✓ الشغل' : 'احفظ كـ الشغل') + '</button>' +
      '</div>';

    /* مقارنة الفئات ككروت */
    var quotes = M.CLASSES.map(function (c) {
      return { c: c, q: M.quote(draft.distanceM, draft.durationS, { classKey: c.key, coupon: draft.coupon }) };
    });
    var cheapest = Math.min.apply(null, quotes.map(function (x) { return x.q.total; }));
    var iconCar = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9a2 2 0 011.9 1.3L20 13v4H4z"/></svg>';
    var iconAc = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/></svg>';
    var iconVan = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16h18M4.5 16v2M19.5 16v2M3 12.5l1.4-4A2 2 0 016.3 7h8.4a2 2 0 011.8 1.2l1.5 3.3H3z"/><path d="M9 7v5"/></svg>';
    var cards = quotes.map(function (x) {
      var badge = x.q.total === cheapest ? '<span class="cbadge">الأرخص</span>'
        : (x.c.key === 'van' ? '<span class="cbadge alt">الأوسع</span>' : '');
      var ic = x.c.key === 'van' ? iconVan : (x.c.key === 'ac' ? iconAc : iconCar);
      return '<button class="ccard ' + (x.c.key === cls ? 'on' : '') + '" data-cls="' + x.c.key + '">' +
        '<span class="cic">' + ic + '</span>' +
        '<span class="cbody"><b>' + esc(x.c.label) + badge + '</b>' +
        '<small>' + x.c.seats + ' أفراد · ' + x.c.bags + ' شنطة · ' + esc(M.minText(draft.durationS)) + ' دقيقة</small></span>' +
        '<span class="cprice">' + money(x.q.total) + '<small>' + esc(M.CURRENCY) + '</small></span>' +
      '</button>';
    }).join('');

    var q = M.quote(draft.distanceM, draft.durationS, { classKey: cls, coupon: draft.coupon });
    var surgeLine = q.surge !== 1 ? '<div><span>وقت ذروة (×' + esc(q.surge) + ')</span><b>+ ' + money(q.subtotal - (q.base + q.kmCost + q.minCost) * q.classMult) + '</b></div>' : '';
    var discLine = q.discount ? '<div style="color:var(--accent)"><span>خصم كوبون ' + esc(q.coupon) + '</span><b style="color:var(--accent)">- ' + money(q.discount) + '</b></div>' : '';

    html += '<div class="ccards">' + cards + '</div>' +
      '<div class="fare" style="margin-top:10px">' +
        '<div class="total"><span>الأجرة المتوقعة · ' + esc(q.classLabel) + '</span><b>' + money(q.total) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        '<div class="fare-math">' + (q.discount
          ? money(q.subtotal) + ' − ' + money(q.discount) + ' كوبون = ' + money(q.total) + ' ' + esc(M.CURRENCY)
          : money(q.base) + ' أساسي + ' + money(q.kmCost) + ' مسافة + ' + money(q.minCost) + ' وقت'
            + ((q.classMult && q.classMult !== 1) ? ' × ' + q.classMult + ' فئة' : '')
            + ((q.surge && q.surge !== 1) ? ' × ' + q.surge + ' ذروة' : '')
            + ' = ' + money(q.total) + ' ' + esc(M.CURRENCY)) + '</div>' +
        '<div class="quick"><span>' + esc(M.kmText(draft.distanceM)) + ' كم على الطريق</span><span>·</span><span>' + esc(M.minText(draft.durationS)) + ' دقيقة</span>' +
        ((draft.stops && draft.stops.length) ? '<span class="ok">· شامل ' + draft.stops.length + ' محطة في الطريق</span>' : '') +
        (q.discount ? '<span class="ok">' + esc(M.i18n.t('· وفّرت {n}').replace('{n}', money(q.discount))) + '</span>' : '') + '</div>' +
        '<button class="linkbtn" id="fareDetails" style="margin-top:8px">تفاصيل الأجرة — من الأساسي للكيلو للدقيقة</button>' +
        (M.more ? M.more.fareNoteHtml(draft.source, q.total) : '') +
      '</div>' +
      '<div class="coupon-row">' +
        (draft.coupon
          ? '<span class="pill ok">' + esc(M.i18n.t('كود تجريبي {c} — {n}، والأجرة اللي تحت محسوبة بعد الخصم').replace('{c}', draft.coupon.code).replace('{n}', M.i18n.t(draft.coupon.note))) + '</span><button class="linkbtn" data-clear-coupon>' + esc(M.i18n.t('شيل')) + '</button>'
          : '<input id="couponInput" placeholder="كود خصم تجريبي (اختياري)" autocomplete="off"><button class="btn ghost sm" id="couponBtn">تطبيق</button>') +
      '</div>' +
      '<div class="pay-row">' +
        '<button class="pay ' + (s.rider.payMethod === 'wallet' ? 'on' : '') + '" data-pay="wallet"><b>المحفظة · تجريبي</b><small>الدفع الفعلي كاش مع السائق</small></button>' +
        '<button class="pay ' + (s.rider.payMethod === 'cash' ? 'on' : '') + '" data-pay="cash"><b>كاش</b><small>للسائق</small></button>' +
      '</div>' +
      '<button class="linkbtn" id="savePlace" style="margin-top:6px">أضف «' + esc(d.label) + '» لأماكني المحفوظة</button>' +
      '<div class="cta"><button class="btn" id="reqBtn"' + ((draft.loading || offLine) ? ' disabled' : '') + '>' +
        (offLine ? 'محتاج نت عشان تطلب' : (draft.loading ? 'بنجهّز السعر…' : 'اطلب المشوار')) + '</button></div>';
    html += stopsHtml + addStop + whenHtml + sv;
    /* اختصار: نفس آخر مشوار من غير كتابة عناوين */
    html += lastTripBtn();
    return html;
  }

  /* ---------- لوحة مشوار شغّال ---------- */
  function sheetActive(ride) {
    var steps = [['طلب المشوار', 'searching'], ['السائق قبل الطلب', 'accepted'], ['السائق وصل لنقطة الركوب', 'arrived'], ['المشوار بدأ', 'started'], ['المشوار خلص', 'finished']];
    var order = ['searching', 'accepted', 'arrived', 'started', 'finished'];
    var idx = order.indexOf(ride.status);
    var stepsHtml = steps.map(function (st, i) {
      var cls = i < idx ? 'done' : (i === idx ? 'now' : '');
      return '<li class="' + cls + '"><span class="n">' + (i < idx ? '✓' : (i + 1)) + '</span>' + st[0] + '</li>';
    }).join('');

    var html = '<div class="handle"></div>';
    if (ride.cancelUnsynced) {
      html += '<div class="status-card" style="border-color:#7a4a2f"><div><b>الإلغاء ما وصلش للسيرفر</b><small>السائق لسه شايف المشوار شغّال وممكن يكون في الطريق. جرّب الإلغاء تاني.</small></div></div>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryCancelBtn">جرّب الإلغاء تاني</button></div>';
    }

    if (ride.status === 'searching') {
      return html +
        (ride.unsynced ? '<div class="status-card" style="border-color:#7a4a2f"><div><b>الطلب لسه ما وصلش للسيرفر</b><small>مفيش نت أو الحساب مش متاح، والسائق مش هيشوف الطلب لحد ما يوصل. جرّب تبعته تاني.</small></div></div>' +
          '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="resendBtn">ابعت الطلب تاني</button></div>' : '') +
        (ride.scheduledAt && ride.scheduledAt > Date.now() ?
          '<div class="radar-card">' +
            '<div class="radar-txt"><b>' + esc(M.i18n.t('مشوارك محجوز')) + '</b>' +
            '<small id="nearbyTxt">' + esc(M.i18n.t('هيظهر للسواقين الساعة {t} — دلوقتي محدش شايفه.').replace('{t}', M.clock(ride.scheduledAt))) + '</small></div>' +
          '</div>'
          :
          '<div class="radar-card">' +
          '<div class="radar"><i></i><i></i><i></i><span class="core">' +
            '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9a2 2 0 011.9 1.3L20 13v4H4z"/><circle cx="8" cy="13.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="13.5" r="1.1" fill="currentColor" stroke="none"/></svg>' +
          '</span></div>' +
          '<div class="radar-txt"><b>بندور على أقرب سائق ليك</b>' +
          '<small id="nearbyTxt">بنتأكد من السائقين المتاحين على الشبكة…</small>' +
          '<small class="search-elapsed" id="searchElapsed"></small>' +
          (function () { try { return (window.Notification && Notification.permission === 'denied') ? '<small class="search-elapsed" style="color:var(--amber)">التنبيهات مقفولة من المتصفح — سيب الشاشة مفتوحة عشان تشوف لما السائق يقبل</small>' : ''; } catch (er) { return ''; } })() +
          '</div>' +
        '</div>' +
        '<div id="searchHintBox"></div>') +
        '<div class="fare" style="margin-top:10px"><div class="total"><span>الأجرة المتوقعة</span><b>' + money(M.fareFinal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        '<div class="lines"><div><span>فئة</span><b>' + esc(ride.fare.classLabel) + '</b></div>' +
        '<div><span>المسافة</span><b>' + esc(M.kmText(ride.distanceM)) + ' كم</b></div>' +
        '<div><span>الوقت المتوقع</span><b>' + esc(M.minText(ride.durationS)) + ' دقيقة</b></div>' +
        '<div><span>كود المشوار</span><b dir="ltr">' + esc(ride.code || '—') + '</b></div></div></div>' +
        (ride.scheduledAt ? '<div class="sched-chip">' + esc(M.i18n.t('مجدول {t} — بيتفتح للسواقين في ميعاده').replace('{t}', M.clock(ride.scheduledAt))) + '</div>' : '') +
        '<div class="btn-row" style="margin-top:10px"><button class="btn danger" id="cancelBtn">إلغاء الطلب</button>' +
        '<button class="btn soft" data-go="drive">شاشة السائق</button></div>';
    }

    if (ride.status === 'finished') {
      var r = ride.rating;
      return html +
        (ride.tipUnsynced ? '<div class="status-card" style="border-color:#7a4a2f"><div><b>البقشيش ما وصلش للسيرفر</b><small>السائق مش شايف البقشيش في المشوار. جرّب تبعته تاني.</small></div></div>' +
          '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryTipBtn">جرّب البقشيش تاني</button></div>' : '') +
        (ride.ratingUnsynced ? '<div class="status-card" style="border-color:#7a4a2f"><div><b>تقييمك ما وصلش للسيرفر</b><small>التقييم اتسجل على جهازك بس. جرّب تبعته تاني.</small></div></div>' +
          '<div class="btn-row" style="margin-top:8px"><button class="btn soft" id="retryRatingBtn">جرّب التقييم تاني</button></div>' : '') +
        '<div class="status-card" style="border-color:#2f5a4e"><div class="okmark">✓</div>' +
        '<div><b>وصلت بالسلامة</b><small>' + esc(ride.dropoff.label) + ' · ' + esc(M.clock(ride.finishedAt || Date.now())) + '</small></div></div>' +
        '<div class="fare" style="margin-top:10px"><div class="total"><span>الأجرة النهائية</span><b>' + money(M.fareFinal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        '<div class="lines"><div><span>المسافة</span><b>' + esc(M.kmText(ride.distanceM)) + ' كم</b></div>' +
        '<div><span>الوقت</span><b>' + esc(M.minText(ride.durationS)) + ' دقيقة</b></div>' +
        '<div><span>طريقة الدفع</span><b>' + (ride.paid === 'wallet' ? 'المحفظة (تجريبي)' : 'كاش') + '</b></div>' +
        (M.fareExtras(ride.fare).length ? '<div style="color:#ffd166"><span>مصاريف إضافية</span><b>' + money(M.extrasTotal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' : '') +
        '<div><span>رقم الفاتورة</span><b dir="ltr">' + esc(ride.invoice || '—') + '</b></div></div></div>' +
        (r === 5 ? '<div class="btn-row" style="margin-top:10px"><button class="btn soft" id="favBtn">' +
          ((M.state().favDrivers || []).some(function (f) { return f.name === ride.driver.name && f.plate === ride.driver.plate; }) ? '✓ في السائقين المفضلين' : 'أضف للسائقين المفضلين ★') +
          '</button></div>' : '') +
        '<div class="btn-row" style="margin-top:10px"><button class="btn ghost" id="receiptBtn">الإيصال</button>' +
        '<button class="btn soft" data-go="history">كل مشاويري</button></div>' +
        '<div class="card" style="margin-top:10px"><h2 style="text-align:center;font-size:13px">قيّم ' + esc(ride.driver.name) + '</h2>' +
        '<div class="stars" id="stars">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<button data-star="' + n + '" class="' + (r && n <= r ? 'on' : '') + '">★</button>';
        }).join('') + '</div></div>' +
        '<div class="card"><h2>بقشيش للسائق</h2><div class="chips" id="tipChips">' +
          [0, 5, 10, 20].map(function (v) {
            return '<button class="chip ' + ((ride.tip || 0) === v ? 'on' : '') + '" data-tip="' + v + '">' + (v ? '+' + v + ' ' + esc(M.CURRENCY) : 'بدون') + '</button>';
          }).join('') + '</div>' +
          '<p class="tiny" style="margin-top:8px">البقشيش كاش مع الأجرة، وبيروح للسائق كامل من غير عمولة.</p></div>' +
        '<div class="card"><h2>وسوم التقييم</h2><div class="chips" id="tagChips">' +
          ['نظافة', 'التزام بالمواعيد', 'سواقة هادية', 'عربية مريحة', 'كلام حلو'].map(function (t) {
            return '<button class="chip ' + ((ride.tags || []).indexOf(t) >= 0 ? 'on' : '') + '" data-tag="' + esc(t) + '">' + esc(t) + '</button>';
          }).join('') + '</div></div>' +
        '<div class="btn-row" style="margin-top:10px"><button class="btn ghost" data-invoice="' + esc(ride.id) + '">الفاتورة</button>' +
        '<button class="btn" id="doneBtn">تم</button></div>';
    }

    /* accepted / arrived / started */
    var d = ride.driver;
    var codeChip = ride.code ? '<button type="button" class="code-chip" id="copyCode"><span>كود المشوار — اضغط للنسخ</span><b dir="ltr">' + esc(ride.code) + '</b></button>' : '';
    var arrivedCard = (ride.status === 'arrived') ?
      '<div class="arrive-card">' +
        '<div class="ac-head"><span class="ac-dot"></span>السائق وصل ومستنيك</div>' +
        (ride.code ? '<div class="ac-code"><small>كود المشوار — قوله للسائق قبل ما يبدأ</small><b dir="ltr">' + esc(ride.code) + '</b></div>' : '') +
        '<div class="ac-car">' + esc(d.car || 'عربية السائق') + (d.plate ? ' · لوحة ' + esc(d.plate) : '') + '</div>' +
        (ride.arrivedLocalAt ? '<div class="ac-wait" id="acWait">' + esc(M.i18n.t('مستني من {t}').replace('{t}', M.clock(ride.arrivedLocalAt))) + '</div>' : '') +
      '</div>' : '';
    return html + arrivedCard + codeChip +
      '<div class="driver-card">' +
        '<div class="avatar">' + esc((d.name || 'س').trim().charAt(0)) + '</div>' +
        '<div class="info"><b>' + esc(d.name) +
        ' <span class="badge-demo" id="drvBadge">تجريبي</span>' +
        ((M.state().favDrivers || []).some(function (f) { return f.name === d.name && f.plate === d.plate; }) ? ' <span class="cbadge">مفضل ★</span>' : '') + '</b>' +
        '<small>' + esc(d.car || '—') + (d.plate ? ' · ' + esc(d.plate) : '') + '</small>' +
        '<small>' + esc(ride.fare.classLabel) + ' · <span id="etaText">' + etaText(ride) + '</span></small>' +
        ((d.verified || (M.verify && M.verify.driverVerifiedFor(ride))) ? '<small class="ver-note ok">موثّق ✓ — التوثيق مقبول في التطبيق</small>'
                    : '<small class="ver-note">غير موثّق — بيانات تجريبية، مفيش تحقق هوية لسه</small>') + '</div>' +
        '<div class="plate">' + esc(d.plate || '—') + '</div>' +
      '</div>' +
      '<div class="live-row">' +
        '<div class="live-box"><small>المسافة الباقية</small><b id="liveDist">—</b></div>' +
        '<div class="live-box"><small>الوقت المتوقع</small><b id="liveEta">—</b></div>' +
        '<div class="live-box"><small>الأجرة</small><b>' + money(M.fareFinal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
      '</div>' +
      '<div class="icon-actions">' +
        '<button class="ia" id="chatBtn">' + chatIcon() + 'محادثة' + (unreadBadge(ride) ? ' <b class="chatbadge">' + unreadBadge(ride) + '</b>' : '') + '</button>' +
        '<button class="ia" id="shareBtn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/></svg>شارك الرحلة</button>' +
        '<button class="ia danger" id="sosBtn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3l9 16H3z"/><path d="M12 9.5v4M12 16.4v.6"/></svg>طوارئ</button>' +
      '</div>' +
      '<div class="card" style="margin-top:10px"><h2>' + (ride.status === 'started' ? 'المشوار شغّال' : 'السائق في الطريق') + '</h2>' +
      (ride.status === 'started' ? '<div class="pbar"><i id="pbarFill"></i></div>' : '') +
      ((ride.status === 'started' && ride.stopNotice && ride.stopNotice.label) ? '<div class="status-card" id="stopNotice" style="border-color:#7a6a2f;margin-top:8px"><div><b>' + esc(M.i18n.t('السائق ضاف محطة على الطريق')) + '</b><small>' + esc(ride.stopNotice.label) + '</small></div><button class="icon-btn" id="dismissStopNotice" aria-label="إغلاق">✕</button></div>' : '') +
      ((ride.status === 'started' && (ride.stops || []).length)
        ? '<div class="row" id="stopsProg" style="margin-top:6px"><small>' + esc(
            (ride.stopIdx || 0) >= ride.stops.length
              ? 'وصلت كل المحطات (' + ride.stops.length + ')'
              : 'المحطة ' + ((ride.stopIdx || 0) + 1) + ' من ' + ride.stops.length + ': ' + ((ride.stops[ride.stopIdx || 0] || {}).label || '')
          ) + '</small></div>'
        : '') +
      '<ul class="steps">' + stepsHtml + '</ul></div>' +
      '<div class="fare" style="margin-top:10px"><div class="total"><span>الأجرة المتوقعة</span><b>' + money(M.fareFinal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
      '<button class="linkbtn" id="fareDetailsTrip" style="margin-top:6px">تفاصيل الأجرة</button>' +
      '<div class="lines"><div><span>من</span><b>' + esc(ride.pickup.label) + '</b></div><div><span>إلى</span><b>' + esc(ride.dropoff.label) + '</b></div>' +
      (ride.fare.discount ? '<div style="color:var(--accent)"><span>' + esc(M.i18n.t('خصم كود تجريبي')) + '</span><b style="color:var(--accent)">- ' + money(ride.fare.discount) + '</b></div>' : '') +
      (M.fareExtras(ride.fare).length ? '<div style="color:#ffd166"><span>مصاريف إضافية</span><b>' + money(M.extrasTotal(ride.fare)) + ' ' + esc(M.CURRENCY) + '</b></div>' : '') + '</div></div>' +
      '<button class="linkbtn" id="reportBtn" style="margin-top:10px">بلّغ عن مشكلة</button>' +
      '<button class="btn danger" id="cancelBtn" style="margin-top:10px">إلغاء المشوار</button>';
  }

  function chatIcon() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H8l-4 3v-4.6A8 8 0 1121 12z"/></svg>';
  }
  function unreadBadge(ride) {
    try { return (ride && ride.remoteId && M.chat) ? M.chat.unread(ride.remoteId) : 0; } catch (e) { return 0; }
  }

  function etaText(ride) {
    if (ride.status === 'arrived') return 'مستنيك في نقطة الركوب';
    if (ride.status === 'started') return 'في الطريق لمكان الوصول';
    return 'واصل خلال ' + Math.max(1, Math.round((ride.approachDur || 120000) / 60000)) + ' دقيقة تقريبًا';
  }

  /* أرقام حقيقية من موقع السائق اللي جاي من السيرفر */
  /* المسافة الباقية لازم تعدّي على المحطات اللي لسه ما وصلنهاش، مش للوصول على طول */
  function stopsLeftCount(ride) {
    if (!ride || ride.status !== 'started') return 0;
    var n = (ride.stops || []).filter(Boolean).length;
    return Math.max(0, n - (ride.stopIdx || 0));
  }
  function remainThroughStops(ride, pos) {
    var left = (ride.stops || []).filter(Boolean).slice(ride.stopIdx || 0);
    var pts = [pos].concat(left).concat([ride.dropoff]);
    var total = 0;
    for (var i = 1; i < pts.length; i++) { if (pts[i] && pts[i - 1]) total += M.haversine(pts[i - 1], pts[i]); }
    return total;
  }

  function paintLive(ride) {
    var pos = ride.driverPos;
    if (!pos) return;
    var target = ride.status === 'started' ? ride.dropoff : ride.pickup;
    if (!target) return;
    var dM = M.haversine(pos, target);
    var prog = null;
    var stopLeft = stopsLeftCount(ride);
    if (stopLeft > 0) {
      /* فيه محطة لسه جاية: المسافة والوقت بيتحسبوا من موقع السائق للمحطة وبعدها للوصول */
      dM = remainThroughStops(ride, pos);
    } else if (ride.status === 'started' && ride.tripGeo && ride.tripGeo.length > 1) {
      prog = M.routeProgress(ride.tripGeo, pos);
      if (prog) dM = prog.remainM;
    }
    var dEl = document.getElementById('liveDist');
    var eEl = document.getElementById('liveEta');
    var tEl = document.getElementById('etaText');
    var fill = document.getElementById('pbarFill');
    /* الوحدات بتتترجم: في الوضع الإنجليزي كانت بتفضل «كم» و«دقيقة» */
    if (dEl) dEl.textContent = M.trText(M.kmText(dM) + ' كم');
    if (eEl) eEl.textContent = (dM < 120 ? M.i18n.t('قريب جدًا') : M.trText(Math.max(1, Math.round(M.etaSec(dM) / 60)) + ' دقيقة'));
    if (fill && prog) fill.style.width = Math.round(prog.frac * 100) + '%';
    if (tEl) {
      if (ride.status === 'arrived') tEl.textContent = M.i18n.t('مستنيك في نقطة الركوب');
      else if (ride.status === 'started') tEl.textContent = M.trText('باقي ' + M.kmText(dM) + ' كم للوصول' + (stopLeft ? ' · فيه ' + stopLeft + ' محطة على الطريق' : ''));
      else tEl.textContent = M.trText('واصل خلال ' + Math.max(1, Math.round(M.etaSec(dM) / 60)) + ' دقيقة · باقي ' + M.kmText(dM) + ' كم');
    }
  }

  /* ---------- الخريطة والتتبع ---------- */
  function setupMap(node, ride, draft) {
    var mapNode = node.querySelector('#map');
    if (!mapNode || !window.L) return;
    var center = M.CAIRO, zoom = 13;
    var geo = (ride && ride.geo) || (draft && draft.geo) || null;
    if (geo && geo.length) { var mid = geo[Math.floor(geo.length / 2)]; center = { lat: mid[1], lng: mid[0] }; }
    else if (draft && draft.pickup) { center = draft.pickup; zoom = 14; }
    var map = M.mountMap(mapNode, center, zoom);
    if (!map) return;

    var p = (ride && ride.pickup) || (draft && draft.pickup);
    var d = (ride && ride.dropoff) || (draft && draft.dropoff);
    if (p) L.marker([p.lat, p.lng], { icon: M.pinIcon('pick') }).addTo(map);
    if (d) L.marker([d.lat, d.lng], { icon: M.pinIcon('dest') }).addTo(map);
    var stopList = (ride && ride.stops) || (draft && draft.stops) || [];
    var passedCount = (ride && ride.status === 'started') ? (ride.stopIdx || 0) : 0;
    stopList.forEach(function (sp, i) {
      if (!sp) return;
      var passed = i < passedCount;
      L.marker([sp.lat, sp.lng], {
        icon: L.divIcon({
          className: '',
          html: '<div class="stop-marker' + (passed ? ' passed' : '') + '">' + (passed ? '✓' : (i + 1)) + '</div>',
          iconSize: [22, 22], iconAnchor: [11, 11]
        })
      }).addTo(map);
    });

    var path = null;
    if (geo && geo.length > 1) {
      path = L.polyline(geo.map(function (c) { return [c[1], c[0]]; }), { color: '#22d3a6', weight: 5, opacity: .92, lineJoin: 'round' }).addTo(map);
      if (!ride) { try { map.fitBounds(path.getBounds(), { padding: [44, 44], animate: false }); } catch (e) {} }
    }

    var flag = node.querySelector('#flag');
    var statusLine = ride
      ? ((ride.status === 'searching' && ride.scheduledAt && ride.scheduledAt > Date.now())
          ? M.i18n.t('مشوارك محجوز — هيظهر للسواقين في ميعاده')
          : (STATUS_AR[ride.status] || ''))
      : 'اختار مكانك على الخريطة';
    if (flag) flag.innerHTML = '<span class="dot ' + (ride ? 'pulse' : '') + '"></span>' + esc(statusLine);
    if (flag && M.i18n && M.i18n.apply) { try { M.i18n.apply(flag); } catch (e) {} }

    var car = null;
    if (ride && (ride.status === 'accepted' || ride.status === 'arrived' || ride.status === 'started')) {
      var startGeo = ride.status === 'started' ? (ride.tripGeo || []) : (ride.approachGeo || []);
      if (!startGeo.length && ride.driver && ride.driver.pos) startGeo = [[ride.driver.pos.lng, ride.driver.pos.lat]];
      var s0 = startGeo[0] || [p.lng, p.lat];
      car = L.marker([s0[1], s0[0]], { icon: M.carIcon(), zIndexOffset: 600 }).addTo(map);
      try {
        map.fitBounds(L.latLngBounds([[p.lat, p.lng], [d.lat, d.lng]]).extend([s0[1], s0[0]]), { padding: [46, 46], maxZoom: 15, animate: false });
      } catch (e) {}
    }

    if (car && ride) {
      var realPos = ride.driverPos || null;
      if (realPos) car.setLatLng([realPos.lat, realPos.lng]);
      var tick = function () { try {
        if (!M.map()) return;
        var st = M.state().ride;
        if (!st) return;
        var live = st.driverPos;
        if (live) {
          M.glide(car, live.lat, live.lng, 950);
          paintLive(st);
          return;
        }
        var now = Date.now(), f = 0;
        if (st.status === 'accepted') f = Math.min(1, Math.max(0, (now - (st.acceptedAt || now)) / (st.approachDur || 120000)) || 0);
        else if (st.status === 'arrived') f = 1;
        else if (st.status === 'started') f = Math.min(1, (now - st.startedAt) / (st.tripDur || 120000));
        var g = st.status === 'started' ? (st.tripGeo || []) : (st.approachGeo || []);
        if (g.length) {
          var pt = g[Math.min(g.length - 1, Math.floor(f * (g.length - 1)))];
          M.glide(car, pt[1], pt[0], 950);
        }
        var eta = node.querySelector('#etaText');
        if (eta && st.status === 'accepted') eta.textContent = M.i18n.t('واصل خلال ' + Math.max(1, Math.round(((st.approachDur || 120000) * (1 - f)) / 60000)) + ' دقيقة تقريبًا');
        if (eta && st.status === 'started') eta.textContent = M.i18n.t('باقي ' + Math.max(1, Math.round(((st.tripDur || 120000) * (1 - f)) / 60000)) + ' دقيقة للوصول');
        var fill = node.querySelector('#pbarFill');
        if (fill) fill.style.width = Math.round(f * 100) + '%';
      } catch (e) {} };
      tick();
      window.__msTicker = setInterval(tick, 1000);
    }
  }

  /* ---------- اختيار الأماكن ---------- */
  var pinSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6.3 7-11a7 7 0 10-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';
  var navSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l3 7 7 2-7 2-3 7-3-7-7-2 7-2z"/></svg>';

  function openPicker(which) {
    var title = which === 'pickup' ? 'نقطة الركوب' : (which === 'stop' ? 'محطة في الطريق' : 'مكان الوصول');
    var modal = el('<div class="modal"><div class="panel">' +
      '<div class="head"><b>' + title + '</b><button class="icon-btn" id="closePick" aria-label="إغلاق">✕</button></div>' +
      '<div class="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>' +
      '<input id="q" type="search" placeholder="اكتب اسم المكان… (مثال: مدينة نصر)" autocomplete="off"></div>' +
      '<div class="results" id="results"></div></div></div>');
    document.getElementById('app').appendChild(modal);

    var results = modal.querySelector('#results');
    var input = modal.querySelector('#q');
    function row(place) {
      var st0 = M.state();
      var other = which === 'pickup' ? (st0.draft && st0.draft.dropoff) : (st0.draft && st0.draft.pickup);
      var distTxt = '';
      if (other && place.lat && place.lng) {
        var d = M.haversine(other, place);
        if (d > 40) distTxt = M.kmText(d) + ' كم';
      }
      return '<button data-lat="' + place.lat + '" data-lng="' + place.lng + '" data-label="' + esc(place.label) + '">' +
        '<span class="ic">' + pinSvg + '</span><span class="name">' + esc(place.label) +
        (place.area ? '<small>' + esc(place.area) + '</small>' : '') + '</span>' +
        (distTxt ? '<span class="dist">' + esc(distTxt) + '</span>' : '') + '</button>';
    }
    var st = M.state();
    var saved = st.savedPlaces || [];
    var recents = (st.history || []).slice(-4).reverse().map(function (r) {
      return { label: r.dropoff.label, area: 'من مشوار فات', lat: r.dropoff.lat, lng: r.dropoff.lng };
    });
    var quick = '';
    if (st.home) quick += '<button class="qplace" data-lat="' + st.home.lat + '" data-lng="' + st.home.lng + '" data-label="' + esc(st.home.label) + '"><span class="ic">🏠</span><span class="name">البيت<small>' + esc(st.home.label) + '</small></span></button>';
    if (st.work) quick += '<button class="qplace" data-lat="' + st.work.lat + '" data-lng="' + st.work.lng + '" data-label="' + esc(st.work.label) + '"><span class="ic">💼</span><span class="name">الشغل<small>' + esc(st.work.label) + '</small></span></button>';
    results.innerHTML = (quick ? '<div class="sec">بضغطة واحدة</div>' + quick : '') +
      '<div class="sec">موقعك الحالي</div>' +
      '<button id="myLoc"><span class="ic">' + navSvg + '</span><span class="name">استخدم موقعي الحالي<small>بيحتاج إذن الموقع من المتصفح</small></span></button>' +
      (saved.length ? '<div class="sec">أماكنك المحفوظة</div>' + saved.map(function (p) { return row({ label: p.label, area: p.area, lat: p.lat, lng: p.lng }); }).join('') : '') +
      (recents.length ? '<div class="sec">آخر وجهات</div>' + recents.map(function (p) { return row({ label: p.label, area: p.area, lat: p.lat, lng: p.lng }); }).join('') : '') +
      '<div class="sec">أماكن مشهورة</div>' + M.PLACES.map(row).join('');

    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#closePick')) { modal.remove(); return; }
      var b = e.target.closest('button[data-lat]');
      if (b) { modal.remove(); setPoint(which, { lat: parseFloat(b.dataset.lat), lng: parseFloat(b.dataset.lng), label: b.dataset.label }); return; }
      if (e.target.closest('#myLoc')) {
        if (!navigator.geolocation) { M.toast('المتصفح مش بيدعم تحديد الموقع'); return; }
        navigator.geolocation.getCurrentPosition(function (pos) {
          modal.remove();
          setPoint(which, { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'موقعي الحالي' });
        }, function () { M.toast('مقدرناش نجيب موقعك — اختار من القائمة'); }, { timeout: 8000 });
      }
    });

    var timer = null;
    var searchIco = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>';
    function runSearch() {
      var q = input.value.trim();
      if (q.length < 3) { results.innerHTML = '<div class="sec">أماكن مشهورة</div>' + M.PLACES.map(row).join(''); return; }
      results.innerHTML = '<div class="sec">بندوّر على «' + esc(q) + '»…</div>' +
        '<div class="skel-row"></div><div class="skel-row"></div><div class="skel-row"></div>';
      var local = M.PLACES.filter(function (p) { return (p.label + ' ' + (p.area || '')).indexOf(q) >= 0; });
      M.geocode(q).then(function (remote) {
        /* الخطأ مش زي «مفيش نتايج» — لكل واحد كلمة مختلفة */
        if (remote === null) {
          results.innerHTML = '<div class="empty-card"><div class="ec-ic">' + searchIco + '</div><b>مش قادر أوصل لخدمة البحث</b>' +
            '<p>النت شكله ضعيف. جرّب تاني، أو اختار مكان من الأماكن المشهورة تحت.</p>' +
            '<button class="btn soft" data-retry-search="1">جرّب تاني</button></div>' +
            '<div class="sec">أماكن مشهورة</div>' + M.PLACES.map(row).join('');
          return;
        }
        var seen = {}, all = [];
        local.concat(remote).forEach(function (p) { var k = p.label + ' ' + p.lat.toFixed(3); if (!seen[k]) { seen[k] = 1; all.push(p); } });
        results.innerHTML = '<div class="sec">نتائج البحث</div>' + (all.length ? all.slice(0, 8).map(row).join('')
          : '<div class="empty-card"><div class="ec-ic">' + searchIco + '</div><b>مفيش نتايج لـ«' + esc(q) + '»</b>' +
            '<p>جرّب اسم تاني، أو دوس على الخريطة واختار المكان بإيدك.</p></div>');
      });
    }
    input.addEventListener('input', function () {
      clearTimeout(timer);
      var q = input.value.trim();
      if (q.length < 3) { runSearch(); return; }
      timer = setTimeout(runSearch, 450);
    });
    results.addEventListener('click', function (e) {
      if (e.target.closest('[data-retry-search]')) { e.stopPropagation(); runSearch(); }
    });
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 120);
  }

  /* مسار بعدة محطات: كل جزء على حدة، والمجموع هو المسافة والزمن */
  function computeRoute(draft) {
    var pts = [draft.pickup].concat((draft.stops || []).filter(Boolean)).concat([draft.dropoff]);
    if (pts.length < 2) return Promise.resolve(null);
    var totalD = 0, totalT = 0, geo = [];
    var chain = Promise.resolve();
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

  function setPoint(which, place) {
    var s = M.state();
    s.draft = s.draft || {};
    if (which === 'stop') {
      s.draft.stops = (s.draft.stops || []).slice(0, 1);
      s.draft.stops.push(place);
    } else {
      s.draft[which] = place;
    }
    /* بنسيب آخر سعر ظاهر لحد ما مسار المحطات الجديد يخلص، بدل ما الشاشة تفضى */
    s.draft.loading = !!(s.draft.pickup && s.draft.dropoff);
    M.save(true);
    M.render(true);
    if (s.draft.pickup && s.draft.dropoff) {
      computeRoute(s.draft).then(function (r) {
        if (!r) return;
        var st = M.state();
        st.draft = st.draft || {};
        st.draft.distanceM = r.distanceM;
        st.draft.durationS = r.durationS;
        st.draft.geo = r.geo;
        st.draft.source = r.source;
        st.draft.loading = false;
        M.save(true);
        M.render(true);
      });
    }
  }

  /* ---------- الشاشة ---------- */
  /* الراكب كمان لازم يلاقي المشوار في سجله بعد ما يخلص */
  function rememberFinished(ride) {
    if (!ride || ride.status !== 'finished') return;
    var st = M.state();
    var exists = (st.history || []).some(function (h) {
      return (ride.remoteId && h.remoteId === ride.remoteId) || h.id === ride.id;
    });
    if (exists) return;
    var copy = JSON.parse(JSON.stringify(ride));
    if (!copy.finishedAt) copy.finishedAt = Date.now();
    if (!copy.invoice) copy.invoice = M.invoiceNo(copy.finishedAt);
    st.history.push(copy);
    M.save(true);
  }

  function viewRide() {
    var s = M.state();
    if (s.ride && s.ride.status === 'canceled') { s.ride = null; M.save(true); }
    var ride = s.ride, draft = s.draft;
    if (ride) rememberFinished(ride);
    if (ride && ride.remoteId && M.chat) M.chat.watch(ride, 'rider');
    /* أول ما الراكب يشوف إن السائق وصل، بنسجّل الوقت عشان عدّاد الانتظار */
    if (ride && ride.status === 'arrived' && !ride.arrivedLocalAt) { ride.arrivedLocalAt = Date.now(); M.save(); }
    if (ride && ride.remoteId && M.remote && M.remote.enabled() && !window.__msUnwatch) {
      window.__msUnwatch = M.remote.watchRide(ride.remoteId, function (row) {
        var s0 = M.state();
        if (!s0.ride || s0.ride.remoteId !== row.id) return;
        var merged = M.remote.rideFromRow(row, s0.ride);
        merged.geo = s0.ride.geo;
        merged.approachGeo = s0.ride.approachGeo;
        merged.tripGeo = s0.ride.tripGeo;
        s0.ride = merged;
        rememberFinished(merged);
        M.save(true);
        M.render(true);
      });
    }

    var node = el('<div class="screen">' + header() +
      '<div class="mapwrap"><div id="map"></div><div class="map-flag" id="flag"></div>' +
      '<button class="map-fab" id="locBtn" aria-label="موقعي"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l3 7 7 2-7 2-3 7-3-7-7-2 7-2z"/></svg></button></div>' +
      '<section class="sheet" id="sheet">' + (ride ? sheetActive(ride) : sheetIdle(draft)) + '</section></div>');

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      var pick = e.target.closest('[data-pick]');
      if (pick) { openPicker(pick.getAttribute('data-pick')); return; }
      if (e.target.closest('[data-addstop]')) {
        openPicker('stop');
        return;
      }
      var rm = e.target.closest('[data-rmstop]');
      if (rm) {
        var stR = M.state();
        if (stR.draft && stR.draft.stops) {
          stR.draft.stops.splice(parseInt(rm.getAttribute('data-rmstop'), 10), 1);
          stR.draft.distanceM = null;
          stR.draft.loading = true;
          M.save(true); M.render(true);
          computeRoute(stR.draft).then(function (r) {
            if (!r) return;
            var s2 = M.state();
            if (!s2.draft) return;
            s2.draft.distanceM = r.distanceM; s2.draft.durationS = r.durationS;
            s2.draft.geo = r.geo; s2.draft.source = r.source; s2.draft.loading = false;
            M.save(true); M.render(true);
          });
        }
        return;
      }
      var lr = e.target.closest('[data-lastride]');
      if (lr) {
        var stLR = M.state(), lastLR = (stLR.history || []).slice(-1)[0];
        if (!lastLR || !lastLR.pickup || lastLR.pickup.lat == null || !lastLR.dropoff || lastLR.dropoff.lat == null) { M.toast('مفيش مشوار قديم كامل على الجهاز'); return; }
        stLR.draft = { pickup: lastLR.pickup, dropoff: lastLR.dropoff, when: 0, stops: [] };
        M.save(true); M.render(true);
        setPoint('dropoff', lastLR.dropoff);
        M.toast('جهزنا نفس المشوار — راجع الأجرة واطلب');
        return;
      }
      var rb = e.target.closest('[data-repeat]');
      if (rb) {
        var stR = M.state();
        stR.draft = stR.draft || {};
        stR.draft.repeat = stR.draft.repeat === 'daily' ? null : 'daily';
        M.save(true); M.render(true);
        return;
      }
      var wb = e.target.closest('[data-when]');
      if (wb) {
        var stW = M.state();
        stW.draft = stW.draft || {};
        stW.draft.when = parseInt(wb.getAttribute('data-when'), 10) || 0;
        M.save(true); M.render(true);
        return;
      }
      var sav = e.target.closest('[data-saveas]');
      if (sav) {
        var stS = M.state();
        if (stS.draft && stS.draft.dropoff) {
          var key = sav.getAttribute('data-saveas');
          stS[key] = { label: stS.draft.dropoff.label, lat: stS.draft.dropoff.lat, lng: stS.draft.dropoff.lng };
          M.save(); M.render(true);
          M.toast(key === 'home' ? 'اتحفظ كالبيت' : 'اتحفظ كالشغل');
        }
        return;
      }
      if (e.target.closest('#fareDetails')) {
        var stF = M.state();
        if (stF.draft) {
          var qF = M.quote(stF.draft.distanceM, stF.draft.durationS, { classKey: stF.draft.classKey || 'normal', coupon: stF.draft.coupon });
          openFareSheet(qF, stF.draft);
        }
        return;
      }
      if (e.target.closest('#fareDetailsTrip')) {
        var stT = M.state();
        if (stT.ride) openFareSheet(stT.ride.fare, stT.ride);
        return;
      }
      var clsBtn = e.target.closest('[data-cls]');
      if (clsBtn) {
        var st0 = M.state(); st0.draft = st0.draft || {};
        st0.draft.classKey = clsBtn.getAttribute('data-cls');
        M.save(true); M.render(true); return;
      }
      var payBtn = e.target.closest('[data-pay]');
      if (payBtn) {
        var st1 = M.state();
        st1.rider.payMethod = payBtn.getAttribute('data-pay');
        M.save(true); M.render(true); return;
      }
      if (e.target.closest('[data-clear-coupon]')) {
        var st2 = M.state(); st2.draft.coupon = null; M.save(true); M.render(true); return;
      }
      if (e.target.closest('#couponBtn')) { applyCoupon(); return; }
      if (e.target.closest('#savePlace')) { savePlace(); return; }
      if (e.target.closest('#favBtn')) {
        var stF = M.state(), rd0 = stF.ride;
        if (rd0 && rd0.driver) {
          stF.favDrivers = stF.favDrivers || [];
          var exists = stF.favDrivers.some(function (f) { return f.name === rd0.driver.name && f.plate === rd0.driver.plate; });
          if (!exists) stF.favDrivers.unshift({ name: rd0.driver.name, car: rd0.driver.car, plate: rd0.driver.plate, at: Date.now() });
          stF.favDrivers = stF.favDrivers.slice(0, 6);
          M.save(); M.toast(exists ? 'السائق في المفضلين بالفعل' : 'اتضاف للسائقين المفضلين');
          M.render();
        }
        return;
      }
      if (e.target.closest('#receiptBtn')) { var rr = M.state().ride; if (rr) location.href = 'receipt.html?' + (rr.remoteId ? 't=' + encodeURIComponent(rr.remoteId) : 'id=' + encodeURIComponent(rr.id)) + (String(localStorage.getItem('mashwarak.lang.v1')||'ar')==='en' ? '&lang=en' : ''); return; }
      if (e.target.closest('#reqBtn')) {
        /* التنبيه بالسائق بيوصل بس لو الإذن متاخد — بنطلبه وقت الطلب نفسه */
        try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (er) {}
        requestRide(); return;
      }
      if (e.target.closest('#cancelBtn')) { openCancelSheet(); return; }
      if (e.target.closest('#keepWait')) { var rw = M.state().ride; if (rw) { rw.searchHintDismissed = true; M.save(true); M.render(true); } return; }
      if (e.target.closest('#dismissCancel')) { var s9 = M.state(); s9.lastCancel = null; M.save(); M.render(); return; }
      if (e.target.closest('#retryCancelBtn')) { cancelRide((M.state().ride || {}).cancelReason); return; }
      if (e.target.closest('#resendBtn')) { if (window.__msResend) window.__msResend(); return; }
      if (e.target.closest('#doneBtn')) { var s3 = M.state(); s3.ride = null; s3.draft = null; M.save(); M.go('home'); return; }
      var inv = e.target.closest('[data-invoice]');
      if (inv) { M.go('invoice?id=' + inv.getAttribute('data-invoice')); return; }
      var star = e.target.closest('[data-star]');
      if (star) {
        rateRide(parseInt(star.getAttribute('data-star'), 10));
        return;
      }
      var tipBtn = e.target.closest('[data-tip]');
      if (tipBtn) {
        setTip(parseFloat(tipBtn.getAttribute('data-tip')) || 0);
        return;
      }
      if (e.target.closest('#retryTipBtn')) { setTip((M.state().ride || {}).pendingTip || 0); return; }
      if (e.target.closest('#retryRatingBtn')) { rateRide((M.state().ride || {}).pendingRating || 0); return; }
      var tagBtn = e.target.closest('[data-tag]');
      if (tagBtn) {
        var s6 = M.state();
        if (s6.ride) {
          s6.ride.tags = s6.ride.tags || [];
          var tt = tagBtn.getAttribute('data-tag');
          var i6 = s6.ride.tags.indexOf(tt);
          if (i6 >= 0) s6.ride.tags.splice(i6, 1); else s6.ride.tags.push(tt);
          M.save();
          M.render(true);
        }
        return;
      }
      if (e.target.closest('#dismissStopNotice')) { var sd = M.state().ride; if (sd) { sd.stopNotice = null; M.save(true); M.render(true); } return; }
      if (e.target.closest('#reportBtn')) { M.openReport('rider', M.state().ride); return; }
      if (e.target.closest('#chatBtn')) { var rc0 = M.state().ride; if (rc0 && M.chat) M.chat.open(rc0, 'rider'); return; }
      if (e.target.closest('#shareBtn')) { shareRide(); return; }
      if (e.target.closest('#sosBtn')) { openSOS(); return; }
      if (e.target.closest('#locBtn')) { pickMyLocation(); return; }
      if (e.target.closest('#geoRetry')) { pickMyLocation(); return; }
      if (e.target.closest('#copyCode')) { copyTripCode(); return; }
    });

    function copyTripCode() {
      var r = M.state().ride;
      if (!r || !r.code) return;
      function done() { M.toast('كود المشوار اتنسخ — ' + r.code); }
      function manual() {
        try {
          var ta = document.createElement('textarea');
          ta.value = r.code; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '-40px'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, 9);
          document.execCommand('copy'); ta.remove(); done();
        } catch (e) { M.toast('مقدرناش ننسخ — كود المشوار ' + r.code); }
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(r.code).then(done, manual);
          return;
        }
      } catch (e) {}
      manual();
    }

    function savePlace() {
      var st = M.state();
      var d = st.draft && st.draft.dropoff;
      if (!d) return;
      st.savedPlaces = st.savedPlaces || [];
      var exists = st.savedPlaces.some(function (p) { return p.label === d.label; });
      if (exists) { M.toast('المكان ده محفوظ عندك بالفعل'); return; }
      st.savedPlaces.unshift({ label: d.label, area: 'مكان محفوظ', lat: d.lat, lng: d.lng });
      st.savedPlaces = st.savedPlaces.slice(0, 6);
      M.save(true);
      M.toast('اتحفظ في أماكنك');
    }
    function applyCoupon() {
      var input = node.querySelector('#couponInput');
      if (!input) return;
      var c = M.findCoupon(input.value);
      if (!c) { M.toast('الكود مش معروف في الأكواد التجريبية'); return; }
      var st = M.state();
      st.draft.coupon = c;
      M.save(true);
      M.render(true);
      M.toast(M.i18n.t('اتحسب {n} على الجهاز — الأجرة اللي تحت بعد الخصم').replace('{n}', M.i18n.t(c.note)));
    }
    function geoProblem(kind) {
      var s = M.state();
      s.geoError = { kind: kind, at: Date.now() };
      M.save(); M.render(true);
    }
    function pickMyLocation() {
      var st0 = M.state();
      if (st0.geoError) { st0.geoError = null; M.save(); }
      if (!navigator.geolocation) { geoProblem('unsupported'); return; }
      navigator.geolocation.getCurrentPosition(function (pos) {
        var st1 = M.state();
        st1.geoError = null; M.save();
        setPoint('pickup', { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'موقعي الحالي' });
      }, function (err) {
        geoProblem((err && err.code === 1) ? 'denied' : 'failed');
      }, { timeout: 8000 });
    }
    function requestRide() {
      var st = M.state(), dr = st.draft;
      if (M.DEMO_LOCK) {
        M.toast('النسخة التجريبية مقفولة مؤقتًا للتأمين — مفيش طلبات حقيقية بتتسجل دلوقتي');
        return;
      }
      if (window.__msCreating) { M.toast('الطلب بيتبعت… استنى لحظة'); return; }
      if (st.ride && (st.ride.status === 'searching' || st.ride.status === 'accepted' || st.ride.status === 'arrived' || st.ride.status === 'started')) {
        M.toast('عندك مشوار شغّال بالفعل');
        return;
      }
      if (dr && dr.loading) { M.toast('استنى ثانية — بنحسب الطريق بالمحطات'); return; }
      if (!dr || !dr.pickup || !dr.dropoff || !dr.distanceM) { M.toast('اختار نقطة الركوب والوصول الأول'); return; }
      if (st.rider.payMethod === 'wallet' && st.wallet.balance < M.quote(dr.distanceM, dr.durationS, dr).total) {
        M.toast('رصيد المحفظة مش كفاية — اختار كاش أو اشحن المحفظة');
        return;
      }
      st.ride = {
        id: 'ride-' + Date.now(),
        createdAt: Date.now(),
        pickup: dr.pickup, dropoff: dr.dropoff,
        distanceM: dr.distanceM, durationS: dr.durationS,
        geo: dr.geo, source: dr.source,
        stops: dr.stops || [],
        scheduledAt: dr.when ? Date.now() + dr.when * 60000 : null,
        repeat: dr.repeat || null,
        fare: M.quote(dr.distanceM, dr.durationS, dr),
        payMethod: st.rider.payMethod,
        status: 'searching',
        driver: { name: st.driver.name, car: st.driver.car, plate: st.driver.plate, phone: st.driver.phone },
        rider: { name: st.rider.name },
        timeline: [{ at: Date.now(), status: 'searching' }]
      };
      st.draft = null;
      window.__msCreating = true;
      try { if (M.bumpRideCount) M.bumpRideCount(); } catch (e) {}
      try { if (M.rememberRecurring) M.rememberRecurring(st.ride); } catch (e) {}
      M.save();
      M.render(true);
      if (M.remote && M.remote.enabled()) {
        publishRide(st.ride);
      } else { window.__msCreating = false; }
    }
    /* الطلب اللي ما وصلش للسيرفر مايفضلش شكله "بندور على سائق" من غير ما حد يقول للراكب */
    function publishRide(ride) {
      M.remote.createRide(ride).then(function (row) {
        window.__msCreating = false;
        var s2 = M.state();
        if (!s2.ride || s2.ride.remoteId) return;
        if (!row) {
          s2.ride.unsynced = true;
          M.save(true);
          M.render(true);
          M.toast('مش قادر أوصل للسيرفر دلوقتي — الطلب محفوظ على الجهاز');
          return;
        }
        s2.ride.unsynced = false;
        s2.ride.remoteId = row.id;
        s2.ride.code = row.code;
        M.save(true);
        attachRemote(s2.ride.remoteId);
        M.render(true);
      });
    }
    function resendRide() {
      var s = M.state();
      if (!s.ride || s.ride.remoteId || s.ride.status !== 'searching') return;
      M.toast('بنبعت الطلب للسيرفر…');
      publishRide(s.ride);
    }
    window.__msResend = resendRide;
    if (!window.__msResendBound) {
      window.__msResendBound = true;
      window.addEventListener('mashwarak:session', function (e) {
        if (!e || !e.detail || e.detail !== 'ok') return;
        var sc = M.state();
        if (sc.ride && sc.ride.cancelUnsynced) { try { cancelRide(sc.ride.cancelReason); } catch (err) {} return; }
        if (sc.ride && sc.ride.tipUnsynced) { try { setTip(sc.ride.pendingTip || 0); } catch (err) {} return; }
        if (sc.ride && sc.ride.ratingUnsynced) { try { rateRide(sc.ride.pendingRating || 0); } catch (err) {} return; }
        try { if (window.__msResend) window.__msResend(); } catch (err) {}
      });
    }
    function attachRemote(remoteId) {
      if (!M.remote || !M.remote.enabled() || !remoteId) return;
      if (window.__msUnwatch) { try { window.__msUnwatch(); } catch (e) {} }
      window.__msUnwatch = M.remote.watchRide(remoteId, function (row) {
        var s3 = M.state();
        if (!s3.ride || s3.ride.remoteId !== row.id) return;
        var merged = M.remote.rideFromRow(row, s3.ride);
        merged.geo = s3.ride.geo;
        merged.approachGeo = s3.ride.approachGeo;
        merged.tripGeo = s3.ride.tripGeo;
        var prevStatus = s3.ride.status;
        var prevDriver = (s3.ride.driver || {}).name;
        var prevStop = s3.ride.stopIdx || 0;
        var prevStops = (s3.ride.stops || []).length;
        /* الأجرة بتتغير من غير ما الحالة تتغير (السائق بيضيف كوبري أو انتظار) —
           لازم نرندر ونقول للراكب، وإلا الرقم اللي على الشاشة يفضل قديم */
        var prevExtras = M.extrasTotal(s3.ride.fare || {});
        var prevFinal = M.fareFinal(s3.ride.fare || {});
        /* السائق ضاف محطة وهو ماشي: الراكب لازم يتقاله، مش بس يشوفها ظهرت */
        var addedStop = null;
        if ((merged.stops || []).length > prevStops && merged.status === 'started') {
          var list = merged.stops || [];
          addedStop = list[list.length - 1] || {};
          merged.stopNotice = { label: addedStop.label || '', at: Date.now() };
        }
        /* المحطة خلصت أو المشوار خلص: التنبيه القديم مالوش لازمة */
        if (merged.stopNotice && (merged.status !== 'started' || (merged.stopIdx || 0) >= (merged.stops || []).length)) merged.stopNotice = null;
        s3.ride = merged;
        rememberFinished(merged);
        M.save(true);
        /* لو اللي وصل موقع السائق بس، الخريطة بتتحدّث من التيكر — مفيش داعي نرندر الشاشة كلها */
        var newExtras = M.extrasTotal(merged.fare || {});
        var newFinal = M.fareFinal(merged.fare || {});
        if (prevStatus !== merged.status || prevDriver !== (merged.driver || {}).name || prevStop !== (merged.stopIdx || 0) || prevStops !== (merged.stops || []).length || newFinal !== prevFinal || newExtras !== prevExtras) M.render(true);
        if (newExtras > prevExtras) M.toast('السائق ضاف مصاريف إضافية — ' + money(newExtras) + ' ' + M.CURRENCY);
        if (addedStop) M.toast('السائق ضاف محطة على الطريق — شوف تفاصيل المشوار');
        if (merged.status === 'searching' && merged.driverCancelReason && prevStatus && prevStatus !== 'searching') {
          M.toast('السائق اعتذر عن المشوار — بندوّر على سائق تاني');
        } else {
          M.rideNotice(prevStatus, merged.status);
        }
      });
    }
    var CANCEL_REASONS = ['السائق بيتأخر', 'غيّرت رأيي', 'لقيت مشوار تاني', 'السائق طلب إلغاء', 'حاجة تانية'];

    function openCancelSheet() {
      var stc = M.state(), rc = stc.ride;
      var live = rc && (rc.status === 'accepted' || rc.status === 'arrived' || rc.status === 'started');
      var warn = live ? '<p class="tiny" style="margin:0 0 10px;color:#ffd166">السائق في الطريق — لو ألغيت دلوقتي هيوصله إشعار فورًا وهو شايف السبب.</p>' : '';
      var modal = el('<div class="modal"><div class="panel">' +
        '<div class="head"><b>إلغاء المشوار</b><button class="icon-btn" id="closeCancel" aria-label="إغلاق">✕</button></div>' +
        '<div class="results" style="padding:0 14px 14px">' +
          '<p class="tiny" style="margin:6px 0 10px">قولنا السبب — بيوصل للسائق ولوحة التشغيل عشان نظبط الخدمة.</p>' + warn +
          '<div class="chips" id="cancelChips" style="display:flex;flex-wrap:wrap;gap:7px">' +
            CANCEL_REASONS.map(function (c, i) { return '<button class="chip ' + (i === 0 ? 'on' : '') + '" data-creason="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') +
          '</div>' +
          '<p class="tiny" style="margin:10px 0 0">مفيش رسوم إلغاء في النسخة التجريبية — مفيش فلوس بتتحصل أصلًا، والإلغاء بيوصل للسائق فورًا.</p>' +
          '<div class="btn-row" style="margin-top:14px"><button class="btn ghost" id="cancelKeep">رجوع</button>' +
          '<button class="btn danger" id="cancelDo">إلغاء المشوار</button></div>' +
        '</div></div></div>');
      document.getElementById('app').appendChild(modal);
      var picked = CANCEL_REASONS[0];
      modal.addEventListener('click', function (e) {
        if (e.target.closest('#closeCancel') || e.target.closest('#cancelKeep')) { modal.remove(); return; }
        var c = e.target.closest('[data-creason]');
        if (c) {
          picked = c.getAttribute('data-creason');
          modal.querySelectorAll('[data-creason]').forEach(function (b) { b.classList.remove('on'); });
          c.classList.add('on');
          return;
        }
        if (e.target.closest('#cancelDo')) {
          modal.remove();
          cancelRide(picked);
        }
      });
    }

    /* البقشيش: ما نقولش إنه اتضاف غير لما السيرفر يأكد — والسيرفر بيرجّع الصف اللي اتحدّث */
    function rateRide(v) {
      var s = M.state();
      if (!s.ride) return;
      var prev = s.ride.rating || 0;
      function applyLocal(val) {
        var s2 = M.state();
        if (!s2.ride) return;
        s2.ride.rating = val;
        (s2.history || []).forEach(function (h) { if (h.id === s2.ride.id) h.rating = val; });
        M.save(true);
      }
      applyLocal(v);
      M.render(true);
      if (!s.ride.remoteId || !M.remote || !M.remote.enabled() || !M.remote.rateDriver) {
        M.toast('التقييم اتحفظ على الجهاز بس — مفيش اتصال');
        return;
      }
      M.remote.rateDriver(s.ride.remoteId, v).then(function (ok) {
        if (ok) {
          var s3 = M.state();
          if (s3.ride) { s3.ride.ratingUnsynced = false; s3.ride.pendingRating = 0; M.save(true); }
          M.render(true);
          M.toast('شكرًا لتقييمك — اتسجل على السيرفر');
          return;
        }
        var s4 = M.state();
        if (s4.ride) { s4.ride.ratingUnsynced = true; s4.ride.pendingRating = v; M.save(true); }
        M.render(true);
        M.toast('التقييم ما وصلش للسيرفر — جرّب تاني');
      });
    }

    function setTip(v) {
      var s = M.state();
      if (!s.ride) return;
      var prev = s.ride.tip || 0;
      function applyLocal(val) {
        var s2 = M.state();
        if (!s2.ride) return;
        s2.ride.tip = val;
        (s2.history || []).forEach(function (h) { if (h.id === s2.ride.id) h.tip = val; });
        M.save(true);
      }
      applyLocal(v);
      M.render(true);
      if (!s.ride.remoteId || !M.remote || !M.remote.enabled() || !M.remote.setTip) {
        M.toast(v ? 'بقشيش ' + money(v) + ' ' + M.CURRENCY + ' — كاش للسائق' : 'مفيش بقشيش');
        return;
      }
      var fare = Object.assign({}, s.ride.fare, { tip: v });
      M.remote.setTip(s.ride.remoteId, fare).then(function (row) {
        var got = row && row.fare ? Number(row.fare.tip || 0) : null;
        if (got !== null && got === Number(v || 0)) {
          var s3 = M.state();
          if (s3.ride) { s3.ride.tipUnsynced = false; s3.ride.pendingTip = 0; M.save(true); }
          M.toast(v ? 'بقشيش ' + money(v) + ' ' + M.CURRENCY + ' — كاش للسائق' : 'مفيش بقشيش');
          return;
        }
        applyLocal(prev);
        var s4 = M.state();
        if (s4.ride) { s4.ride.tipUnsynced = true; s4.ride.pendingTip = v; M.save(true); }
        M.render(true);
        M.toast('البقشيش ما وصلش للسيرفر — جرّب تاني');
      });
    }

    function cancelRide(reason) {
      var st = M.state(), r = st.ride;
      if (reason) {
        st.reports = st.reports || [];
        st.reports.unshift({ kind: 'cancel', reason: reason, code: (r && (r.invoice || r.code)) || '', at: Date.now() });
        st.reports = st.reports.slice(0, 50);
      }
      function clearLocal() {
        var s = M.state();
        var gone = s.ride;
        s.ride = null; s.draft = null;
        if (gone && gone.code) s.lastCancel = { code: gone.code, at: Date.now() };
        M.save(); M.render();
      }
      /* الإلغاء لازم يوصل للسيرفر — من غيره الطلب يفضل ظاهر للسواقين */
      if (!r || !r.remoteId || !M.remote || !M.remote.enabled()) { clearLocal(); return; }
      r.cancelReason = reason || '';
      M.save(true);
      M.remote.cancelRide(r.remoteId, reason).then(function (row) {
        if (row) { clearLocal(); return; }
        var s = M.state();
        if (!s.ride || s.ride.remoteId !== r.remoteId) { clearLocal(); return; }
        s.ride.cancelUnsynced = true;
        s.ride.cancelReason = reason || '';
        M.save(true);
        M.render(true);
        M.toast('الإلغاء ما وصلش للسيرفر — جرّب تاني');
      });
    }
    /* ---- مشاركة المشوار: لينك متابعة حي يفتحه أي حد ---- */
    function shareRide() {
      var st = M.state(), r = st.ride;
      if (!r) return;
      if (M.DEMO_LOCK) {
        M.toast('مشاركة المشوار مقفولة لحد ما تأمين البيانات يخلص — قريب جدًا');
        return;
      }
      var em = st.emergency || {};
      M.createShareLink(r, 24).then(function (link) { showShareSheet(r, link, em, st); });
      return;
    }

    function showShareSheet(r, link, em, st) {
      var ph = M.normPhone(em.phone || '');
      var txt = 'أنا في مشوار على مشوارك (Mashwarak)\n' +
        'من: ' + r.pickup.label + ' إلى: ' + r.dropoff.label + '\n' +
        (r.driver && r.driver.name ? 'السائق: ' + r.driver.name + (r.driver.car ? ' — ' + r.driver.car : '') + (r.driver.plate ? ' — لوحة ' + r.driver.plate : '') + '\n' : '') +
        (link ? 'تابع المشوار مباشرة على الخريطة:\n' + link + '\n' : '') +
        'مشوارك — محمد ماجد، مالك ومطوّر';

      var modal = el('<div class="modal"><div class="panel">' +
        '<div class="head"><b>شارك المشوار</b><button class="icon-btn" id="closeShare">✕</button></div>' +
        '<div class="results">' +
          (link
            ? '<div class="share-link" dir="ltr">' + esc(link) + '</div>' +
              '<p class="tiny" style="padding:0 12px 8px">أي حد يفتح اللينك ده يشوف المشوار على الخريطة لحظة بلحظة، من غير حساب. اللينك بيقف لوحده بعد 24 ساعة، وبيتقفل أول ما المشوار يخلص.</p>'
            : '<p class="tiny" style="padding:10px 12px">لينك المتابعة بيظهر بعد ما الطلب يتنشر على الشبكة.</p>') +
          (ph ? '<a class="sos-line" href="https://wa.me/' + ph + '?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener"><span class="ic">↗</span><span class="name">ابعت لـ ' + esc(em.name || 'جهة الاتصال') + ' على واتساب' + (link ? '' : ' (من غير لينك)') + '</span></a>' : '') +
          (link ? '<a class="sos-line" href="sms:?body=' + encodeURIComponent(txt) + '"><span class="ic">✉</span><span class="name">ابعت رسالة فيها اللينك</span></a>' : '') +
          (link ? '<button class="sos-line" id="copyLink"><span class="ic">⧉</span><span class="name">انسخ لينك المتابعة</span></button>' : '') +
          (navigator.share ? '<button class="sos-line" id="sysShare"><span class="ic">↗</span><span class="name">مشاركة من الموبايل</span></button>' : '') +
          '<a class="sos-line" href="#/safety"><span class="ic">☎</span><span class="name">جهة اتصال الطوارئ</span></a>' +
        '</div></div></div>');
      document.getElementById('app').appendChild(modal);
      modal.addEventListener('click', function (e) {
        if (e.target === modal || e.target.closest('#closeShare')) { modal.remove(); return; }
        if (e.target.closest('#copyLink')) {
          if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { M.toast('اتنسخ لينك المتابعة'); }, function () { M.toast('المتصفح مش سامح بالنسخ'); });
          else M.toast('المتصفح مش سامح بالنسخ');
          return;
        }
        if (e.target.closest('#sysShare')) {
          modal.remove();
          navigator.share({ title: 'مشوارك — Mashwarak', text: txt, url: link }).catch(function () {});
        }
      });
    }

    /* ---- الطوارئ: اتصال فوري + لينك المتابعة لجهة الاتصال ---- */
    function openSOS() {
      var st = M.state(), r = st.ride;
      var em = st.emergency || {};
      M.createShareLink(r, 24).then(function (lk) { drawSOS(st, r, em, lk); });
      return;
    }

    function drawSOS(st, r, em, sosLink) {
      var ph = M.normPhone(em.phone || '');
      var txt = M.sosText(r, sosLink);
      var waUrl = ph ? 'https://wa.me/' + ph + '?text=' + encodeURIComponent(txt) : '';
      var smsUrl = 'sms:' + (ph ? '+' + ph : '') + '?body=' + encodeURIComponent(txt);

      var contactHtml = ph
        ? '<a class="sos-line" href="tel:' + ph + '"><span class="ic">☎</span><span class="name">اتصل بـ ' + esc(em.name || 'جهة الاتصال') + '</span></a>' +
          '<a class="sos-line" href="' + waUrl + '" target="_blank" rel="noopener"><span class="ic">↗</span><span class="name">' + (sosLink ? 'ابعت لينك المتابعة على واتساب' : 'ابعت بيانات المشوار على واتساب (من غير لينك)') + '</span></a>' +
          '<a class="sos-line" href="' + smsUrl + '"><span class="ic">✉</span><span class="name">' + (sosLink ? 'ابعت رسالة فيها اللينك' : 'ابعت رسالة ببيانات المشوار') + '</span></a>'
        : '<div style="padding:10px 12px">' +
            '<p class="tiny">ضيف جهة اتصال طوارئ مرة واحدة، وبعدها زرار الطوارئ يبعتلها لينك مشوارك على طول.</p>' +
            '<div class="setting"><label>الاسم</label><input id="sosName" placeholder="مثلاً: ماما"></div>' +
            '<div class="setting"><label>الرقم</label><input id="sosPhone" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></div>' +
            '<button class="btn" id="sosSave" style="margin-top:8px">حفظ وابعت</button>' +
          '</div>';

      var modal = el('<div class="modal"><div class="panel">' +
        '<div class="head"><b>طوارئ</b><button class="icon-btn" id="closeSos">✕</button></div>' +
        '<div class="results">' +
          '<a class="sos-line big" href="tel:122"><span class="ic" style="color:#ff6b6b">☎</span><span class="name">اتصل بالشرطة — 122</span></a>' +
          contactHtml +
          (sosLink ? '' : '<div class="status-card" style="border-color:#7a4a2f;margin:8px 0"><div><b>لينك المتابعة مش جاهز</b><small>السيرفر ما رجعش لينك، فالرسالة هتوصل من غير خريطة.</small></div></div>' +
            '<div class="btn-row" style="margin-bottom:8px"><button class="btn soft" id="sosRetryLink">جرّب تجيب لينك المتابعة</button></div>') +
          '<button class="sos-line" id="copySos"><span class="ic">⧉</span><span class="name">انسخ بيانات المشوار</span></button>' +
          '<a class="sos-line" href="tel:123"><span class="ic" style="color:#ffd166">☎</span><span class="name">الإسعاف — 123</span></a>' +
          '<p class="tiny" style="padding:10px 12px">التطبيق مش بيبعت حاجة لوحده — انت اللي بتدوس وتبعت. ' + (sosLink ? 'لينك المتابعة بيفضل شغّال طول المشوار.' : 'لينك المتابعة لسه مش جاهز، والرسالة هتوصل ببيانات المشوار بس.') + '</p>' +
        '</div></div></div>');
      document.getElementById('app').appendChild(modal);
      modal.addEventListener('click', function (e) {
        if (e.target === modal || e.target.closest('#closeSos')) { modal.remove(); return; }
        if (e.target.closest('#sosRetryLink')) {
          var rl = e.target.closest('#sosRetryLink');
          rl.textContent = 'بيتم الإنشاء…';
          M.createShareLink(r, 24).then(function (lk) {
            modal.remove();
            drawSOS(M.state(), r, em, lk || '');
            M.toast(lk ? 'لينك المتابعة جاهز' : 'لسه مش قادر أجيب لينك — جرّب تاني بعد شوية');
          });
          return;
        }
        if (e.target.closest('#copySos')) {
          if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { M.toast('اتنسخت بيانات المشوار'); }, function () { M.toast('المتصفح مش سامح بالنسخ'); });
          else M.toast('المتصفح مش سامح بالنسخ');
          return;
        }
        if (e.target.closest('#sosSave')) {
          var n = (modal.querySelector('#sosName') || {}).value || '';
          var p = (modal.querySelector('#sosPhone') || {}).value || '';
          var pn = M.normPhone(p);
          if (!pn || pn.length < 9) { M.toast('اكتب رقم موبايل صح'); return; }
          var st2 = M.state();
          st2.emergency = { name: n.trim() || 'جهة اتصال الطوارئ', phone: p.trim() };
          M.save();
          modal.remove();
          openSOS();
          try { window.open('https://wa.me/' + pn + '?text=' + encodeURIComponent(M.sosText(M.state().ride)), '_blank'); } catch (err) {}
          M.toast('اتحفظت جهة الاتصال — كمّل الإرسال من واتساب');
        }
      });
    }

    /* توثيق السائق: بيانات كاملة + 3 مشاوير + تقييم 4.5+ */
    if (ride && ride.remoteId && (ride.status === 'accepted' || ride.status === 'arrived' || ride.status === 'started') && M.remote && M.remote.enabled()) {
      M.remote.verifyDriverForRide(ride.remoteId).then(function (v) {
        var b = document.getElementById('drvBadge');
        if (!b || !v || !v.verified) return;
        b.className = 'cbadge';
        b.textContent = M.i18n.t('موثّق ✓');
        b.title = 'بيانات كاملة · ' + v.stats.trips + ' مشوار · تقييم ' + v.stats.avg;
      });
    }

    /* عدّاد البحث — بيعرّف الراكب إن التطبيق شغال مش واقف */
    if (ride && ride.status === 'searching' && !window.__msSearchClock) {
      window.__msSearchClock = setInterval(function () {
        var s1 = M.state();
        if (!s1.ride || s1.ride.status !== 'searching') { clearInterval(window.__msSearchClock); window.__msSearchClock = null; return; }
        var box = document.getElementById('searchElapsed');
        if (!box) return;
        var sec = Math.max(0, Math.floor((Date.now() - (s1.ride.createdAt || Date.now())) / 1000));
        box.textContent = 'بندوّر بقالنا ' + Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
        var hb = document.getElementById('searchHintBox');
        if (hb && sec >= 75 && !s1.ride.searchHintDismissed && !hb.innerHTML) {
          hb.innerHTML = '<div class="status-card" style="border-color:#5a4a2f;margin-top:10px"><div><b>مفيش سائق رد لحد دلوقتي</b>' +
            '<small>طلبك لسه شغّال وبيوصل لكل السواقين القريبين. تقدر تستنى، أو تلغي من غير أي رسوم من زرار «إلغاء الطلب» تحت.</small></div>' +
            '<button class="btn soft sm" id="keepWait" style="margin-top:8px">سيب الطلب شغّال</button></div>';
        }
      }, 1000);
    }

    /* عدد السائقين المتاحين فعليًا على الشبكة */
    if (ride && ride.status === 'searching' && !(ride.scheduledAt && ride.scheduledAt > Date.now()) && M.remote && M.remote.enabled()) {
      M.remote.onlineCount().then(function (n) {
        var t = document.getElementById('nearbyTxt');
        if (!t) return;
        t.textContent = n > 1 ? ('فيه ' + n + ' سائق متاح دلوقتي على الشبكة — أول واحد يقبل، المشوار يبدأ')
          : (n === 1 ? 'فيه سائق واحد متاح دلوقتي — مستنيين ردّه'
            : 'مفيش سائق متاح دلوقتي — طلبك شغّال وواصل للسواقين، وأول ما سائق يبقى متاح هيوصلك');
      });
      if (!window.__msNearbyTimer) {
        window.__msNearbyTimer = setInterval(function () {
          var st = M.state();
          if (!st.ride || st.ride.status !== 'searching') { clearInterval(window.__msNearbyTimer); window.__msNearbyTimer = null; return; }
          if (!M.remote || !M.remote.enabled()) return;
          M.remote.onlineCount().then(function (n) {
            var t = document.getElementById('nearbyTxt');
            if (t && n > 0) t.textContent = M.i18n.t('فيه ' + n + ' سائق متاح دلوقتي على الشبكة — أول واحد يقبل، المشوار يبدأ');
          });
        }, 8000);
      }
    }

    M.views.__afterMap = function () { setupMap(node, ride, draft); };
    return node;
  }

  M.rideSetPoint = setPoint;
  M.views.ride = viewRide;
})();
