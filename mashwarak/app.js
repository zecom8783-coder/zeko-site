/* ==========================================================
   مشوارك / Mashwarak — تطبيق مشاوير مصري (نسخة تجريبية)
   تصميم وتطوير: محمد ماجد — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
(function () {
  'use strict';

  var VERSION = '2.11.0';
  var DEMO_LOCK = !!(window.MSW_CONFIG && window.MSW_CONFIG.DEMO_LOCK);

  /* ---------- ثوابت الأجرة (عدّلها من هنا أو من شاشة «إعدادات الأجرة») ---------- */
  var FARE_DEFAULTS = {
    base: 15,      // الأجرة الأساسية للمشوار (جنيه)
    perKm: 7,      // جنيه لكل كيلومتر
    perMin: 1.25,  // جنيه لكل دقيقة
    min: 25,       // أقل أجرة للمشوار (جنيه)
    surge: 1,      // معامل وقت الذروة (1 = بدون زيادة)
    multNormal: 1,     // معامل فئة «عادي»
    multAc: 1.3,       // معامل فئة «مكيف»
    multVan: 1.75      // معامل فئة «فان»
  };

  /* فئات العربيات — كل فئة بمعامل سعر مختلف */
  var CLASSES = [
    { key: 'normal', label: 'عادي', note: 'أرخص فئة', multKey: 'multNormal', seats: 4, bags: 2 },
    { key: 'ac', label: 'مكيف', note: 'عربية مكيفة', multKey: 'multAc', seats: 4, bags: 2 },
    { key: 'van', label: 'فان', note: 'لعائلة أو شنط كتير', multKey: 'multVan', seats: 6, bags: 5 }
  ];

  /* كوبونات خصم جاهزة (تقدر تضيف غيرها من ملف البيانات) */
  var COUPONS = [
    { code: 'MASHWARAK10', kind: 'percent', value: 10, note: 'خصم 10%' },
    { code: 'MASHAWIR25', kind: 'amount', value: 25, note: 'خصم 25 جنيه' },
    { code: 'WELCOME15', kind: 'percent', value: 15, note: 'خصم 15% لأول مشوار' }
  ];
  var CURRENCY = 'جنيه';
  var CFG = window.MSW_CONFIG || {};
  var SUPPORT = {
    phone: CFG.SUPPORT_PHONE || '+201110123046',
    display: CFG.SUPPORT_DISPLAY || '+20 111 012 3046',
    local: CFG.SUPPORT_DISPLAY_LOCAL || '011 1012 3046',
    name: CFG.SUPPORT_NAME || 'محمد ماجد',
    email: CFG.SUPPORT_EMAIL || 'zekom4167@gmail.com'
  };
  var CAIRO = { lat: 30.0444, lng: 31.2357 };
  var KEY = 'mashwarak.v1';
  var OSRM = 'https://router.project-osrm.org/route/v1/driving/';
  var NOMINATIM = 'https://nominatim.openstreetmap.org/search';

  /* أماكن جاهزة في القاهرة والجيزة (إحداثيات من OpenStreetMap) */
  var PLACES = [
    { label: 'ميدان التحرير', area: 'وسط البلد، القاهرة', lat: 30.0443934, lng: 31.2357457 },
    { label: 'محطة رمسيس', area: 'الأزبكية، القاهرة', lat: 30.0629785, lng: 31.2460533 },
    { label: 'مطار القاهرة الدولي', area: 'مطار، القاهرة', lat: 30.1140504, lng: 31.4245461 },
    { label: 'كورنيش النيل — المعادي', area: 'المعادي، القاهرة', lat: 29.9717563, lng: 31.2357677 },
    { label: 'مدينة نصر', area: 'مدينة نصر، القاهرة', lat: 30.0521177, lng: 31.3422045 },
    { label: 'سيتي ستارز مول', area: 'مدينة نصر، القاهرة', lat: 30.0732681, lng: 31.3458693 },
    { label: 'المهندسين', area: 'الجيزة', lat: 30.05, lng: 31.2 },
    { label: 'الهرم', area: 'الجيزة', lat: 29.9791647, lng: 31.1342133 }
  ];

  /* ---------- أدوات صغيرة ---------- */
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }

  /* مصاريف إضافية من السائق (كوبري/انتظار) — بتتضاف على الأجرة الأساسية */
  var EXTRA_LABEL = { toll: 'كوبري', wait: 'انتظار', other: 'مصاريف تانية' };
  var EXTRA_CAP = 100;
  function fareExtras(fare) {
    return ((fare && fare.extras) || []).filter(function (x) { return x && Number(x.amount) > 0; });
  }
  function extrasTotal(fare) {
    return Math.round(fareExtras(fare).reduce(function (a, x) { return a + Number(x.amount || 0); }, 0));
  }
  function fareFinal(fare) {
    return Math.round((Number(fare && fare.total) || 0) + extrasTotal(fare));
  }
  function num(n, d) {
    var v = Number(n) || 0;
    return (Math.round(v * 10) / 10).toFixed(d == null ? 1 : d).replace(/\.0$/, '');
  }
  function kmText(m) { return num((Number(m) || 0) / 1000, 1); }
  /* الكيلومترات بالفيمة اللي اتضربت فعلًا في الحساب — عشان العملية تطلع صح مع الراكب */
  function twoDec(v) { return (Math.round((Number(v) || 0) * 100) / 100).toFixed(2).replace(/\.?0+$/, ''); }
  function kmExact(m) { return twoDec((Number(m) || 0) / 1000); }
  function minExact(s) { return twoDec((Number(s) || 0) / 60); }
  function minText(s) { return String(Math.max(1, Math.round((Number(s) || 0) / 60))); }
  function loc() {
    /* أرقام لاتينية مع أسماء الشهور العربية — أوضح على الشاشات الصغيرة */
    try { return (window.MSW && MSW.i18n && MSW.i18n.lang() === 'en') ? 'en-GB' : 'ar-EG-u-nu-latn'; } catch (e) { return 'ar-EG-u-nu-latn'; }
  }
  function clock(ts) {
    try { return new Date(ts).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function dayText(ts) {
    try {
      return new Date(ts).toLocaleDateString(loc(), { day: 'numeric', month: 'long' });
    } catch (e) { return ''; }
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function haversine(a, b) {
    var R = 6371000, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  /* سرعة متوسطة تقديرية جوه القاهرة (متر/ثانية) لحساب الوقت المتبقي من موقع حقيقي */
  var CITY_SPEED = 7.6;
  function etaSec(meters) {
    var m = Number(meters) || 0;
    return Math.max(0, m / CITY_SPEED);
  }
  /* إسقاط نقطة على خط سير: بيرجع نسبة التقدم والمسافة الباقية */
  function projectT(a, b, p) {
    var kx = Math.cos(a.lat * Math.PI / 180);
    var ax = a.lng * kx, ay = a.lat, bx = b.lng * kx, by = b.lat, px = p.lng * kx, py = p.lat;
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    if (!len2) return 0;
    var t = ((px - ax) * dx + (py - ay) * dy) / len2;
    return Math.max(0, Math.min(1, t));
  }
  function routeProgress(geo, pos) {
    if (!geo || geo.length < 2 || !pos) return null;
    var total = 0, i;
    for (i = 0; i < geo.length - 1; i++) {
      total += haversine({ lat: geo[i][1], lng: geo[i][0] }, { lat: geo[i + 1][1], lng: geo[i + 1][0] });
    }
    if (!total) return null;
    var best = { d: Infinity, at: 0 }, acc = 0;
    for (i = 0; i < geo.length - 1; i++) {
      var a = { lat: geo[i][1], lng: geo[i][0] }, b = { lat: geo[i + 1][1], lng: geo[i + 1][0] };
      var segLen = haversine(a, b);
      var t = projectT(a, b, pos);
      var proj = { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
      var d = haversine(proj, pos);
      if (d < best.d) best = { d: d, at: acc + segLen * t };
      acc += segLen;
    }
    return { frac: Math.min(1, best.at / total), remainM: Math.max(0, total - best.at), offM: best.d };
  }
  /* حركة ناعمة للعلامة على الخريطة بدل ما تنط */
  function glide(marker, lat, lng, ms) {
    if (!marker || !marker.getLatLng) return;
    var from = marker.getLatLng();
    if (Math.abs(from.lat - lat) < 1e-6 && Math.abs(from.lng - lng) < 1e-6) return;
    var t0 = Date.now(), dur = ms || 950;
    function step() {
      var k = Math.min(1, (Date.now() - t0) / dur);
      var e = k < .5 ? 2 * k * k : -1 + (4 - 2 * k) * k;
      try { marker.setLatLng([from.lat + (lat - from.lat) * e, from.lng + (lng - from.lng) * e]); } catch (err) { return; }
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* شريط فوق الشاشة لما النت يقطع */
  function netBar(show, msg) {
    var bar = document.getElementById('netbar');
    if (!show) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = el('<div id="netbar" class="netbar" role="status" aria-live="polite"><span class="dot"></span><span class="ntxt"></span></div>');
      document.body.appendChild(bar);
    }
    var t = bar.querySelector('.ntxt');
    if (t) t.textContent = msg || 'الاتصال بالإنترنت اتقطع — بنحاول نرجع';
  }
  function watchNet() {
    function upd() {
      var on = navigator.onLine !== false;
      netBar(!on);
      if (on) {
        render(true);
        toast('رجع الاتصال — بنحدّث المشوار');
      }
    }
    window.addEventListener('online', upd);
    window.addEventListener('offline', upd);
    if (navigator.onLine === false) netBar(true);
    watchServer();
  }

  /* السيرفر ساعات بيقع والنت شغّال — البار ده بيقولها بصراحة */
  var srvTimer = null, srvDown = false;
  function srvBar(show) {
    if (show !== srvDown) { srvDown = show; try { render(true); } catch (e) {} }
    var bar = document.getElementById('srvbar');
    if (!show) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = el('<div id="srvbar" class="netbar srv" role="status" aria-live="polite"><span class="dot"></span><span class="ntxt">السيرفر مش بيرد — الطلبات هتستنى لحد ما يرجع</span></div>');
      document.body.appendChild(bar);
      try { if (window.MSW && window.MSW.i18n && window.MSW.i18n.apply) window.MSW.i18n.apply(bar); } catch (e) {}
    }
  }
  function watchServer() {
    if (srvTimer) clearInterval(srvTimer);
    var tick = function () {
      /* sync.js بيحمّل بعد app.js — بنستنى لحد ما الريموت يبقى جاهز */
      if (!(window.MSW && window.MSW.remote && window.MSW.remote.probe && window.MSW.remote.enabled())) { srvBar(false); return; }
      if (navigator.onLine === false) { srvBar(false); return; }
      window.MSW.remote.probe().then(function (ok) {
        var h = window.MSW.remote.healthState ? window.MSW.remote.healthState() : { fails: ok ? 0 : 3 };
        srvBar(!ok && h.fails >= 2);
      });
    };
    srvTimer = setInterval(tick, 20000);
    setTimeout(tick, 6000);
  }

  function connBadge() {
    var on = !!(window.MSW && M_remoteEnabled());
    var sess = 'ok';
    try { sess = (window.MSW.remote.session ? window.MSW.remote.session() : 'ok'); } catch (e) {}
    if (on && srvDown) return '<span class="pill warn"><span class="dot"></span>السيرفر مش بيرد — بنحاول</span>';
    if (on && sess === 'failed') return '<span class="pill warn"><span class="dot"></span>مش قادر أسجّل الدخول للسيرفر — الطلبات هتتحفظ على الجهاز</span>';
    if (on && sess === 'pending') return '<span class="pill"><span class="dot pulse"></span>بنتأكد من الاتصال بالسيرفر…</span>';
    return on
      ? '<span class="pill ok"><span class="dot pulse"></span>الخدمة شغالة · متزامن لحظيًا</span>'
      : '<span class="pill warn"><span class="dot"></span>وضع محلي — مش متصل بالخدمة</span>';
  }
  function M_remoteEnabled() {
    try { return !!(window.MSW && window.MSW.remote && window.MSW.remote.enabled()); } catch (e) { return false; }
  }

  function toast(msg) {
    try { if (M.i18n && M.i18n.lang() === 'en') msg = M.i18n.tr(msg); } catch (e) {}
    var prev = document.querySelector('.flash');
    if (prev) prev.remove();
    var sheet = document.querySelector('#sheet');
    if (sheet) {
      var f = el('<div class="flash" role="status" aria-live="polite">' + esc(msg) + '</div>');
      sheet.insertBefore(f, sheet.firstChild);
      setTimeout(function () { f.remove(); }, 3200);
      return;
    }
    var old = document.querySelector('.toast');
    if (old) old.remove();
    var t = el('<div class="toast" role="status" aria-live="polite"><div>' + esc(msg) + '</div></div>');
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------- الحالة ---------- */
  var bus = null;
  try { bus = new BroadcastChannel('mashwarak'); } catch (e) { bus = null; }

  /* عربية ولوحة افتراضية مختلفة لكل جهاز — عشان صفوف السائقين التجريبية ما تبانش نسخ مكررة */
  var DEMO_CARS = ['تويوتا كورولا — أبيض', 'سكودا أوكتافيا — رمادي', 'هيونداي إلنترا — فضي', 'نيسان صني — أبيض', 'شيفروليه أوبترا — أسود', 'فيات تيبو — أزرق'];
  var DEMO_LETTERS = ['أ', 'ب', 'ج', 'د', 'ر', 'س', 'ص', 'ط', 'ع', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و'];

  function deviceHash() {
    var k = '';
    try { k = localStorage.getItem('mashwarak.device') || ''; } catch (e) {}
    if (!k) {
      k = 'dev-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      try { localStorage.setItem('mashwarak.device', k); } catch (e) {}
    }
    var h = 0;
    for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 100003;
    return h;
  }

  function demoPlate() {
    var h = deviceHash(), L = DEMO_LETTERS;
    return L[h % L.length] + ' ' + L[Math.floor(h / 7) % L.length] + ' ' + L[Math.floor(h / 53) % L.length] + ' ' + (1000 + (h % 9000));
  }

  function defaultState() {
    return {
      v: VERSION,
      fares: Object.assign({}, FARE_DEFAULTS),
      wallet: { balance: 200, txs: [] },
      rider: { name: 'راكب مشوارك', payMethod: 'cash' },
      driver: {
        online: false,
        name: 'سائق مشوارك',
        car: DEMO_CARS[deviceHash() % DEMO_CARS.length],
        plate: demoPlate(),
        phone: '0100 000 0000',
        pos: { lat: CAIRO.lat + 0.012, lng: CAIRO.lng + 0.009 },
        today: { date: todayISO(), total: 0, trips: 0 },
        stats: { offers: 0, accepted: 0, rejected: 0, canceled: 0, seen: {} }
      },
      draft: null,
      ride: null,
      openRides: [],
      history: []
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      var d = defaultState();
      s.fares = Object.assign({}, d.fares, s.fares || {});
      s.rider = Object.assign({}, d.rider, s.rider || {});
      s.wallet = Object.assign({ balance: 0, txs: [] }, s.wallet || {});
      if (!Array.isArray(s.wallet.txs)) s.wallet.txs = [];
      s.driver = Object.assign({}, d.driver, s.driver || {});
      s.history = Array.isArray(s.history) ? s.history : [];
      if (!s.driver.today || s.driver.today.date !== todayISO()) s.driver.today = { date: todayISO(), total: 0, trips: 0 };
      return s;
    } catch (e) { return defaultState(); }
  }
  var state = load();
  if (!state.emergency) state.emergency = { name: '', phone: '' };
  if (!state.driver.breakUntil) state.driver.breakUntil = 0;
  if (!state.driver.classes) state.driver.classes = { normal: true, ac: true, van: true };
  if (!Array.isArray(state.reports)) state.reports = [];
  if (!state.ui) state.ui = { text: 'md', hc: false };

  function save(silent) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    if (!silent && bus) { try { bus.postMessage({ t: 'state', at: Date.now() }); } catch (e) {} }
  }
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    state = load();
    render(true);
  });
  if (bus) {
    bus.onmessage = function (e) {
      if (!e.data || e.data.t !== 'state') return;
      state = load();
      render(true);
    };
  }

  /* ---------- الخرائط ---------- */
  var map = null;
  var mapView = null;

  function makeMap(node, center, zoom) {
    if (!window.L) return null;
    var m = L.map(node, { zoomControl: false, attributionControl: true }).setView([center.lat, center.lng], zoom || 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; مساهمو OpenStreetMap'
    }).addTo(m);
    m.on('moveend', function () {
      var c = m.getCenter();
      mapView = { lat: c.lat, lng: c.lng, zoom: m.getZoom() };
    });
    return m;
  }
  function pinIcon(kind) {
    var color = kind === 'dest' ? '#ffd166' : '#22d3a6';
    return L.divIcon({
      className: 'map-pin',
      html: '<svg width="26" height="34" viewBox="0 0 26 34"><path d="M13 1C6.9 1 2 5.9 2 12c0 8.1 11 21 11 21s11-12.9 11-21c0-6.1-4.9-11-11-11z" fill="' + color + '" stroke="#08121f" stroke-width="1.6"/><circle cx="13" cy="12" r="4" fill="#08121f"/></svg>',
      iconSize: [26, 34], iconAnchor: [13, 33]
    });
  }
  function carIcon() {
    return L.divIcon({
      className: '',
      html: '<div class="car-marker"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.2A2 2 0 017.5 7.5h9A2 2 0 0118.4 8.8L20 13v4H4z"/><circle cx="8" cy="13.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="13.5" r="1.1" fill="currentColor" stroke="none"/></svg></div>',
      iconSize: [34, 34], iconAnchor: [17, 17]
    });
  }
  function meIcon() {
    return L.divIcon({
      className: '',
      html: '<div style="width:16px;height:16px;border-radius:50%;background:#7ee0ff;border:3px solid #0a1020;box-shadow:0 0 0 4px rgba(126,224,255,.25)"></div>',
      iconSize: [16, 16], iconAnchor: [8, 8]
    });
  }

  /* ---------- المسافات والطرق ---------- */
  function simplify(coords, maxPts) {
    if (!coords || coords.length <= maxPts) return coords || [];
    var step = Math.ceil(coords.length / maxPts), out = [];
    for (var i = 0; i < coords.length; i += step) out.push([Math.round(coords[i][0] * 1e5) / 1e5, Math.round(coords[i][1] * 1e5) / 1e5]);
    if (out[out.length - 1].join() !== coords[coords.length - 1].join()) out.push(coords[coords.length - 1]);
    return out;
  }
  function fetchRoute(a, b) {
    var url = OSRM + a.lng + ',' + a.lat + ';' + b.lng + ',' + b.lat + '?overview=full&geometries=geojson&alternatives=false&steps=false';
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      var route = j && j.routes && j.routes[0];
      if (!route) throw new Error('no route');
      return {
        distanceM: route.distance,
        durationS: route.duration,
        geo: simplify(route.geometry.coordinates, 220),
        source: 'osrm'
      };
    }).catch(function () {
      var d = haversine(a, b) * 1.28;
      return { distanceM: d, durationS: d / 7.8, geo: [[a.lng, a.lat], [b.lng, b.lat]], source: 'estimate' };
    });
  }
  /* ---------- خطوات الطريق (ملاحة) ---------- */
  function maneuverAr(type, modifier) {
    var m = String(modifier || '');
    if (type === 'depart') return 'اتجه';
    if (type === 'arrive') return 'وصلت';
    if (type === 'roundabout' || type === 'rotary') return 'خد الدوران';
    if (type === 'merge') return 'ادخل الطريق';
    if (type === 'on ramp') return 'اطلع المنحدر';
    if (type === 'off ramp') return 'انزل المنحدر';
    if (type === 'fork') return m.indexOf('left') >= 0 ? 'خد الفرع الشمال' : 'خد الفرع اليمين';
    if (type === 'end of road') return m.indexOf('left') >= 0 ? 'لفة شمال في آخر الطريق' : 'لفة يمين في آخر الطريق';
    if (m.indexOf('sharp right') >= 0) return 'لفة يمين حادة';
    if (m.indexOf('sharp left') >= 0) return 'لفة شمال حادة';
    if (m.indexOf('slight right') >= 0) return 'ميل بسيط يمين';
    if (m.indexOf('slight left') >= 0) return 'ميل بسيط شمال';
    if (m.indexOf('uturn') >= 0) return 'لفة رجوع';
    if (m.indexOf('right') >= 0) return 'لفة يمين';
    if (m.indexOf('left') >= 0) return 'لفة شمال';
    return 'كمّل';
  }
  function fetchSteps(a, b) {
    var url = OSRM + a.lng + ',' + a.lat + ';' + b.lng + ',' + b.lat + '?overview=full&geometries=geojson&alternatives=false&steps=true';
    return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var route = j && j.routes && j.routes[0];
      if (!route) throw new Error('no route');
      var steps = [];
      (route.legs || []).forEach(function (leg) {
        (leg.steps || []).forEach(function (st) {
          var man = st.maneuver || {};
          var loc = man.location || [];
          var nm = String(st.name || '').trim();
          steps.push({
            type: man.type, modifier: man.modifier, name: nm,
            distance: st.distance,
            lat: loc.length > 1 ? loc[1] : null,
            lng: loc.length > 0 ? loc[0] : null,
            text: maneuverAr(man.type, man.modifier) + (nm ? ' على ' + nm : '')
          });
        });
      });
      return { distanceM: route.distance, durationS: route.duration, geo: simplify(route.geometry.coordinates, 220), steps: steps, source: 'osrm' };
    }).catch(function () { return null; });
  }
  function geocode(q) {
    var url = NOMINATIM + '?format=jsonv2&limit=6&countrycodes=eg&accept-language=ar&q=' + encodeURIComponent(q);
    return fetch(url, { headers: { 'Accept-Language': 'ar' } }).then(function (r) { return r.json(); }).then(function (list) {
      return (list || []).map(function (p) {
        return {
          label: (p.name || p.display_name || '').split(',')[0],
          area: (p.display_name || '').split(',').slice(1, 3).join(',').trim(),
          lat: parseFloat(p.lat),
          lng: parseFloat(p.lon)
        };
      });
    }).catch(function () { return null; });
  }

  /* ---------- الأجرة ---------- */
  function calcFare(distanceM, durationS, fares) {
    var f = fares || state.fares;
    var km = (Number(distanceM) || 0) / 1000;
    var mins = (Number(durationS) || 0) / 60;
    var base = Number(f.base) || 0;
    var kmCost = km * (Number(f.perKm) || 0);
    var minCost = mins * (Number(f.perMin) || 0);
    var total = Math.max(base + kmCost + minCost, Number(f.min) || 0);
    return {
      base: base, km: km, mins: mins,
      kmCost: Math.round(kmCost * 100) / 100,
      minCost: Math.round(minCost * 100) / 100,
      total: Math.round(total)
    };
  }

  /* ---------- تسعير المشوار (مسافة + زمن + فئة + ذروة + كوبون) ---------- */
  function classOf(key) {
    for (var i = 0; i < CLASSES.length; i++) if (CLASSES[i].key === key) return CLASSES[i];
    return CLASSES[0];
  }
  function quote(distanceM, durationS, opts) {
    opts = opts || {};
    var f = Object.assign({}, state.fares, opts.fares || {});
    var cls = classOf(opts.classKey || 'normal');
    var classMult = Number(f[cls.multKey]) || 1;
    var surge = Number(opts.surge != null ? opts.surge : f.surge) || 1;
    var km = (Number(distanceM) || 0) / 1000;
    var mins = (Number(durationS) || 0) / 60;
    /* بنقرّب كل بند لرقم صحيح الأول، عشان اللي بيتعرض على الشاشة يجمع صح */
    var base = Math.round(Number(f.base) || 0);
    var kmCost = Math.round(km * (Number(f.perKm) || 0));
    var minCost = Math.round(mins * (Number(f.perMin) || 0));
    var subtotal = Math.round((base + kmCost + minCost) * classMult * surge);
    var floor = Math.round((Number(f.min) || 0) * classMult * surge);
    subtotal = Math.max(subtotal, floor);
    var coupon = opts.coupon || null;
    var discount = 0;
    if (coupon) {
      discount = coupon.kind === 'percent' ? subtotal * (Number(coupon.value) || 0) / 100 : (Number(coupon.value) || 0);
      discount = Math.min(discount, subtotal * 0.9);
    }
    discount = Math.round(discount);
    var total = Math.max(0, subtotal - discount);
    return {
      base: base, km: km, mins: mins,
      kmCost: kmCost,
      minCost: minCost,
      classKey: cls.key, classLabel: cls.label, classMult: classMult,
      surge: surge,
      subtotal: Math.round(subtotal * 100) / 100,
      coupon: coupon ? coupon.code : null,
      discount: discount,
      total: total
    };
  }
  function findCoupon(code) {
    var c = String(code || '').trim().toUpperCase();
    for (var i = 0; i < COUPONS.length; i++) if (COUPONS[i].code === c) return COUPONS[i];
    return null;
  }
  function invoiceNo(ts) {
    var d = new Date(ts || Date.now());
    var n = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'M-' + n + '-' + String(Math.floor(Math.random() * 900) + 100);
  }

  /* ---------- التوجيه بين الشاشات ---------- */
  var views = {};
  function currentRoute() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    return h.split('?')[0] || '';
  }
  function go(h) {
    if (currentRoute() === h) { render(); return; }
    location.hash = '#/' + h;
  }
  var app = null;
  function render(keepMapView) {
    app = app || document.getElementById('app');
    if (window.__msCleanup) { try { window.__msCleanup(); } catch (e) {} window.__msCleanup = null; }
    if (window.__msTicker) { clearInterval(window.__msTicker); window.__msTicker = null; }
    if (map) { try { map.stop(); } catch (e) {} try { map.remove(); } catch (e) {} map = null; }
    if (!keepMapView) mapView = null;
    var r = currentRoute();
    var view = views[r] || (r.indexOf('t/') === 0 ? views.track : null) || views.home;
    app.innerHTML = '';
    var node = view();
    app.appendChild(node);
    var again = app.querySelector('#map');
    if (again && views.__afterMap) { var f = views.__afterMap; views.__afterMap = null; f(); }
  }
  function mountMap(node, center, zoom) {
    if (!node || !node.isConnected) return null;
    map = makeMap(node, mapView || center || CAIRO, (mapView && mapView.zoom) || zoom || 13);
    return map;
  }
  window.addEventListener('hashchange', function () { render(); });

  /* ---------- التصدير المشترك ---------- */
  /* ترجمة نص متغيّر قبل ما يتحط على الشاشة */
  function trText(s) {
    try {
      var i = window.MSW && window.MSW.i18n;
      if (!i || !i.tr) return s;
      /* الترجمة للنصوص المتغيّرة بالإنجليزي بس — العربي بيفضل زي ما هو */
      if (typeof i.lang === 'function' && i.lang() !== 'en') return s;
      return i.tr(s) || s;
    } catch (e) { return s; }
  }

  window.MSW = {
    trText: trText,
    VERSION: VERSION, SUPPORT: SUPPORT, srvBar: srvBar, FARE_DEFAULTS: FARE_DEFAULTS, CURRENCY: CURRENCY, CAIRO: CAIRO, PLACES: PLACES,
    CLASSES: CLASSES, COUPONS: COUPONS, quote: quote, findCoupon: findCoupon, invoiceNo: invoiceNo,
    fareExtras: fareExtras, extrasTotal: extrasTotal, fareFinal: fareFinal, EXTRA_LABEL: EXTRA_LABEL, EXTRA_CAP: EXTRA_CAP,
    classOf: classOf,
    views: views, el: el, esc: esc, money: money, num: num, kmText: kmText, minText: minText, kmExact: kmExact, minExact: minExact,
    clock: clock, dayText: dayText, todayISO: todayISO, toast: toast, connBadge: connBadge,
    canInstall: canInstall, installApp: installApp, isStandalone: isStandalone, applyUI: applyUI,
    DEMO_LOCK: DEMO_LOCK, rideNotice: rideNotice, WHATS_NEW: WHATS_NEW, cleanup: cleanup, rememberRecurring: rememberRecurring,
    bumpRideCount: bumpRideCount, usage: function () { return state.usage || { opens: 0, days: {} }; },
    state: function () { return state; },
    setState: function (s) { state = s; },
    reload: function () { state = load(); },
    save: save, render: render, go: go, currentRoute: currentRoute,
    mountMap: mountMap, pinIcon: pinIcon, carIcon: carIcon, meIcon: meIcon,
    fetchRoute: fetchRoute, fetchSteps: fetchSteps, maneuverAr: maneuverAr, geocode: geocode, calcFare: calcFare, haversine: haversine,
    etaSec: etaSec, routeProgress: routeProgress, glide: glide, netBar: netBar,
    map: function () { return map; }
  };

  /* ---------- تشغيل ---------- */
  /* ---------- Service Worker: أوفلاين + تحديث ---------- */
  var swReg = null;
  function showUpdateBar() {
    if (document.getElementById('updBar')) return;
    var bar = document.createElement('div');
    bar.id = 'updBar';
    bar.className = 'updbar';
    bar.innerHTML = '<span>فيه تحديث جديد لمشوارك</span><button id="updGo">حدّث</button>';
    document.body.appendChild(bar);
    bar.querySelector('#updGo').addEventListener('click', function () {
      try { if (swReg && swReg.waiting) swReg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
      setTimeout(function () { location.reload(); }, 150);
    });
  }
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    var secure = location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    if (!secure) return;
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      swReg = reg;
      if (reg.waiting && hadController) showUpdateBar();
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateBar();
        });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) reg.update().catch(function () {});
      });
    }).catch(function () {});
  }

  /* ---------- تثبيت التطبيق على الشاشة ---------- */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    installEvt = e;
    if (currentRoute() === 'home') render(true);
  });
  function canInstall() { return !!installEvt; }
  function installApp() {
    if (!installEvt) return Promise.resolve(false);
    var ev = installEvt;
    installEvt = null;
    try { ev.prompt(); } catch (e) { return Promise.resolve(false); }
    return ev.userChoice.then(function () { return true; }).catch(function () { return false; });
  }
  function isStandalone() {
    try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; } catch (e) { return false; }
  }

  /* ---------- تنبيه تغيّر حالة المشوار ---------- */
  function rideNotice(prev, next) {
    if (!prev || !next || prev === next) return;
    var msg = {
      accepted: 'السائق قبل مشوارك — جاي عليك',
      arrived: 'السائق وصل نقطة الركوب',
      started: 'المشوار بدأ',
      finished: 'وصلت بالسلامة — المشوار خلص',
      canceled: 'المشوار اتلغى'
    }[next];
    if (!msg) return;
    /* تنبيه ثابت فوق الشاشة — بيفضل ظاهر حتى لو الشاشة اتعملها رندر تاني */
    var prevNote = document.getElementById('rideNotice');
    if (prevNote) prevNote.remove();
    var note = document.createElement('div');
    note.id = 'rideNotice';
    note.className = 'ridenotice';
    try { if (M.i18n && M.i18n.lang() === 'en') msg = M.i18n.tr(msg); } catch (e) {}
    note.textContent = msg;
    document.body.appendChild(note);
    setTimeout(function () { if (note.parentNode) note.remove(); }, 4200);
    try { if (navigator.vibrate) navigator.vibrate(next === 'finished' ? [80, 60, 80] : 120); } catch (e) {}
    if (window.Notification && Notification.permission === 'granted') {
      try { new Notification('مشوارك', { body: msg, icon: 'icon-192.png' }); } catch (e) {}
    }
  }

  /* ---------- العرض والوصول: حجم النص وتباين أعلى ---------- */
  function applyUI() {
    var ui = state.ui || {};
    try {
      document.body.classList.toggle('txt-lg', ui.text === 'lg');
      document.body.classList.toggle('txt-xl', ui.text === 'xl');
      document.body.classList.toggle('hc', !!ui.hc);
    } catch (e) {}
  }

  /* ---------- عدادات الاستخدام + تنظيف دوري ---------- */
  var WHATS_NEW = [
    { v: '2.11.0', ar: 'محادثة بين الراكب والسائق جوه المشوار (رسايل سريعة أو كتابة)، عدّاد انتظار لما السائق يوصل، والسيرفر رجع شغّال بعد ما كان واقف', en: 'A rider-driver chat inside the trip (quick replies or typing), a waiting clock when the driver arrives, and the server is back up after it had stopped' },
    { v: '2.10.0', ar: 'توثيق السائق (بطاقة + فيش جنائي) بمراجعة وبوابة قبل الشغل، صدق الأجرة، توفّر السائقين، فاتورة كصورة بكود تحقق، ملخص الشهر، لوحة شركة، ومسح بيانات الجهاز — كلها نموذج على الجهاز', en: 'Driver verification (ID + criminal record) with review and a gate before going online, honest fares, driver availability, an invoice image with a verification code, a month summary, a company panel, and device data deletion — all a demo on the device' },
    { v: '2.9.134', ar: 'لما السائق يضيف كوبري أو انتظار، شاشة الراكب بتتحدث فورًا وبتقول له الرقم الجديد', en: "When the driver adds a toll or waiting charge, the rider's screen updates at once and says the new amount" },
    { v: '2.9.133', ar: 'الإيصال بالإنجليزي بقى يترجم اسم السائق والعربية التجريبية', en: 'The English receipt now translates the demo driver name and car' },
    { v: '2.9.132', ar: 'الدفع الافتراضي بقى كاش، والإيصال بيقول «محفظة (تجريبي)» لو المشوار اتحسب من المحفظة', en: 'Cash is the default payment, and a receipt says Wallet (demo) when the trip was paid from the demo wallet' },
    { v: '2.9.131', ar: 'الوضع الإنجليزي: وسوم التقييم وشاشة الفاتورة', en: 'English mode: the rating tags and the invoice screen' },
    { v: '2.9.129', ar: 'شاشة «عن التطبيق» بقت تقول الحقيقة: إيه اللي شغّال فعلاً وإيه اللي لسه تجريبي', en: 'The About screen now tells the truth about what works and what is still demo' },
    { v: '2.9.128', ar: 'الوضع الإنجليزي اتغطّى على كل الشاشات الجديدة', en: 'English mode covers every new screen' },
    { v: '2.9.113', ar: 'حالات الشاشة بقت واضحة: مفيش مشاوير، بحث بيحمّل، بحث فشل، مفيش سائق، إلغاء، إذن الموقع، وصول السائق، وحساب الأجرة ظاهر', en: 'Screen states are clear now: empty, loading, a failed search, no driver, cancellation, location permission, driver arrival, and the fare arithmetic in the open' },
    { v: '2.9.99', ar: 'محطة في الطريق: تضيفها أثناء المشوار، وبتظهر على الخريطة ولينك المشاركة والإيصال', en: 'A stop on the way: add it mid-trip and it shows on the map, the share link and the receipt' },
    { v: '2.9.70', ar: 'حسابات وجلسات، وكل كتابة على السيرفر بتتأكد قبل ما الشاشة تقول «تم»', en: 'Accounts and sessions, and every server write is confirmed before the screen says it worked' },
    { v: '2.9.59', ar: 'إصلاح انهيار التطبيق وقت الفتح على أندرويد 8 وأحدث', en: 'Fixed the launch crash on Android 8 and newer' },
    { v: '2.5.0', ar: 'سائقين مفضلين، مشاوير متكررة كل يوم، وإيصال إنجليزي تقدر تشيره', en: 'Favourite drivers, daily recurring rides, and an English receipt you can share' },
    { v: '2.4.0', ar: 'إيصال مشوار، تقييمات، وملخص أسبوعي', en: 'Trip receipt, ratings and a weekly summary' },
    { v: '2.3.0', ar: 'عدادات استخدام، تنظيم دوري للبيانات، ومشاركة أسهل', en: 'Usage counters, automatic data cleanup, easier sharing' },
    { v: '2.2.0', ar: 'التطبيق بقى عربي وإنجليزي، وصفحة دعوة لصاحبك', en: 'Arabic and English, plus an invite page' },
    { v: '2.1.0', ar: 'تكبير الخط، تباين أعلى، ونسخة احتياطية لبياناتك', en: 'Text size, high contrast and a backup file' }
  ];
  try { window.MSW.WHATS_NEW = WHATS_NEW; } catch (e) {}

  function usageBox() {
    if (!state.usage || typeof state.usage !== 'object') state.usage = { opens: 0, days: {} };
    if (!state.usage.days || typeof state.usage.days !== 'object') state.usage.days = {};
    return state.usage;
  }

  function bumpUsage() {
    try {
      var u = usageBox();
      u.opens = (Number(u.opens) || 0) + 1;
      var d = todayISO();
      if (!u.days[d]) u.days[d] = { rides: 0 };
      var keys = Object.keys(u.days).sort();
      while (keys.length > 30) { delete u.days[keys.shift()]; }
      save(true);
    } catch (e) {}
  }

  function bumpRideCount() {
    try {
      var u = usageBox();
      var d = todayISO();
      u.days[d] = u.days[d] || { rides: 0 };
      u.days[d].rides = (Number(u.days[d].rides) || 0) + 1;
      save(true);
    } catch (e) {}
  }

  function cleanup() {
    var out = { trips: 0, reports: 0, ride: 0 };
    try {
      var yearAgo = Date.now() - 365 * 86400000;
      var repAgo = Date.now() - 90 * 86400000;
      var h = state.history || [];
      var kept = h.filter(function (t) { return Number(t.finishedAt || t.createdAt || 0) >= yearAgo; });
      out.trips = h.length - kept.length;
      if (out.trips) state.history = kept;
      if (state.reports && state.reports.length) {
        var rk = state.reports.filter(function (r) { return Number(r.at || r.ts || 0) >= repAgo; });
        out.reports = state.reports.length - rk.length;
        if (out.reports) state.reports = rk;
      }
      var rd = state.ride;
      if (rd && rd.status === 'searching' && Number(rd.createdAt || 0) < Date.now() - 30 * 60000) {
        state.ride = null; out.ride = 1;
      }
      if (out.trips || out.reports || out.ride) save(true);
      console.log('[mashwarak] cleanup', JSON.stringify(out));
    } catch (e) {}
  }

  function rememberRecurring(ride) {
    try {
      if (!ride || !ride.repeat) return;
      var s = state;
      s.recurring = s.recurring || [];
      s.recurring.unshift({
        pickup: ride.pickup, dropoff: ride.dropoff, when: ride.when || 0, repeat: ride.repeat, at: Date.now()
      });
      s.recurring = s.recurring.slice(0, 5);
      save(true);
    } catch (e) {}
  }

  function boot() {
    cleanup();
    bumpUsage();
    app = document.getElementById('app');
    var first = false;
    try {
      if (!sessionStorage.getItem('mashwarak.splash')) { sessionStorage.setItem('mashwarak.splash', '1'); first = true; }
    } catch (e) {}
    if (!currentRoute() && first) { location.hash = '#/splash'; return; }
    render();
  }
  watchNet();
  window.addEventListener('mashwarak:session', function () { try { render(true); } catch (e) {} });
  registerSW();
  applyUI();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
