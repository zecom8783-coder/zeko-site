/* مشوارك — الشاشات العامة: البداية، الرئيسية، رحلاتي، إعدادات الأجرة، عن التطبيق */
(function () {
  'use strict';
  var M = window.MSW;
  var el = M.el, esc = M.esc, money = M.money;

  var ENG = 'ENG/ MOHAMED MAGED &middot; OWNER &amp; DEVELOPER';

  function refCode() {
    try {
      var k = localStorage.getItem('mashwarak.refcode');
      if (!k) { k = 'MW' + Math.random().toString(36).slice(2, 7).toUpperCase(); localStorage.setItem('mashwarak.refcode', k); }
      return k;
    } catch (e) { return 'MASHWARAK'; }
  }

  function inviteHref() {
    var name = '';
    try {
      var st = JSON.parse(localStorage.getItem('mashwarak.v1') || '{}');
      name = (st.rider && st.rider.name) || '';
    } catch (e) {}
    var latin = /^[\x20-\x7E]+$/.test(name) ? name : '';
    return 'invite.html?ref=' + encodeURIComponent(refCode()) + '&name=' + encodeURIComponent(name) +
      (latin ? '&name_en=' + encodeURIComponent(latin) : '');
  }

  function langLabel() {
    try { return M.i18n ? M.i18n.label() : 'EN'; } catch (e) { return 'EN'; }
  }
  var OWNER_AR = 'محمد ماجد، مالك ومطوّر';

  function bar(title, sub, rightHtml) {
    return '' +
      '<header class="bar">' +
      '<div class="mm">MM</div>' +
      '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<p class="sub"' + (sub === 'Mashwarak' || sub === 'مشوارك' ? ' data-notr' : '') + '>' + sub + '</p>' : '') + '</div>' +
      (rightHtml || '') +
      '<button class="lang-btn" id="langBtn" type="button" aria-label="Language">' + langLabel() + '</button>' +
      '</header>';
  }

  /* ---------------- الشاشة الافتتاحية ---------------- */
  function viewSplash() {
    var s = M.state();
    var node = el('' +
      '<div class="screen">' +
      '<div class="splash">' +
      '<div class="mark">MM</div>' +
      '<h1 class="title">مشوارك</h1>' +
      '<p class="en-name" dir="ltr">MASHWARAK</p>' +
      '<p class="tagline">مشاويرك في مصر — على الخريطة، وبأجرة واضحة قبل ما تتحرك</p>' +
      '<div class="owner">' + OWNER_AR.replace('، ', '، <span>') + '</span></div>' +
      '<div class="eng" dir="ltr">' + ENG + '</div>' +
      '<div class="load"><i></i><i></i><i></i></div>' +
      '</div>' +
      '</div>');
    var done = false;
    function next() { if (done) return; done = true; if (M.currentRoute && M.currentRoute() !== 'splash') return; M.go('home'); }
    setTimeout(next, 2400);
    node.addEventListener('click', next);
    return node;
  }

  /* ---------------- الرئيسية ---------------- */
  function viewHome() {
    var s = M.state();
    var ride = s.ride;
    var active = ride && ride.status !== 'finished' && ride.status !== 'canceled' ? ride : null;
    var trips = s.history.length;
    var node = el('' +
      '<div class="screen">' +
      bar(M.i18n.brand(), M.i18n.en() ? 'مشوارك' : 'Mashwarak', '<button class="icon-btn" data-go="about" aria-label="عن التطبيق">' +
        '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.6"/></svg></button>') +
      '<div class="content">' +
        '<div class="hero">' +
          '<h2>رايح فين النهارده؟</h2>' +
          '<p>حدد مكانك ومكان وصولك، شوف الأجرة قبل ما تأكد، وتابع السائق على الخريطة خطوة بخطوة.</p>' +
          '<div class="badges">' + M.connBadge() + '<span class="pill live">خرائط مفتوحة</span>' +
          (trips ? '<span class="pill">' + trips + ' مشوار في السجل</span>' : '') + '</div>' +
        '</div>' +
        (active ? '<button class="card" data-go="' + (active.status === 'searching' || active.status === 'accepted' || active.status === 'arrived' || active.status === 'started' ? 'ride' : 'ride') + '" style="text-align:right;display:flex;align-items:center;gap:10px">' +
          '<span class="pill warn"><span class="dot pulse"></span>مشوار شغّال</span>' +
          '<span class="grow" style="font-size:12px;color:#c8d6e8">' + esc(active.pickup.label) + ' ← ' + esc(active.dropoff.label) + '</span>' +
          '<span style="color:var(--accent);font-weight:800;font-size:12px">تابع</span></button>' : '') +
        (function () {
          if (active) return '';
          var lastT = (s.history || []).slice(-1)[0];
          if (!lastT || !lastT.pickup || lastT.pickup.lat == null || !lastT.dropoff || lastT.dropoff.lat == null) return '';
          var fareT = (lastT.fare && lastT.fare.total) ? money(lastT.fare.total) + ' ' + M.CURRENCY : '';
          var kmT = lastT.distanceM ? (Number(lastT.distanceM) / 1000).toFixed(1) + ' كم' : '';
          var whenT = lastT.finishedAt || lastT.createdAt ? M.clock(lastT.finishedAt || lastT.createdAt) : '';
          var metaT = [kmT, whenT].filter(Boolean).join(' · ');
          return '<div class="card last-trip">' +
            '<div class="lt-top"><b>آخر مشوار</b><small>' + esc(metaT) + '</small></div>' +
            '<div class="lt-route">' +
              '<div><i style="color:var(--accent)">●</i><span>' + esc(lastT.pickup.label) + '</span></div>' +
              '<div><i style="color:#ffd166">■</i><span>' + esc(lastT.dropoff.label) + '</span></div>' +
            '</div>' +
            '<button class="btn" data-last="1" type="button">اطلب تاني' + (fareT ? ' · ' + fareT : '') + '</button>' +
          '</div>';
        })() +
        '<div class="roles">' +
          '<button class="role" data-go="ride">' +
            '<span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3.2"/><path d="M5.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/></svg></span>' +
            '<span><b>أنا راكب</b><small>اطلب مشوار وشوف الأجرة قبل ما تأكد</small></span>' +
            '<span class="arrow">‹</span>' +
          '</button>' +
          '<button class="role drv" data-go="drive">' +
            '<span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9a2 2 0 011.9 1.3L20 13v4H4z"/><circle cx="8" cy="13.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="13.5" r="1.1" fill="currentColor" stroke="none"/></svg></span>' +
            '<span><b>أنا سائق</b><small>' + (s.driver.online ? 'متاح دلوقتي — مستني طلبات' : 'انزل الشغل واستقبل الطلبات') + '</small></span>' +
            '<span class="arrow">‹</span>' +
          '</button>' +
        '</div>' +
        '<a class="dl-card" href="https://zeko-apks.onrender.com/mashwarak/download/Mashwarak-latest.apk" download style="text-decoration:none;color:inherit">' +
          '<span class="dl-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 11l5 5 5-5M5 20h14"/></svg></span>' +
          '<span style="flex:1;min-width:0"><b>حمّل تطبيق مشوارك للأندرويد</b><small>APK مجاني — نفس التطبيق اللي على الموقع، وبيتحدّث مع كل نسخة</small></span>' +
          '<span class="btn">تحميل</span>' +
        '</a>' +
        (function () {
          if (M.isStandalone && M.isStandalone()) return '';
          if (M.canInstall && M.canInstall()) {
            return '<button class="install-row" id="installBtn"><span class="si">⬇</span>' +
              '<span style="flex:1;min-width:0"><b>ثبّت مشوارك على شاشتك</b><small>يفتح زي التطبيق، ويشتغل من غير نت في الحاجات الأساسية</small></span>' +
              '<span class="pill live">تثبيت</span></button>';
          }
          var ios = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
          if (ios) {
            return '<div class="install-row"><span class="si">ⓘ</span>' +
              '<span style="flex:1;min-width:0"><b>ثبّت مشوارك على الآيفون</b><small>من سفاري: زرار المشاركة ← «إضافة إلى الشاشة الرئيسية»</small></span></div>';
          }
          return '';
        })() +
        '<a class="support-row" href="tel:' + esc(M.SUPPORT.phone) + '">' +
          '<span class="si"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A17 17 0 014.5 5.7 2 2 0 016.5 3.5z"/></svg></span>' +
          '<span style="flex:1;min-width:0"><b>الدعم والمكالمات</b><small>' + esc(M.SUPPORT.display) + '</small></span>' +
          '<span class="pill">اتصل</span>' +
        '</a>' +
        '<button class="support-row" id="inviteBtn" type="button">' +
          '<span class="si"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M17 8.5v5M14.5 11h5"/></svg></span>' +
          '<span style="flex:1;min-width:0"><b>اعزم صاحبك</b><small>ابعتلهم لينك مشوارك</small></span>' +
          '<span class="pill">اعزم</span>' +
        '</button>' +
        '<div class="card home-stats">' +
          '<div class="hs"><small>رصيد المحفظة</small><b>' + money(s.wallet.balance) + ' ' + esc(M.CURRENCY) + '</b></div>' +
          '<div class="hs"><small>آخر مشوار</small><b>' + (s.history.length && s.history[s.history.length - 1].fare ? money(s.history[s.history.length - 1].fare.total) + ' ' + esc(M.CURRENCY) : '—') + '</b></div>' +
          '<div class="hs"><small>' + (M.i18n.en() ? (s.history.length === 1 ? 'Trip' : 'Trips') : 'عدد المشاوير') + '</small><b>' + s.history.length + '</b></div>' +
        '</div>' +
        (function () {
          var start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
          var month = s.history.filter(function (t) { return Number(t.finishedAt || t.createdAt || 0) >= start.getTime(); });
          var spent = month.reduce(function (a, t) { return a + Number((t.fare && t.fare.total) || 0); }, 0);
          var km = month.reduce(function (a, t) { return a + Number(t.distanceM || 0); }, 0) / 1000;
          var allSpent = s.history.reduce(function (a, t) { return a + Number((t.fare && t.fare.total) || 0); }, 0);
          var allKm = s.history.reduce(function (a, t) { return a + Number(t.distanceM || 0); }, 0) / 1000;
          return '<div class="card month-card">' +
            '<div class="mc-h"><b>الشهر ده</b><small>من سجل الجهاز</small></div>' +
            '<div class="mc-row">' +
              '<div class="hs"><small>مشاوير</small><b>' + month.length + '</b></div>' +
              '<div class="hs"><small>مسافة</small><b>' + (km ? km.toFixed(1) : '0') + ' كم</b></div>' +
              '<div class="hs"><small>مصروف</small><b>' + money(spent) + ' ' + esc(M.CURRENCY) + '</b></div>' +
            '</div>' +
            '<div class="mc-split"><span>الإجمالي من الأول</span></div>' +
            '<div class="mc-row">' +
              '<div class="hs"><small>كل المشاوير</small><b>' + s.history.length + '</b></div>' +
              '<div class="hs"><small>كل المسافة</small><b>' + (allKm ? allKm.toFixed(1) : '0') + ' كم</b></div>' +
              '<div class="hs"><small>كل المصروف</small><b>' + money(allSpent) + ' ' + esc(M.CURRENCY) + '</b></div>' +
            '</div>' +
          '</div>';
        })() +
        (function () {
          var places = (s.savedPlaces || []).slice(0, 8);
          if (!places.length) return '';
          return '<div class="card book-card" style="padding:10px 14px">' +
            '<div class="mc-h"><b>أماكنك المحفوظة</b><small>عدّل الاسم أو امسح أو خلّيه البيت/الشغل</small></div>' +
            places.map(function (p, i) {
              var isHome = s.home && s.home.label === p.label;
              var isWork = s.work && s.work.label === p.label;
              return '<div class="book-row">' +
                '<span class="grow"><b>' + esc(p.label) + '</b><small>' + esc(p.area || '') + '</small></span>' +
                '<button class="mini" data-act="home" data-idx="' + i + '">' + (isHome ? '✓ البيت' : 'البيت') + '</button>' +
                '<button class="mini" data-act="work" data-idx="' + i + '">' + (isWork ? '✓ الشغل' : 'الشغل') + '</button>' +
                '<button class="mini" data-act="rename" data-idx="' + i + '">تعديل</button>' +
                '<button class="mini danger" data-act="del" data-idx="' + i + '">مسح</button>' +
              '</div>';
            }).join('') +
          '</div>';
        })() +
        (function () {
          if (s.ui && s.ui.tourDone) return '';
          return '<div class="card tour-card" style="padding:14px">' +
            '<div class="mc-h"><b>قبل ما تبدأ — إيه الحقيقي وإيه التجريبي</b><small>اقراها مرة واحدة وهنشيلها</small></div>' +
            '<div class="tour-line ok"><b>حقيقي:</b> <span>الخريطة والمسارات (OpenStreetMap + OSRM)، حساب الأجرة، الطلبات اللي بتتزامن بين جهازين على السيرفر، متابعة الموقع، لينك مشاركة المشوار، والإيصال.</span></div>' +
            '<div class="tour-line warn"><b>تجريبي:</b> <span>مفيش سائقين حقيقيين مسجلين لسه، السائق اللي بيظهر مكتوب عليه «تجريبي»، ومحفظة الفلوس وهمية — الدفع كاش بينك وبين السائق.</span></div>' +
            '<div class="tour-line"><b>لسه مش موجود:</b> <span>حسابات برقم موبايل، تحقق هوية للسائقين، ودفع أونلاين.</span></div>' +
            '<button class="btn soft" id="tourDone" style="margin-top:10px">تمام، فهمت</button>' +
          '</div>';
        })() +
        (function () {
          var last = (s.history || [])[0];
          if (!last || !last.pickup || last.pickup.lat == null || !last.dropoff || last.dropoff.lat == null) return '';
          return '<div class="card book-card" style="padding:10px 14px">' +
            '<div class="mc-h"><b>آخر مشوار</b><small>بضغطة واحدة من غير ما تكتب عناوين</small></div>' +
            '<div class="book-row">' +
              '<span class="grow"><b>' + esc(last.pickup.label) + ' ← ' + esc(last.dropoff.label) + '</b><small>' +
                esc(last.driver && last.driver.name ? last.driver.name : '') + '</small></span>' +
              '<button class="mini" data-last="1">اطلب زي آخر مشوار</button>' +
            '</div>' +
          '</div>';
        })() +
        (function () {
          var favs = s.favDrivers || [];
          if (!favs.length) return '';
          return '<div class="card book-card" style="padding:10px 14px">' +
            '<div class="mc-h"><b>السائقين المفضلين</b><small>اللي قيّمتهم 5 نجوم</small></div>' +
            favs.map(function (f) {
              return '<div class="book-row">' +
                '<span class="grow"><b>' + esc(f.name) + ' ★</b><small>' + esc(f.car || '') + (f.plate ? ' · ' + esc(f.plate) : '') + '</small></span>' +
                '<button class="mini" data-fav="' + esc(f.name) + '">اطلب منه تاني</button>' +
                '<button class="mini danger" data-unfav="' + esc(f.name) + '">مسح</button>' +
              '</div>';
            }).join('') +
          '</div>';
        })() +
        (function () {
          var rec = s.recurring || [];
          if (!rec.length) return '';
          return '<div class="card book-card" style="padding:10px 14px">' +
            '<div class="mc-h"><b>مشاوير متكررة</b><small>بضغطة تحجز زي المرة اللي فاتت</small></div>' +
            rec.map(function (r, i) {
              return '<div class="book-row">' +
                '<span class="grow"><b>' + esc(r.pickup.label) + ' ← ' + esc(r.dropoff.label) + '</b><small>كل يوم' + (r.when ? ' · بعد ' + Math.round(r.when) + ' دقيقة' : '') + '</small></span>' +
                '<button class="mini" data-rec="' + i + '">احجز زي المرة اللي فاتت</button>' +
                '<button class="mini danger" data-unrec="' + i + '">مسح</button>' +
              '</div>';
            }).join('') +
          '</div>';
        })() +
        '<div class="card" style="display:flex;align-items:center;gap:10px;padding:12px 14px">' +
          '<span class="pill ok"><span class="dot pulse"></span>الشبكة</span>' +
          '<span class="grow" style="font-size:11.5px;color:#b6c6da">سائقين متاحين دلوقتي: <b id="liveDrivers">—</b></span>' +
        '</div>' +
        '<div class="tiles">' +
          '<button class="tile" data-go="history"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg></span>رحلاتي</button>' +
          '<button class="tile" data-go="fare"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16v10H4z"/><circle cx="12" cy="12" r="2.4"/></svg></span>إعدادات الأجرة</button>' +
          '<button class="tile" data-go="ops"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg></span>لوحة التشغيل</button>' +
          '<button class="tile" data-go="safety"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z"/><path d="M9.2 12.2l2 2 3.6-3.8"/></svg></span>الأمان</button>' +
          '<button class="tile" data-go="about"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.6"/></svg></span>عن التطبيق</button>' +
        '</div>' +
        '<div class="owner-strip"><div class="mm">MM</div><div><b>' + OWNER_AR + '</b><small dir="ltr">' + ENG + '</small></div></div>' +
        '<p class="foot">مشوارك — نسخة ' + esc(M.VERSION) + ' · مزامنة حقيقية بين الأجهزة عبر Supabase<br>الخرائط © مساهمو OpenStreetMap</p>' +
        '<p class="foot foot-support">الدعم: <a href="tel:' + esc(M.SUPPORT.phone) + '" dir="ltr">' + esc(M.SUPPORT.local) + '</a> · <a href="mailto:' + esc(M.SUPPORT.email) + '" dir="ltr">' + esc(M.SUPPORT.email) + '</a></p>' +
        '<p class="foot foot-apps"><a href="https://zeko-apps.onrender.com/apps/">كل برامج محمد ماجد</a></p>' +
      '</div>' +
      '</div>');
    node.addEventListener('click', function (e) {
      if (e.target.closest('#inviteBtn')) { location.href = inviteHref(); return; }
      if (e.target.closest('#tourDone')) {
        var stT = M.state();
        stT.ui = stT.ui || {};
        stT.ui.tourDone = true;
        M.save(true); M.render();
        return;
      }
      var lastBtn = e.target.closest('[data-last]');
      if (lastBtn) {
        var stL = M.state();
        var last = (stL.history || [])[0];
        if (!last || !last.pickup || last.pickup.lat == null || !last.dropoff || last.dropoff.lat == null) { M.toast('مفيش مشوار قديم كامل على الجهاز'); return; }
        stL.draft = { pickup: last.pickup, dropoff: last.dropoff, when: 0 };
        /* لو فيه مشوار خلص لسه معروض، اقفله عشان «اطلب تاني» يفتح طلب جديد مش الإيصال */
        if (stL.ride && (stL.ride.status === 'finished' || stL.ride.status === 'canceled')) stL.ride = null;
        M.save(true);
        M.go('ride');
        /* من غير كده الأجرة تفضل صفر والزرار يرفض الطلب من غير ما يقول السبب */
        if (M.rideSetPoint) M.rideSetPoint('dropoff', last.dropoff);
        return;
      }
      var fav = e.target.closest('[data-fav]');
      if (fav) {
        var stF = M.state();
        var nm = fav.getAttribute('data-fav');
        var last = (stF.history || []).slice().reverse().filter(function (t) { return t.driver && t.driver.name === nm; })[0];
        if (!last) { M.toast('مفيش مشوار قديم مع السائق ده'); return; }
        if (!last.pickup || last.pickup.lat == null || !last.dropoff || last.dropoff.lat == null) { M.toast('المشوار القديم مالوش مكان محفوظ — اختار العنوان من جديد'); return; }
        stF.draft = { pickup: last.pickup, dropoff: last.dropoff, when: 0 };
        if (stF.ride && (stF.ride.status === 'finished' || stF.ride.status === 'canceled')) stF.ride = null;
        M.save(true);
        M.go('ride');
        if (M.rideSetPoint) M.rideSetPoint('dropoff', last.dropoff);
        return;
      }
      var unf = e.target.closest('[data-unfav]');
      if (unf) {
        var stU = M.state();
        var nmU = unf.getAttribute('data-unfav');
        stU.favDrivers = (stU.favDrivers || []).filter(function (f) { return f.name !== nmU; });
        M.save(); M.toast('اتشال من المفضلين'); M.render();
        return;
      }
      var rec = e.target.closest('[data-rec]');
      if (rec) {
        var stR = M.state();
        var r0 = (stR.recurring || [])[parseInt(rec.getAttribute('data-rec'), 10)];
        if (!r0) return;
        if (!r0.pickup || r0.pickup.lat == null || !r0.dropoff || r0.dropoff.lat == null) { M.toast('المشوار المتكرر مالوش مكان محفوظ — اختار العنوان من جديد'); return; }
        stR.draft = { pickup: r0.pickup, dropoff: r0.dropoff, when: 0 };
        M.save(true);
        M.go('ride');
        return;
      }
      var unrec = e.target.closest('[data-unrec]');
      if (unrec) {
        var stX = M.state();
        stX.recurring = (stX.recurring || []).filter(function (_, i) { return i !== parseInt(unrec.getAttribute('data-unrec'), 10); });
        M.save(); M.toast('اتشال من المتكررة'); M.render();
        return;
      }
      var ab = e.target.closest('[data-act]');
      if (ab) {
        var st = M.state();
        var i = parseInt(ab.getAttribute('data-idx'), 10);
        var p = (st.savedPlaces || [])[i];
        if (!p) return;
        var act = ab.getAttribute('data-act');
        if (act === 'home') { st.home = { label: p.label, lat: p.lat, lng: p.lng }; M.save(); M.toast('البيت اتحدد'); M.render(); }
        else if (act === 'work') { st.work = { label: p.label, lat: p.lat, lng: p.lng }; M.save(); M.toast('الشغل اتحدد'); M.render(); }
        else if (act === 'del') { st.savedPlaces.splice(i, 1); M.save(); M.toast('المكان اتمسح'); M.render(); }
        else if (act === 'rename') {
          var name = window.prompt('اسم المكان', p.label);
          if (name && name.trim()) { st.savedPlaces[i].label = name.trim(); M.save(); M.render(); }
        }
        return;
      }
      if (e.target.closest('#installBtn')) {
        M.installApp().then(function (ok) { if (ok) M.toast('تمام — مشوارك بقى على شاشتك'); });
        return;
      }
      var t = e.target.closest('[data-go]');
      if (t) M.go(t.getAttribute('data-go'));
    });
    if (M.remote && M.remote.enabled()) {
      M.remote.onlineCount().then(function (n) {
        var b = node.querySelector('#liveDrivers');
        if (b) b.textContent = n > 0 ? (n + ' سائق') : 'مفيش حد مسجّل دلوقتي';
      });
    }
    return node;
  }

  /* نفس المشوار تاني */
  function rideAgain(id) {
    var s = M.state(), r = null, i;
    for (i = 0; i < s.history.length; i++) if (s.history[i].id === id) r = s.history[i];
    if (!r) return;
    if (s.ride && (s.ride.status === 'finished' || s.ride.status === 'canceled')) s.ride = null;
    s.draft = {
      pickup: r.pickup, dropoff: r.dropoff,
      classKey: (r.fare && r.fare.classKey) || 'normal',
      distanceM: r.distanceM, durationS: r.durationS,
      geo: r.geo, source: r.source
    };
    M.save();
    M.go('ride');
    M.fetchRoute(r.pickup, r.dropoff).then(function (res) {
      var st = M.state();
      if (!st.draft || !st.draft.dropoff || st.draft.dropoff.label !== r.dropoff.label) return;
      st.draft.distanceM = res.distanceM;
      st.draft.durationS = res.durationS;
      st.draft.geo = res.geo;
      st.draft.source = res.source;
      M.save(true);
      M.render(true);
    });
  }

  /* ---------------- رحلاتي ---------------- */
  function viewHistory() {
    var s = M.state();
    var items = s.history.slice().reverse();
    var body = items.length ? items.map(function (r) {
      return '' +
        '<div class="item">' +
        '<div class="ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9a2 2 0 011.9 1.3L20 13v4H4z"/></svg></div>' +
        '<div class="info"><b>' + esc(r.pickup.label) + ' ← ' + esc(r.dropoff.label) + '</b>' +
        '<small><span class="pill ok sm">مكتمل</span> ' + esc(M.dayText(r.finishedAt || r.createdAt)) + ' · ' + esc(M.clock(r.finishedAt || r.createdAt)) + ' · ' + esc(M.kmText(r.distanceM)) + ' كم' +
          ((r.stops && r.stops.length) ? ' · ' + r.stops.length + ' محطة' : '') + '</small>' +
        '<button class="again" data-again="' + esc(r.id) + '">نفس المشوار تاني</button>' +
        '<a class="again" href="receipt.html?' + (r.remoteId ? 't=' + encodeURIComponent(r.remoteId) : 'id=' + encodeURIComponent(r.id)) + '">الإيصال</a></div>' +
        '<div class="amount">' + money(M.fareFinal(r.fare) + Number(r.tip || 0)) + '<span style="font-size:10px;font-weight:600;color:var(--muted)"> ' + esc(M.CURRENCY) + '</span></div>' +
        '</div>';
    }).join('') : '<div class="empty-card"><div class="ec-ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9a2 2 0 011.9 1.3L20 13v4H4z"/><circle cx="8" cy="13.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="13.5" r="1.1" fill="currentColor" stroke="none"/></svg></div><b>لسه مفيش مشاوير</b><p>أول مشوار تخلصه هيظهر هنا بالأجرة والوقت، ومعاه إيصال تقدر تشيره.</p><button class="btn soft" data-go="ride">اطلب أول مشوار</button></div>';

    var logs = (s.reports || []).slice(0, 12);
    var logBody = logs.length ? logs.map(function (x) {
      var isCancel = x.kind === 'cancel';
      return '<div class="item"><div class="ic">' + (isCancel ? '✕' : '!') + '</div>' +
        '<div class="info"><b>' + (isCancel ? 'إلغاء' : 'بلاغ') + ' — ' + esc(x.reason || '—') + '</b>' +
        '<small>' + esc(M.dayText(x.at)) + ' · ' + esc(M.clock(x.at)) + (x.code || x.rideId ? ' · كود ' + esc(x.code || String(x.rideId).slice(0, 6)) : '') + '</small>' +
        (x.note ? '<small>' + esc(String(x.note).slice(0, 120)) + '</small>' : '') + '</div></div>';
    }).join('') : '<div class="empty-card" style="padding:20px 16px"><div class="ec-ic" style="width:42px;height:42px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v18M6 4h11l-2.4 3.4L17 11H6"/></svg></div><b>مفيش إلغاءات أو بلاغات</b><p>لو حصلت مشكلة في مشوار، ابلّغ عنها من شاشة المشوار وهتظهر هنا.</p></div>';

    var node = el('' +
      '<div class="screen">' +
      bar('رحلاتي', 'سجل المشاوير', '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>') +
      '<div class="content"><div class="hist">' + body + '</div>' +
      '<p class="foot">السجل محفوظ على الجهاز نفسه، ومش بيتبعت لأي مكان.</p>' +
      '<div class="card" style="margin-top:14px"><h2>إلغاءات وبلاغات</h2>' +
        '<div class="hist">' + logBody + '</div>' +
        '<p class="tiny">سبب الإلغاء بيوصل للسائق ولوحة التشغيل. البلاغات بتتحفظ على الجهاز، وبتتبعت لصاحب التطبيق على الإيميل لما تختار تبعت.</p>' +
      '</div></div></div>');
    node.addEventListener('click', function (e) {
      var ag = e.target.closest('[data-again]');
      if (ag) { rideAgain(ag.getAttribute('data-again')); return; }
      var t = e.target.closest('[data-go]');
      if (t) M.go(t.getAttribute('data-go'));
    });
    return node;
  }

  /* ---------------- إعدادات الأجرة ---------------- */
  function viewFare() {
    var f = M.state().fares;
    var node = el('' +
      '<div class="screen">' +
      bar('إعدادات الأجرة', 'الأرقام اللي بيحسب بيها التطبيق', '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>') +
      '<div class="content">' +
        '<div class="card">' +
          '<h2>معادلة الأجرة</h2>' +
          '<p class="muted">الأجرة = الأساسي + (الكيلومترات × سعر الكيلو) + (الدقايق × سعر الدقيقة)، وبعدها بتتقارن بالحد الأدنى.</p>' +
          '<div class="setting"><label>الأجرة الأساسية<small>بتتحسب مع أول ما المشوار يبدأ</small></label><input id="fBase" type="number" min="0" step="0.5" value="' + esc(f.base) + '"></div>' +
          '<div class="setting"><label>سعر الكيلومتر<small>لكل كيلومتر على الطريق الفعلي</small></label><input id="fKm" type="number" min="0" step="0.25" value="' + esc(f.perKm) + '"></div>' +
          '<div class="setting"><label>سعر الدقيقة<small>لكل دقيقة زمن متوقع للطريق</small></label><input id="fMin" type="number" min="0" step="0.25" value="' + esc(f.perMin) + '"></div>' +
          '<div class="setting"><label>الحد الأدنى للمشوار<small>مهما كان المشوار قصير</small></label><input id="fFloor" type="number" min="0" step="1" value="' + esc(f.min) + '"></div>' +
          '<div class="setting"><label>معامل وقت الذروة<small>1 = بدون زيادة، 1.3 = زيادة 30%</small></label><input id="fSurge" type="number" min="1" step="0.05" value="' + esc(f.surge) + '"></div>' +
        '</div>' +
        '<div class="card" style="margin-top:12px">' +
          '<h2>معامل فئة العربية</h2>' +
          '<p class="muted">كل فئة بتضرب الأجرة الأساسية في المعامل بتاعها.</p>' +
          '<div class="setting"><label>عادي ×</label><input id="mNormal" type="number" min="1" step="0.05" value="' + esc(f.multNormal) + '"></div>' +
          '<div class="setting"><label>مكيف ×</label><input id="mAc" type="number" min="1" step="0.05" value="' + esc(f.multAc) + '"></div>' +
          '<div class="setting"><label>فان ×</label><input id="mVan" type="number" min="1" step="0.05" value="' + esc(f.multVan) + '"></div>' +
        '</div>' +
        '<div class="card"><h2>مثال محسوب</h2><div class="fare" id="fPreview"></div></div>' +
        '<div class="btn-row"><button class="btn ghost" id="fReset">الأرقام الافتراضية</button><button class="btn" id="fSave">حفظ</button></div>' +
        '<p class="foot">الأرقام اللي جاية افتراضية للمعاينة، عدّلها على أسعارك الحقيقية.<br>الأجرة بتتحسب على مسافة الطريق من خدمة المسارات المجانية (OSRM)، ولو الخدمة مش متاحة بيستخدم تقدير بالمسافة المباشرة.</p>' +
      '</div></div>');

    function preview() {
      var d = 6400, s = 900;
      var fares = {
        base: parseFloat(node.querySelector('#fBase').value) || 0,
        perKm: parseFloat(node.querySelector('#fKm').value) || 0,
        perMin: parseFloat(node.querySelector('#fMin').value) || 0,
        min: parseFloat(node.querySelector('#fFloor').value) || 0,
        surge: parseFloat(node.querySelector('#fSurge').value) || 1
      };
      var c = M.quote(d, s, { fares: fares, classKey: 'normal' });
      node.querySelector('#fPreview').innerHTML =
        '<div class="total"><span>مشوار 6.4 كم في 15 دقيقة</span><b>' + money(c.total) + ' ' + esc(M.CURRENCY) + '</b></div>' +
        '<div class="lines"><div><span>الأساسي</span><b>' + money(c.base) + '</b></div>' +
        '<div><span>المسافة (6.4 كم × ' + esc(fares.perKm) + ')</span><b>' + money(c.kmCost) + '</b></div>' +
        '<div><span>الوقت (15 دقيقة × ' + esc(fares.perMin) + ')</span><b>' + money(c.minCost) + '</b></div></div>';
    }
    preview();
    node.addEventListener('input', preview);
    node.querySelector('#fSave').addEventListener('click', function () {
      var s = M.state();
      s.fares = {
        base: parseFloat(node.querySelector('#fBase').value) || 0,
        perKm: parseFloat(node.querySelector('#fKm').value) || 0,
        perMin: parseFloat(node.querySelector('#fMin').value) || 0,
        min: parseFloat(node.querySelector('#fFloor').value) || 0,
        surge: parseFloat(node.querySelector('#fSurge').value) || 1,
        multNormal: parseFloat(node.querySelector('#mNormal').value) || 1,
        multAc: parseFloat(node.querySelector('#mAc').value) || 1,
        multVan: parseFloat(node.querySelector('#mVan').value) || 1
      };
      M.save();
      M.toast('تم حفظ أرقام الأجرة');
      M.go('home');
    });
    node.querySelector('#fReset').addEventListener('click', function () {
      var d = M.FARE_DEFAULTS;
      node.querySelector('#fBase').value = d.base;
      node.querySelector('#fKm').value = d.perKm;
      node.querySelector('#fMin').value = d.perMin;
      node.querySelector('#fFloor').value = d.min;
      node.querySelector('#fSurge').value = d.surge;
      node.querySelector('#mNormal').value = d.multNormal;
      node.querySelector('#mAc').value = d.multAc;
      node.querySelector('#mVan').value = d.multVan;
      preview();
    });
    node.addEventListener('click', function (e) {
      var t = e.target.closest('[data-go]');
      if (t) M.go(t.getAttribute('data-go'));
    });
    return node;
  }

  /* ---------------- عن التطبيق ---------------- */
  function viewAbout() {
    var node = el('' +
      '<div class="screen">' +
      bar('عن التطبيق', 'Mashwarak', '<button class="icon-btn" data-go="home" aria-label="رجوع"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>') +
      '<div class="content">' +
        '<div class="card">' +
          '<div class="about-id">' +
            '<div class="mark">MM</div>' +
            '<div><b>' + (M.i18n.en() ? 'Mashwarak' : 'مشوارك <span style="color:var(--accent);font-size:12px" dir="ltr">Mashwarak</span>') + '</b>' +
            '<small>' + OWNER_AR + '</small>' +
            '<div class="eng" dir="ltr">' + ENG + '</div></div>' +
          '</div>' +
          '<div class="kv">' +
            '<div><span>الإصدار</span><b>' + esc(M.VERSION) + '</b></div>' +
            '<div><span>النوع</span><b>أندرويد + ويب على سيرفر مجاني</b></div>' +
            '<div><span>الخرائط</span><b>OpenStreetMap</b></div>' +
            '<div><span>المسارات</span><b>OSRM</b></div>' +
            '<div><span>حقوق الملكية</span><b>محمد ماجد</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<h2>اللي شغّال فعلاً</h2>' +
          '<p class="muted">' +
            '• خريطة حقيقية بنقط الركوب والوصول (OpenStreetMap).<br>' +
            '• مسافة وزمن من OSRM، والأجرة بتتحسب عليهم بالكيلو والدقيقة.<br>' +
            '• الطلبات بتتزامن بين جهازين على السيرفر، وأول سائق يقبل هو اللي يكسب الطلب.<br>' +
            '• متابعة موقع السائق لحظة بلحظة، ولينك مشاركة يفتحه أي حد من غير حساب.<br>' +
            '• إيصال وفاتورة لكل مشوار، وسجل وأرباح للسائق على الجهاز.<br>' +
            '• كود بدء المشوار، وتحقق انتقالات الحالة على السيرفر، وزر طوارئ.' +
          '</p>' +
        '</div>' +
        '<div class="card">' +
          '<h2>اللي تجريبي ومش حقيقي</h2>' +
          '<p class="muted">' +
            '• مفيش سائقين حقيقيين مسجلين: السائق اللي بيظهر مكتوب عليه «تجريبي»، ومفيش تحقق هوية أو رخصة.<br>' +
            '• المحفظة وهمية — الدفع كاش بينك وبين السائق، ومفيش دفع أونلاين ولا تحويل فلوس.<br>' +
            '• مفيش تتبع لسائق على الأرض غير اللي بيتحسب من موقع جهازه.<br>' +
            '• حسابات برقم موبايل وتوثيق السائقين لسه مش موجودين.' +
          '</p>' +
        '</div>' +
        '<div class="card">' +
          '<h2>الجديد في كل نسخة</h2>' +
          (M.WHATS_NEW || []).map(function (w) {
            var en = false;
            try { en = !!(M.i18n && M.i18n.lang() === 'en'); } catch (e) {}
            return '<div class="kv"><div><span>نسخة ' + esc(w.v) + '</span><b style="text-align:right">' + esc(en ? w.en : w.ar) + '</b></div></div>';
          }).join('') +
        '</div>' +
        '<div class="card">' +
          '<h2>تثبيت التطبيق على الموبايل</h2>' +
          '<p class="muted">افتح الرابط من متصفح كروم على الأندرويد، من القائمة اختار «إضافة إلى الشاشة الرئيسية»، وهيفتح زي التطبيق.</p>' +
        '</div>' +
        '<div class="owner-strip"><div class="mm">MM</div><div><b>' + OWNER_AR + '</b><small dir="ltr">' + ENG + '</small></div></div>' +
        '<div class="card"><h2>الدعم والتواصل</h2>' +
          '<a class="sos-line" href="tel:' + esc(M.SUPPORT.phone) + '"><span class="ic">☎</span><span class="name">اتصال <span dir="ltr">' + esc(M.SUPPORT.display) + '</span></span></a>' +
          '<a class="sos-line" href="mailto:' + esc(M.SUPPORT.email) + '"><span class="ic">✉</span><span class="name">إيميل <span dir="ltr">' + esc(M.SUPPORT.email) + '</span></span></a>' +
        '</div>' +
        '<p class="foot">© 2026 محمد ماجد — جميع الحقوق محفوظة.<br>خرائط وبيانات: © مساهمو OpenStreetMap</p>' +
      '</div></div>');
    node.addEventListener('click', function (e) {
      var t = e.target.closest('[data-go]');
      if (t) M.go(t.getAttribute('data-go'));
    });
    return node;
  }

  M.views.splash = viewSplash;
  M.views.home = viewHome;
  M.views.history = viewHistory;
  M.views.fare = viewFare;
  M.views.about = viewAbout;
})();
