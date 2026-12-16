/* مشوارك — المحفظة والفاتورة */
(function () {
  'use strict';
  var M = window.MSW;
  var el = M.el, esc = M.esc, money = M.money;

  function bar(title, sub, right) {
    return '<header class="bar"><div class="mm">MM</div>' +
      '<div class="grow"><h1>' + esc(title) + '</h1><p class="sub"' + (sub === M.i18n.brandSub() ? ' data-notr' : '') + '>' + esc(sub) + '</p></div>' +
      (right || '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>') +
      '</header>';
  }

  /* ---------------- المحفظة ---------------- */
  function viewWallet() {
    var s = M.state();
    var txs = s.wallet.txs.slice(0, 12);
    var node = el('<div class="screen">' + bar('المحفظة', 'الرصيد والحركات', null) +
      '<div class="content">' +
        '<div class="card wallet-card">' +
          '<small>رصيدك الحالي <span class="pill warn sm" style="vertical-align:middle">تجريبي</span></small>' +
          '<div class="bal"><b>' + money(s.wallet.balance) + '</b><span>' + esc(M.CURRENCY) + '</span></div>' +
          '<div class="btn-row" style="margin-top:12px">' +
            '<button class="btn soft" data-top="100">شحن 100</button>' +
            '<button class="btn soft" data-top="250">شحن 250</button>' +
          '</div>' +
          '<p class="tiny" style="margin-top:10px">الرصيد ده تجريبي بيتحفظ على جهازك — مفيش فلوس حقيقية ومفيش دفع أونلاين.</p>' +
        '</div>' +
        '<div class="card"><h2>حركات المحفظة</h2>' +
          (txs.length ? '<div class="hist">' + txs.map(function (t) {
            return '<div class="item"><div class="ic">' + (t.amount > 0 ? '+' : '−') + '</div>' +
              '<div class="info"><b>' + esc(t.note) + '</b><small>' + esc(M.dayText(t.at)) + ' · ' + esc(M.clock(t.at)) + '</small></div>' +
              '<div class="amount" style="color:' + (t.amount > 0 ? 'var(--accent)' : 'var(--text)') + '">' + (t.amount > 0 ? '+' : '') + money(t.amount) + '</div></div>';
          }).join('') + '</div>' : '<div class="empty">مفيش حركات لسه.</div>') +
        '</div>' +
        '<p class="foot">أكواد خصم تجريبية — بتتحسب على الجهاز، مفيش جهة بتراجعها:</p>' +'<div class="coupons">' + M.COUPONS.map(function (c) { return '<div class="coupon-row"><bdi dir="ltr" class="code">' + esc(c.code) + '</bdi><span class="note">' + esc(c.note) + '</span></div>'; }).join('') + '</div>' +
      '</div></div>');

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      var t = e.target.closest('[data-top]');
      if (t) {
        var s2 = M.state();
        var amt = parseFloat(t.getAttribute('data-top'));
        s2.wallet.balance += amt;
        s2.wallet.txs.unshift({ at: Date.now(), amount: amt, note: 'شحن تجريبي للمحفظة' });
        M.save(); M.render(true); M.toast('تم شحن ' + money(amt) + ' ' + M.CURRENCY + ' (تجريبي)');
      }
    });
    return node;
  }

  /* ---------------- الفاتورة ---------------- */
  function findRide(id) {
    var s = M.state();
    if (s.ride && s.ride.id === id) return s.ride;
    for (var i = 0; i < s.history.length; i++) if (s.history[i].id === id) return s.history[i];
    return null;
  }

  function enUI() {
    try { return !!(M.i18n && M.i18n.lang && M.i18n.lang() === 'en'); } catch (e) { return false; }
  }
  function viewInvoice() {
    var hash = location.hash || '';
    var id = (hash.split('id=')[1] || '').split('&')[0];
    var ride = findRide(decodeURIComponent(id || ''));
    if (!ride) {
      return el('<div class="screen">' + bar('الفاتورة', M.i18n.brandSub(), null) +
        '<div class="content"><div class="empty">الفاتورة مش موجودة على الجهاز ده.</div>' +
        '<button class="btn ghost" data-go="history">رحلاتي</button></div></div>');
    }
    var f = ride.fare;
    var when = ride.finishedAt || ride.createdAt;
    var node = el('<div class="screen">' + bar('الفاتورة', M.i18n.brandSub(), null) +
      '<div class="content">' +
        '<div class="card invoice">' +
          '<div class="inv-head">' +
            '<div class="mark">MM</div>' +
            '<div><b>' + (enUI() ? 'Mashwarak' : 'مشوارك <span style="color:var(--accent);font-size:11px" dir="ltr">Mashwarak</span>') + '</b>' +
            '<small>فاتورة مشوار</small></div>' +
            '<div class="inv-no" dir="ltr">' + esc(ride.invoice || '—') + '</div>' +
          '</div>' +
          '<div class="kv">' +
            '<div><span>التاريخ</span><b>' + esc(M.dayText(when)) + ' — ' + esc(M.clock(when)) + '</b></div>' +
            '<div><span>من</span><b>' + esc(ride.pickup.label) + '</b></div>' +
            '<div><span>إلى</span><b>' + esc(ride.dropoff.label) + '</b></div>' +
            '<div><span>المسافة</span><b>' + esc(M.kmText(ride.distanceM)) + ' كم</b></div>' +
            '<div><span>الوقت</span><b>' + esc(M.minText(ride.durationS)) + ' دقيقة</b></div>' +
            ((ride.stops && ride.stops.length) ? '<div><span>محطات في الطريق</span><b>' + esc((ride.stops || []).map(function (sp, i) { return (i + 1) + '. ' + (sp.label || ''); }).join(' · ')) + '</b></div>' : '') +
            '<div><span>فئة العربية</span><b>' + esc(f.classLabel || 'عادي') + '</b></div>' +
            '<div><span>السائق</span><b>' + esc(ride.driver.name) + ' · ' + esc(ride.driver.plate) + '</b></div>' +
            '<div><span>طريقة الدفع</span><b>' + (ride.paid === 'wallet' ? 'محفظة مشوارك (تجريبي)' : 'كاش للسائق') + '</b></div>' +
          '</div>' +
          '<div class="inv-lines">' +
            '<div><span>الأجرة الأساسية</span><b>' + money(f.base) + '</b></div>' +
            '<div><span>المسافة (' + esc(M.kmExact(ride.distanceM)) + ' كم × ' + esc(M.state().fares.perKm) + ')</span><b>' + money(f.kmCost) + '</b></div>' +
            '<div><span>الوقت (' + esc(M.minExact(ride.durationS)) + ' دقيقة × ' + esc(M.state().fares.perMin) + ')</span><b>' + money(f.minCost) + '</b></div>' +
            (f.classMult && f.classMult !== 1 ? '<div><span>معامل فئة ' + esc(f.classLabel) + '</span><b>×' + esc(f.classMult) + '</b></div>' : '') +
            (f.surge && f.surge !== 1 ? '<div><span>معامل وقت الذروة</span><b>×' + esc(f.surge) + '</b></div>' : '') +
            (f.discount ? '<div class="disc"><span>خصم كوبون ' + esc(f.coupon) + '</span><b>− ' + money(f.discount) + '</b></div>' : '') +
            (M.extrasTotal(f) ? (f.extras || []).map(function (e) {
              return '<div><span>مصاريف إضافية — ' + esc(M.EXTRA_LABEL[e.k] || 'تانية') + '</span><b>+ ' + money(e.amount) + '</b></div>';
            }).join('') : '') +
            (ride.tip ? '<div><span>بقشيش للسائق</span><b>+ ' + money(ride.tip) + '</b></div>' : '') +
            '<div class="tot"><span>الإجمالي</span><b>' + money(M.fareFinal(f) + (ride.tip || 0)) + ' ' + esc(M.CURRENCY) + '</b></div>' +
          '</div>' +
          (ride.tags && ride.tags.length ? '<div class="kv" style="margin-top:12px"><div><span>وسوم التقييم</span><b>' + esc(ride.tags.join(' · ')) + '</b></div></div>' : '') +
          (ride.rating || ride.riderRating ? '<div class="kv" style="margin-top:12px">' +
            (ride.rating ? '<div><span>تقييم الراكب للسائق</span><b>' + '★'.repeat(ride.rating) + '</b></div>' : '') +
            (ride.riderRating ? '<div><span>تقييم السائق للراكب</span><b>' + '★'.repeat(ride.riderRating) + '</b></div>' : '') + '</div>' : '') +
          '<div class="inv-owner"><b>محمد ماجد، مالك ومطوّر</b><small dir="ltr">ENG/ MOHAMED MAGED &middot; OWNER &amp; DEVELOPER</small></div>' +
        '</div>' +
        '<div class="btn-row"><button class="btn ghost" id="printInv">طباعة / حفظ</button><button class="btn" id="shareInv">مشاركة الفاتورة</button></div>' +
        '<button class="btn ghost" data-go="history">رحلاتي</button>' +
      '</div></div>');

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      if (e.target.closest('#printInv')) { window.print(); return; }
      if (e.target.closest('#shareInv')) {
        var txt = 'فاتورة مشوار — مشوارك (Mashwarak)\n' + (ride.invoice || '') + '\n' +
          'من: ' + ride.pickup.label + '\n' +
          ((ride.stops && ride.stops.length) ? 'محطات في الطريق: ' + ride.stops.map(function (sp, i) { return (i + 1) + '. ' + (sp.label || ''); }).join(' · ') + '\n' : '') +
          'إلى: ' + ride.dropoff.label + '\n' +
          'المسافة: ' + M.kmText(ride.distanceM) + ' كم · الوقت: ' + M.minText(ride.durationS) + ' دقيقة\n' +
          'الإجمالي: ' + money(f.total) + ' ' + M.CURRENCY + '\n' +
          'محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER';
        if (navigator.share) { navigator.share({ title: 'فاتورة مشوارك', text: txt }).catch(function () {}); }
        else if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(function () { M.toast('تم نسخ الفاتورة'); }); }
        else M.toast('المتصفح مش سامح بالمشاركة');
      }
    });
    return node;
  }

  /* ---------------- بلّغ عن مشكلة ---------------- */
  var REASONS = ['السائق مش محترم', 'مشكلة في الأجرة', 'العربية مش نظيفة', 'تأخير كبير', 'مشكلة تقنية في التطبيق', 'حاجة تانية'];
  M.openReport = function (role, ride) {
    var st = M.state();
    var picked = REASONS[0];
    var modal = el('<div class="modal"><div class="panel">' +
      '<div class="head"><b>بلّغ عن مشكلة</b><button class="icon-btn" id="closeRep">✕</button></div>' +
      '<div class="results" style="padding:0 14px 14px">' +
        '<p class="tiny" style="margin:6px 0 10px">قول ايه اللي حصل. البلاغ بيتحفظ عندك وبيتبعت لمشوارك على الإيميل بضغطة.</p>' +
        '<div class="chips" id="repChips" style="display:flex;flex-wrap:wrap;gap:7px">' +
          REASONS.map(function (r, i) { return '<button class="chip ' + (i === 0 ? 'on' : '') + '" data-reason="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') +
        '</div>' +
        '<textarea id="repNote" rows="3" style="width:100%;margin-top:10px;padding:11px;border-radius:13px;background:#0e1a2b;border:1px solid var(--line);color:var(--text);font-family:inherit;font-size:12.5px" placeholder="تفاصيل أكتر (اختياري)"></textarea>' +
        '<div class="btn-row" style="margin-top:12px">' +
          '<button class="btn ghost" id="repSave">احفظ البلاغ</button>' +
          '<button class="btn" id="repSend">ابعت البلاغ بالإيميل</button>' +
        '</div>' +
        '<p class="tiny" style="margin-top:8px">الدعم: <a dir="ltr" href="tel:' + esc(M.SUPPORT.phone) + '">' + esc(M.SUPPORT.display) + '</a> · <a dir="ltr" href="mailto:' + esc(M.SUPPORT.email) + '">' + esc(M.SUPPORT.email) + '</a></p>' +
      '</div></div></div>');
    document.getElementById('app').appendChild(modal);
    function note() { return ((modal.querySelector('#repNote') || {}).value || '').trim(); }
    function text() {
      var r = ride || {};
      return 'بلاغ من مشوارك (' + (role === 'driver' ? 'سائق' : 'راكب') + ')\n' +
        'السبب: ' + picked + '\n' +
        (note() ? 'تفاصيل: ' + note() + '\n' : '') +
        (r.code || r.invoice ? 'كود المشوار: ' + (r.invoice || r.code) + '\n' : '') +
        (r.remoteId ? 'رقم المشوار: ' + r.remoteId + '\n' : '') +
        (r.pickup ? 'المسار: ' + r.pickup.label + ' ← ' + r.dropoff.label + '\n' : '') +
        (r.driver && r.driver.name ? 'السائق: ' + r.driver.name + '\n' : '') +
        'الوقت: ' + new Date().toLocaleString('ar-EG-u-nu-latn');
    }
    function save() {
      var s2 = M.state();
      s2.reports = s2.reports || [];
      s2.reports.unshift({ at: Date.now(), role: role, rideId: (ride && ride.remoteId) || null, reason: picked, note: note() });
      s2.reports = s2.reports.slice(0, 30);
      M.save();
    }
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#closeRep')) { modal.remove(); return; }
      var c = e.target.closest('[data-reason]');
      if (c) {
        picked = c.getAttribute('data-reason');
        Array.prototype.forEach.call(modal.querySelectorAll('[data-reason]'), function (x) { x.classList.remove('on'); });
        c.classList.add('on');
        return;
      }
      if (e.target.closest('#repSave')) { save(); modal.remove(); M.toast('اتحفظ البلاغ — شكرًا'); return; }
      if (e.target.closest('#repSend')) {
        save();
        var subject = 'بلاغ مشوارك — ' + picked;
        var url = 'mailto:' + M.SUPPORT.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text());
        modal.remove();
        try { window.location.href = url; } catch (er) {}
        M.toast('اتحفظ البلاغ — كمّل الإرسال من الإيميل');
      }
    });
  };

  M.views.wallet = viewWallet;
  M.views.invoice = viewInvoice;
})();
