/* ==========================================================
   مشوارك — توثيق السائق (نموذج تجريبي)
   بطاقة رقم قومي سارية + صحيفة حالة جنائية، بمراجعة بشرية،
   وحالة صلاحية، وبوابة بتمنع السواق من الشغل قبل الموافقة.
   النموذج ده شغّال على الجهاز ده بس: مفيش صور حقيقية بتترفع،
   ومفيش أي بيانات بتتبعت للسيرفر، ومفيش تحقق تلقائي ولا اتصال
   بأي جهة حكومية. محمد ماجد، مالك ومطوّر.
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW, el = M.el, esc = M.esc;
  var DAY = 86400000;

  /* صلاحية صحيفة الحالة الجنائية في مصر: 3 شهور من تاريخ الإصدار.
     وزارة الخارجية المصرية: «تمتد صلاحية صحيفة الحالة الجنائية لمدة
     ثلاثة أشهر من تاريخ إصدارها». الرقم هنا ثابت واحد بيتغير من السطر ده. */
  var RECORD_VALID_DAYS = 90;

  /* تنبيه قبل الانتهاء بكام يوم */
  var WARN_DAYS = 30;

  /* قرارات محمد اللي لسه مفتوحة — القيم الافتراضية هنا، وبتتغير من سطر واحد */
  var REQUIRE_LICENSE = false;    /* هل رخصة القيادة المهنية وثيقة إلزامية تالتة؟ */
  var SHOW_REVIEWER_NAME = false; /* هل اسم المراجع يظهر في سجل السائق؟ */

  var DOCS = [
    { k: 'idFront', ar: 'بطاقة الرقم القومي — الوجه', en: 'National ID — front' },
    { k: 'idBack', ar: 'بطاقة الرقم القومي — الضهر', en: 'National ID — back' },
    { k: 'record', ar: 'صحيفة الحالة الجنائية (فيش جنائي)', en: 'Criminal record certificate' },
    { k: 'license', ar: 'رخصة القيادة المهنية', en: 'Professional driving licence', optional: true }
  ];

  function L(ar, en) { try { if (M.i18n && M.i18n.en && M.i18n.en()) return en; } catch (e) {} return ar; }
  function CUR() { return L(M.CURRENCY, 'EGP'); }
  function num(n) { return M.money(n); }

  /* ---------- الحالة ---------- */
  function vs() {
    var s = M.state();
    if (!s.verify || typeof s.verify !== 'object') { s.verify = { docs: {}, history: [], status: 'none' }; M.save(true); }
    var v = s.verify;
    if (!v.docs || typeof v.docs !== 'object') v.docs = {};
    if (!Array.isArray(v.history)) v.history = [];
    return v;
  }
  function needDocs() {
    return DOCS.filter(function (d) { return !d.optional || REQUIRE_LICENSE; });
  }
  function daysBetween(aISO, bISO) {
    if (!aISO || !bISO) return null;
    var a = new Date(aISO + 'T00:00:00'), b = new Date(bISO + 'T00:00:00');
    if (isNaN(a) || isNaN(b)) return null;
    return Math.round((b - a) / DAY);
  }
  function addDays(days) {
    var d = new Date(); d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function isoText(iso) {
    if (!iso) return '—';
    try { return new Date(iso + 'T00:00:00').toLocaleDateString(M.i18n && M.i18n.en() ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return iso; }
  }

  /* الحالة النهائية: none / pending / rejected / approved / expiring / expired */
  function statusOf() {
    var v = vs();
    var out = { key: 'none', tone: 'warn', label: L('من غير توثيق', 'Not verified'), note: '' };
    if (!v.submittedAt) return out;
    if (v.status === 'pending') {
      return { key: 'pending', tone: 'warn', label: L('قيد المراجعة', 'Under review'),
        note: L('مستني مراجعة من فريق التوثيق. مش هتقدر تنزل الشغل قبل الموافقة.', 'Waiting for the verification team. You cannot go online before approval.') };
    }
    if (v.status === 'rejected') {
      return { key: 'rejected', tone: 'bad', label: L('مرفوض', 'Rejected'), reason: v.reason || '',
        note: L('الطلب اترفض. صلّح اللي مكتوب في السبب وابعت تاني.', 'The request was rejected. Fix what the reason says and submit again.') };
    }
    /* approved → نشوف الصلاحية */
    var today = M.todayISO();
    var idLeft = v.idExpiry ? daysBetween(today, v.idExpiry) : null;
    var recLeft = v.recordIssued ? (RECORD_VALID_DAYS - daysBetween(v.recordIssued, today)) : null;
    var expired = [];
    if (idLeft != null && idLeft < 0) expired.push(L('بطاقة الرقم القومي', 'the national ID'));
    if (recLeft != null && recLeft < 0) expired.push(L('صحيفة الحالة الجنائية', 'the criminal record'));
    if (expired.length) {
      return { key: 'expired', tone: 'bad', label: L('التوثيق منتهي', 'Verification expired'),
        expired: expired, idLeft: idLeft, recLeft: recLeft,
        note: L('صلاحية ' + expired.join(' و') + ' خلصت. مش هتقدر تنزل الشغل لحد ما ترفع نسخة جديدة وتتراجع.',
          'The validity of ' + expired.join(' and ') + ' has ended. You cannot go online until a new copy is reviewed.') };
    }
    var warn = [];
    if (idLeft != null && idLeft <= WARN_DAYS) warn.push(L('بطاقة الرقم القومي بتنتهي بعد ' + idLeft + ' يوم', 'the national ID expires in ' + idLeft + ' days'));
    if (recLeft != null && recLeft <= WARN_DAYS) warn.push(L('صحيفة الحالة الجنائية بتنتهي بعد ' + recLeft + ' يوم', 'the criminal record expires in ' + recLeft + ' days'));
    if (warn.length) {
      return { key: 'expiring', tone: 'warn', label: L('موثّق — الصلاحية قربت', 'Verified — expiring soon'),
        warn: warn, idLeft: idLeft, recLeft: recLeft,
        note: L('التوثيق شغّال، بس ' + warn.join(' و') + '. جهّز النسخة الجديدة قبل ما تنتهي.',
          'Verification is active, but ' + warn.join(' and ') + '. Get the new copy before it ends.') };
    }
    return { key: 'approved', tone: 'ok', label: L('موثّق', 'Verified'), idLeft: idLeft, recLeft: recLeft,
      note: L('التوثيق مقبول. تقدر تنزل الشغل.', 'Verification approved. You can go online.') };
  }

  /* ---------- البوابة: تنزل الشغل ولا لأ ---------- */
  function gateOnline() {
    var st = statusOf();
    if (st.key === 'approved' || st.key === 'expiring') return { ok: true, status: st };
    var why = st.key === 'none' ? L('لازم توثّق حسابك الأول — بطاقة الرقم القومي وصحيفة الحالة الجنائية', 'Verify your account first — national ID and criminal record')
      : st.key === 'pending' ? L('توثيقك لسه قيد المراجعة — مش هتقدر تنزل الشغل قبل الموافقة', 'Your verification is still under review — you cannot go online before approval')
        : st.key === 'rejected' ? L('توثيقك مرفوض — صلّح السبب وابعت تاني', 'Your verification was rejected — fix the reason and submit again')
          : L('صلاحية توثيقك خلصت — ارفع نسخة جديدة', 'Your verification has expired — upload a new copy');
    return { ok: false, status: st, why: why, route: st.key === 'none' ? 'verify' : 'verify' };
  }

  /* ---------- شارة الراكب: موثّق ولا لأ (من غير صور ولا رقم قومي) ---------- */
  function badgeHtml(ok) {
    return ok ? '<span class="pill ok sm">' + L('موثّق', 'Verified') + '</span>'
      : '<span class="pill warn sm">' + L('من غير توثيق', 'Not verified') + '</span>';
  }
  function driverVerifiedFor(ride) {
    try {
      if (!ride || !ride.driver) return false;
      var d = M.state().driver || {};
      var same = ride.driver.name === d.name && ride.driver.plate === d.plate;
      if (!same) return !!ride.driver.verified; /* سائق من الشبكة: بنصدّق اللي جاي مع الطلب بس */
      var st = statusOf();
      return st.key === 'approved' || st.key === 'expiring';
    } catch (e) { return false; }
  }

  /* ---------- التنظيف التلقائي: لو الصلاحية خلصت وهو شغّال ---------- */
  function sweep() {
    var st = statusOf();
    var s = M.state();
    if (st.key === 'expired' && s.driver && s.driver.online) {
      s.driver.online = false;
      s.verify.autoStoppedAt = Date.now();
      M.save(true);
      return true;
    }
    return false;
  }

  /* ---------- شاشة التوثيق ---------- */
  function bar(title, sub, back) {
    return '<header class="bar"><div class="mm">MM</div>' +
      '<div class="grow"><h1>' + esc(title) + '</h1><p class="sub" data-notr>' + esc(sub) + '</p></div>' +
      back + '</header>';
  }
  function backBtn(route) {
    return '<button class="icon-btn" data-go="' + esc(route) + '" aria-label="' + esc(L('رجوع', 'Back')) + '">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>';
  }

  function viewVerify() {
    var v = vs();
    var st = statusOf();
    var s = M.state();
    var rows = needDocs().map(function (d) {
      var got = v.docs[d.k];
      return '<div class="book-row" data-doc="' + esc(d.k) + '">' +
        '<span class="grow"><b>' + esc(L(d.ar, d.en)) + '</b>' +
        '<small>' + (got ? L('مستند نموذج مرفوع · ' + M.dayText(got.at), 'Sample document attached · ' + M.dayText(got.at))
          : L('مش مرفوع', 'Not attached')) + '</small></span>' +
        (got ? '<button class="mini danger" data-docdel="' + esc(d.k) + '">' + esc(L('شيل', 'Remove')) + '</button>'
          : '<button class="mini" data-docsample="' + esc(d.k) + '">' + esc(L('مستند نموذج', 'Sample doc')) + '</button>') +
        '</div>';
    }).join('');

    var statusCard = '<div class="status-card" style="border-color:' +
      (st.tone === 'ok' ? '#2f5a4e' : st.tone === 'bad' ? '#7a3a3a' : '#5a4a2f') + '">' +
      '<div>' + (st.tone === 'ok' ? '<div class="okmark">✓</div>' : '') +
      '<b>' + esc(st.label) + '</b><small>' + esc(st.note || '') + '</small>' +
      (st.reason ? '<small>' + esc(L('سبب الرفض: ', 'Reason: ') + st.reason) + '</small>' : '') +
      '</div></div>';

    var canSubmit = needDocs().every(function (d) { return !!v.docs[d.k]; }) && v.idExpiry && v.recordIssued;

    var node = el('<div class="screen">' + bar(L('توثيق السائق', 'Driver verification'), L('نموذج تجريبي — مفيش مستندات حقيقية', 'Demo — no real documents'), backBtn('drive')) +
      '<div class="content">' + statusCard +
        '<div class="card">' +
          '<div class="mc-h"><b>' + esc(L('المستندات المطلوبة', 'Required documents')) + '</b><small>' + esc(L('نموذج', 'Sample')) + '</small></div>' +
          rows +
          '<p class="tiny" style="margin-top:10px">' + esc(L('رفع صورة حقيقية متوقف في النسخة التجريبية: الأزرار دي بتحط مستند نموذج على الجهاز بس، ومفيش صورة ولا رقم قومي بيتبعتوا لأي مكان.',
            'Real photo upload is disabled in this demo: these buttons put a sample document on the device only, and no photo or ID number is sent anywhere.')) + '</p>' +
          '<button class="btn ghost" id="realUpload" disabled title="' + esc(L('متوقف في النسخة التجريبية', 'Disabled in the demo')) + '" style="margin-top:8px;opacity:.55">' +
            esc(L('رفع صورة حقيقية (متوقف)', 'Upload a real photo (disabled)')) + '</button>' +
        '</div>' +
        '<div class="card">' +
          '<div class="mc-h"><b>' + esc(L('تواريخ الصلاحية', 'Validity dates')) + '</b><small></small></div>' +
          '<div class="kv">' +
            '<div><span>' + esc(L('بطاقة الرقم القومي سارية لحد', 'National ID valid until')) + '</span>' +
              '<input type="date" id="vIdExpiry" value="' + esc(v.idExpiry || '') + '" style="background:#0e1a2b;border:1px solid var(--line);color:var(--text);border-radius:9px;padding:5px 7px;font-family:inherit;font-size:12px"></div>' +
            '<div><span>' + esc(L('صحيفة الحالة الجنائية صادرة في', 'Criminal record issued on')) + '</span>' +
              '<input type="date" id="vRecordIssued" value="' + esc(v.recordIssued || '') + '" style="background:#0e1a2b;border:1px solid var(--line);color:var(--text);border-radius:9px;padding:5px 7px;font-family:inherit;font-size:12px"></div>' +
            '<div><span>' + esc(L('صلاحية صحيفة الحالة الجنائية', 'Criminal record validity')) + '</span><b>' + RECORD_VALID_DAYS + ' ' + esc(L('يوم', 'days')) + '</b></div>' +
          '</div>' +
          '<p class="tiny" style="margin-top:8px">' + esc(L('3 شهور هي المدة المعتادة لصحيفة الحالة الجنائية في مصر، والصحيفة بتتوجه لجهة واحدة، فالمطلوب نسخة موجهة للشركة أو للتطبيق.',
            'Three months is the usual validity of an Egyptian criminal record, and the certificate is issued for one named authority, so a copy addressed to the company or the app is what is needed.')) + '</p>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button class="btn" id="vSubmit" ' + (canSubmit ? '' : 'disabled style="opacity:.5"') + '>' +
            esc(v.submittedAt && v.status === 'rejected' ? L('ابعت تاني للمراجعة', 'Submit again for review') : L('ابعت للمراجعة', 'Submit for review')) + '</button>' +
          '<button class="btn ghost" data-go="review">' + esc(L('لوحة المراجع (نموذج)', 'Reviewer queue (demo)')) + '</button>' +
        '</div>' +
        '<p class="tiny">' + esc(L('المراجعة في النسخة دي على الجهاز نفسه — مفيش فريق حقيقي بيراجع، ومفيش تحقق تلقائي من أي جهة.',
          'In this demo the review happens on the device itself — no real team reviews it, and nothing is checked automatically with any authority.')) + '</p>' +
      '</div></div>');

    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      var sm = e.target.closest('[data-docsample]');
      if (sm) {
        var k = sm.getAttribute('data-docsample');
        var vv = vs();
        vv.docs[k] = { at: Date.now(), sample: true };
        M.save(); M.render(true);
        return;
      }
      var dl = e.target.closest('[data-docdel]');
      if (dl) {
        var vv2 = vs();
        delete vv2.docs[dl.getAttribute('data-docdel')];
        M.save(); M.render(true);
        return;
      }
      if (e.target.closest('#vSubmit')) {
        submit();
        return;
      }
    });
    node.addEventListener('change', function (e) {
      var vv3 = vs();
      if (e.target.id === 'vIdExpiry') { vv3.idExpiry = e.target.value; M.save(true); M.render(true); }
      if (e.target.id === 'vRecordIssued') { vv3.recordIssued = e.target.value; M.save(true); M.render(true); }
    });
    return node;
  }

  function submit() {
    var v = vs();
    var miss = needDocs().filter(function (d) { return !v.docs[d.k]; });
    if (miss.length) { M.toast(L('ناقص: ' + miss[0].ar, 'Missing: ' + miss[0].en)); return; }
    if (!v.idExpiry || !v.recordIssued) { M.toast(L('اكتب تواريخ الصلاحية الأول', 'Enter the validity dates first')); return; }
    v.submittedAt = Date.now();
    v.status = 'pending';
    v.reason = '';
    v.history.unshift({ at: Date.now(), action: 'submit', by: 'driver', reason: '' });
    v.history = v.history.slice(0, 20);
    M.save();
    M.render(true);
    M.toast(L('وصل طلب التوثيق — مستني المراجعة', 'Verification request submitted — waiting for review'));
  }

  function decide(action, reason) {
    var v = vs();
    if (!v.submittedAt) return;
    v.status = action === 'approve' ? 'approved' : 'rejected';
    v.reason = action === 'approve' ? '' : (reason || '');
    v.decidedAt = Date.now();
    v.reviewer = 'team';
    v.history.unshift({ at: Date.now(), action: action, by: 'team', reason: reason || '' });
    v.history = v.history.slice(0, 20);
    M.save();
    M.render(true);
    M.toast(action === 'approve' ? L('التوثيق اتقبل', 'Verification approved') : L('الطلب اترفض — السائق هيشوف السبب', 'Rejected — the driver sees the reason'));
  }

  /* ---------- لوحة المراجع ---------- */
  var REASONS = [
    { ar: 'الصورة مش واضحة', en: 'The photo is not clear' },
    { ar: 'البطاقة منتهية', en: 'The ID has expired' },
    { ar: 'صحيفة الحالة الجنائية أقدم من 3 شهور', en: 'The criminal record is older than 3 months' },
    { ar: 'الاسم مش مطابق', en: 'The name does not match' },
    { ar: 'حاجة تانية', en: 'Something else' }
  ];
  function viewReview() {
    var v = vs();
    var st = statusOf();
    var counts = { pending: 0, approved: 0, rejected: 0 };
    (v.history || []).forEach(function (h) {
      if (h.action === 'submit') counts.pending++;
      if (h.action === 'approve') { counts.approved++; counts.pending = Math.max(0, counts.pending - 1); }
      if (h.action === 'reject') { counts.rejected++; counts.pending = Math.max(0, counts.pending - 1); }
    });
    if (v.status === 'pending') counts.pending = 1;
    var who = function (h) {
      if (h.by === 'driver') return L('السائق', 'The driver');
      return SHOW_REVIEWER_NAME ? L('مراجع: فريق التوثيق (اسم المراجع يظهر هنا)', 'Reviewer: verification team (the reviewer name shows here)')
        : L('فريق التوثيق', 'The verification team');
    };
    var log = (v.history || []).slice(0, 8).map(function (h) {
      var act = h.action === 'submit' ? L('طلب مراجعة', 'Submitted for review')
        : h.action === 'approve' ? L('موافقة', 'Approved') : L('رفض', 'Rejected');
      return '<div class="item"><div class="ic">' + (h.action === 'approve' ? '✓' : h.action === 'reject' ? '✕' : '…') + '</div>' +
        '<div class="info"><b>' + esc(act) + '</b><small>' + esc(M.dayText(h.at) + ' · ' + M.clock(h.at) + ' · ' + who(h)) + '</small>' +
        (h.reason ? '<small>' + esc(L('السبب: ', 'Reason: ') + h.reason) + '</small>' : '') + '</div></div>';
    }).join('') || '<div class="empty" style="padding:14px">' + esc(L('مفيش طلبات لسه', 'No requests yet')) + '</div>';

    var decideBox = '';
    if (v.status === 'pending') {
      decideBox = '<div class="card"><div class="mc-h"><b>' + esc(L('قرار', 'Decision')) + '</b><small>' + esc(L('نموذج', 'Demo')) + '</small></div>' +
        '<div class="chips" id="rvChips" style="display:flex;flex-wrap:wrap;gap:7px">' +
        REASONS.map(function (r, i) { return '<button class="chip ' + (i === 0 ? 'on' : '') + '" data-reason="' + esc(L(r.ar, r.en)) + '">' + esc(L(r.ar, r.en)) + '</button>'; }).join('') +
        '</div>' +
        '<div class="btn-row" style="margin-top:12px"><button class="btn" id="rvApprove">' + esc(L('موافقة', 'Approve')) + '</button>' +
        '<button class="btn danger" id="rvReject">' + esc(L('رفض بالسبب', 'Reject with reason')) + '</button></div></div>';
    }

    var node = el('<div class="screen">' + bar(L('لوحة المراجع', 'Reviewer queue'), L('نموذج — مفيش مراجع حقيقي', 'Demo — no real reviewer'), backBtn('verify')) +
      '<div class="content">' +
        '<div class="card"><div class="mc-row">' +
          '<div class="hs"><small>' + esc(L('بانتظار المراجعة', 'Pending')) + '</small><b>' + counts.pending + '</b></div>' +
          '<div class="hs"><small>' + esc(L('مقبولة', 'Approved')) + '</small><b>' + counts.approved + '</b></div>' +
          '<div class="hs"><small>' + esc(L('مرفوضة', 'Rejected')) + '</small><b>' + counts.rejected + '</b></div>' +
        '</div><p class="tiny" style="margin-top:8px">' + esc(L('الطلب الحالي: ', 'Current request: ') + st.label) + '</p></div>' +
        decideBox +
        '<div class="card"><div class="mc-h"><b>' + esc(L('سجل القرارات', 'Decision log')) + '</b><small></small></div>' +
          '<div class="hist">' + log + '</div></div>' +
      '</div></div>');

    var picked = L(REASONS[0].ar, REASONS[0].en);
    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      var c = e.target.closest('[data-reason]');
      if (c) {
        picked = c.getAttribute('data-reason');
        Array.prototype.forEach.call(node.querySelectorAll('[data-reason]'), function (x) { x.classList.remove('on'); });
        c.classList.add('on');
        return;
      }
      if (e.target.closest('#rvApprove')) { decide('approve', ''); return; }
      if (e.target.closest('#rvReject')) { decide('reject', picked); return; }
    });
    return node;
  }

  /* ---------- تشيك ليست قبل النزول للشغل ---------- */
  function viewChecklist() {
    var s = M.state();
    var st = statusOf();
    var docsOk = st.key === 'approved' || st.key === 'expiring';
    var carOk = !!(s.driver && s.driver.car && s.driver.plate);
    var cls = (s.driver && s.driver.classes) || {};
    var classOk = Object.keys(cls).some(function (k) { return cls[k] !== false; });
    var all = docsOk && carOk && classOk;
    function row(ok, title, sub, route, cta) {
      return '<div class="book-row"><span class="grow"><b>' + (ok ? '✓ ' : '✗ ') + esc(title) + '</b><small>' + esc(sub) + '</small></span>' +
        (ok ? '<span class="pill ok sm">' + esc(L('تمام', 'OK')) + '</span>'
          : '<button class="mini" data-go="' + esc(route) + '">' + esc(cta) + '</button>') + '</div>';
    }
    var node = el('<div class="screen">' + bar(L('قبل ما تنزل', 'Before you go online'), L('تشيك ليست السائق', 'Driver checklist'), backBtn('drive')) +
      '<div class="content">' +
        '<div class="card">' +
          row(docsOk, L('التوثيق مقبول', 'Verification approved'), st.label, 'verify', L('افتح التوثيق', 'Open verification')) +
          row(carOk, L('بيانات العربية واللوحة', 'Car and plate details'), carOk ? (s.driver.car + ' · ' + s.driver.plate) : L('مش مكتملة', 'Not complete'), 'drive', L('كمّل', 'Complete')) +
          row(classOk, L('فئة واحدة على الأقل مقبولة', 'At least one accepted class'), classOk ? L('تمام', 'OK') : L('مفيش فئة', 'No class'), 'drive', L('اختار', 'Choose')) +
        '</div>' +
        '<button class="btn" id="goOnline" ' + (all ? '' : 'disabled style="opacity:.5"') + '>' + esc(L('انزل الشغل', 'Go online')) + '</button>' +
        '<p class="tiny">' + esc(L('البوابة دي بتمنع أي سائق من غير توثيق مقبول إنه يستقبل طلبات — على الجهاز ده في النسخة التجريبية.',
          'This gate stops any driver without an approved verification from receiving requests — on this device, in the demo.')) + '</p>' +
      '</div></div>');
    node.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]');
      if (g) { M.go(g.getAttribute('data-go')); return; }
      if (e.target.closest('#goOnline')) {
        var gate = gateOnline();
        if (!gate.ok) { M.toast(gate.why); M.go(gate.route || 'verify'); return; }
        if (M.driverSetOnline) { M.driverSetOnline(true, L('انت متاح دلوقتي', 'You are online')); M.go('drive'); }
        else { M.toast(L('افتح شاشة السائق', 'Open the driver screen')); }
        return;
      }
    });
    return node;
  }

  /* ---------- شارة صغيرة تتحط في شاشة السائق ---------- */
  function driverBadgeRow() {
    var st = statusOf();
    return '<button class="support-row" id="verifyRow" type="button" style="text-align:right">' +
      '<span class="si">' + (st.key === 'approved' || st.key === 'expiring' ? '✓' : '!') + '</span>' +
      '<span style="flex:1;min-width:0"><b>' + esc(L('توثيق السائق', 'Driver verification')) + '</b>' +
      '<small>' + esc(st.label) + '</small></span>' +
      badgeHtml(st.key === 'approved' || st.key === 'expiring') + '</button>';
  }

  M.verify = {
    RECORD_VALID_DAYS: RECORD_VALID_DAYS, WARN_DAYS: WARN_DAYS,
    flags: function () { return { REQUIRE_LICENSE: REQUIRE_LICENSE, SHOW_REVIEWER_NAME: SHOW_REVIEWER_NAME }; },
    DOCS: DOCS, status: statusOf, gateOnline: gateOnline, sweep: sweep,
    badgeHtml: badgeHtml, driverVerifiedFor: driverVerifiedFor,
    submit: submit, decide: decide, state: vs, addDays: addDays, isoText: isoText,
    driverBadgeRow: driverBadgeRow
  };
  M.views.verify = viewVerify;
  M.views.review = viewReview;
  M.views.checklist = viewChecklist;
})();
