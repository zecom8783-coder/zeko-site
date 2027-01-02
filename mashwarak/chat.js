/* ==========================================================
   مشوارك — محادثة الراكب والسائق جوه المشوار
   رسايل قصيرة بتتحفظ على السيرفر، وبتوصل للطرف التاني لحظيًا.
   محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW;
  var esc = M.esc;

  var QUICK = {
    rider: ['أنا مستنيك', 'أنا عند البوابة', 'خمس دقايق وأكون جاهز', 'استنى عليّ شوية', 'تمام، شكرًا'],
    driver: ['واصل خلال خمس دقايق', 'أنا قدام المكان', 'مستني عند المدخل', 'الطريق زحمة شوية', 'تمام، شكرًا']
  };

  var sheets = {};     /* نسخة المحادثة المفتوحة دلوقتي لكل مشوار */
  var watchers = {};   /* المراقب الشغّال في الخلفية لكل مشوار */

  function box() {
    var s = M.state();
    if (!s.chat || typeof s.chat !== 'object') s.chat = {};
    return s.chat;
  }

  function entry(remoteId) {
    var b = box();
    if (!b[remoteId] || typeof b[remoteId] !== 'object') b[remoteId] = { unread: 0, lastId: 0 };
    return b[remoteId];
  }

  function unread(remoteId) {
    if (!remoteId) return 0;
    var e = box()[remoteId];
    return e && e.unread ? e.unread : 0;
  }

  function reset(remoteId) {
    if (!remoteId) return;
    var e = entry(remoteId);
    e.unread = 0;
    M.save();
  }

  function clock(ts) {
    try { return new Date(ts).toLocaleTimeString(M.loc ? M.loc() : 'ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  /* ---------- مراقبة الرسايل في الخلفية: عشان البادج يظهر من غير ما المحادثة تكون مفتوحة ---------- */
  function watch(ride, side) {
    var id = ride && ride.remoteId;
    if (!id || !M.remote || !M.remote.enabled || !M.remote.enabled()) return;
    if (watchers[id]) return;
    watchers[id] = M.remote.watchMessages(id, function (row) {
      if (!row || row.ride_id !== id) return;
      var e = entry(id);
      var mine = row.side === side;
      var sheet = sheets[id];
      if (sheet) { sheet(row); }
      if (!mine && !sheet) {
        e.unread = (e.unread || 0) + 1;
        M.save();
        try { if (navigator.vibrate) navigator.vibrate(90); } catch (er) {}
        M.toast(side === 'rider' ? 'رسالة من السائق — افتح المحادثة' : 'رسالة من الراكب — افتح المحادثة');
        M.render(true);
      }
    });
  }

  function stopWatch(remoteId) {
    /* بنسيب المراقب شغّال لحد ما المشوار يخلص — النداء ده للتخلص من الذاكرة بس */
    if (watchers[remoteId]) { try { watchers[remoteId](); } catch (e) {} delete watchers[remoteId]; }
  }

  /* ---------- شاشة المحادثة ---------- */
  function open(ride, side) {
    if (!ride || !ride.remoteId) { M.toast('المحادثة محتاجة اتصال بالسيرفر'); return; }
    var id = ride.remoteId;
    var rows = {};        /* الرسايل اللي اتعرضت، بالمفتاح */
    var order = [];
    var sheet = null;

    var title = side === 'rider' ? 'محادثة مع السائق' : 'محادثة مع الراكب';
    var who = side === 'rider' ? ((ride.driver && ride.driver.name) || 'السائق') : (ride.rider_name || (ride.rider && ride.rider.name) || 'الراكب');

    var modal = M.el('<div class="modal chatmodal"><div class="panel chatpanel">' +
      '<div class="head chathead"><div class="chaticon">💬</div><div class="grow"><b>' + esc(title) + '</b>' +
      '<small>' + esc(who) + ' · ' + esc(M.i18n.t('الرسايل بتوصل لحظيًا وبتتحفظ على السيرفر')) + '</small></div>' +
      '<button class="icon-btn" id="chatClose" aria-label="إغلاق">✕</button></div>' +
      '<div class="chatlist" id="chatList"><div class="chatempty">' + esc(M.i18n.t('مفيش رسايل لسه — ابدأ بسؤال قصير')) + '</div></div>' +
      '<div class="chatquick" id="chatQuick">' + (QUICK[side] || []).map(function (q) {
        return '<button class="chip" data-quick="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('') + '</div>' +
      '<div class="chatbar"><input id="chatInput" maxlength="300" placeholder="' + esc(M.i18n.t('اكتب رسالة قصيرة…')) + '" autocomplete="off">' +
      '<button class="btn sm" id="chatSend" style="width:auto;padding:0 16px">' + esc(M.i18n.t('ابعت')) + '</button></div>' +
      '<p class="tiny chathint">' + esc(M.i18n.t('متكتبش أرقام موبايل أو بيانات دفع في الشات.')) + '</p>' +
      '</div></div>');

    function listEl() { return modal.querySelector('#chatList'); }

    function paintRow(row, pending) {
      var key = pending ? ('p' + row.tmp) : ('r' + row.id);
      if (rows[key]) return;
      var empty = listEl().querySelector('.chatempty');
      if (empty) empty.remove();
      var mine = row.side === side;
      var div = document.createElement('div');
      div.className = 'chatmsg ' + (mine ? 'mine' : 'theirs') + (pending ? ' pending' : '');
      div.innerHTML = '<div class="bubble"><span class="txt">' + esc(row.body) + '</span>' +
        '<span class="meta">' + esc(row.at ? clock(row.at) : M.clock(Date.now())) + (pending ? ' · ' + esc(M.i18n.t('بيتبعت…')) : '') + '</span></div>';
      listEl().appendChild(div);
      rows[key] = div;
      order.push(key);
      listEl().scrollTop = listEl().scrollHeight;
      return div;
    }

    function load() {
      M.remote.listMessages(id).then(function (list) {
        (list || []).forEach(function (row) { paintRow(row, false); });
        if (!list || !list.length) {
          var e = listEl();
          if (!e.querySelector('.chatmsg')) e.innerHTML = '<div class="chatempty">' + esc(M.i18n.t('مفيش رسايل لسه — ابدأ بسؤال قصير')) + '</div>';
        }
      });
    }

    function send(text) {
      var body = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
      if (!body) return;
      var tmp = { tmp: String(Date.now()), side: side, body: body, at: new Date().toISOString() };
      var node = paintRow(tmp, true);
      M.remote.sendMessage(id, side, body).then(function (row) {
        if (node && node.parentNode) node.remove();
        delete rows['p' + tmp.tmp];
        if (row) { paintRow(row, false); }
        else { M.toast('الرسالة ما وصلتش للسيرفر — جرّب تاني'); }
      });
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#chatClose')) { close(); return; }
      var q = e.target.closest('[data-quick]');
      if (q) { send(q.getAttribute('data-quick')); return; }
      if (e.target.closest('#chatSend')) {
        var inp = modal.querySelector('#chatInput');
        var v = inp ? inp.value : '';
        if (inp) inp.value = '';
        send(v);
        return;
      }
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var inp = modal.querySelector('#chatInput');
      if (!inp || document.activeElement !== inp) return;
      e.preventDefault();
      var v = inp.value;
      inp.value = '';
      send(v);
    });

    function close() {
      if (sheets[id] === sheet) delete sheets[id];
      modal.remove();
      M.render(true);
    }

    /* الشات بره #app: أي رندر للشاشة بيمسح #app وبيقفل المودال */
    document.body.appendChild(modal);
    reset(id);
    sheet = function (row) {
      /* رسالة جديدة وصلت من المراقب */
      if (row.side !== side) {
        var e = entry(id);
        if (e.unread) { e.unread = 0; M.save(); }
      }
      paintRow(row, false);
    };
    sheets[id] = sheet;
    watch(ride, side);
    load();
    try { var inp2 = modal.querySelector('#chatInput'); if (inp2) inp2.focus(); } catch (e) {}
  }

  M.chat = { open: open, watch: watch, unread: unread, reset: reset, stop: stopWatch };
})();
