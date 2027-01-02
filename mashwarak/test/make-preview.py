#!/usr/bin/env python3
# يبني مجلد preview/ من نفس ملفات التطبيق الحقيقي، وبيحقن نسخة الحسابات.
# الملفات الحقيقية ما بتتلمسش خالص.
import os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'preview')

COPY = ['app.js', 'sync.js', 'home.js', 'ride.js', 'drive.js', 'extra.js',
        'track.js', 'ops.js', 'i18n.js', 'styles.css', 'icon.svg',
        'favicon-32.png', 'icon-192.png', 'icon-512.png', 'maskable-icon-512.png',
        'apple-touch-icon-180.png',
        'track.html', 'receipt.html', 'invite.html']

OLD_SETDRIVER = """  function setDriver(d) {
    if (!enabled) return Promise.resolve(null);
    return client.from('drivers').upsert({
      device_key: deviceKey(),
      name: (d.name && d.name !== 'سائق مشوارك') ? d.name : ('سائق مشوارك · ' + String(deviceKey()).slice(-4).toUpperCase()),
      car: d.car || '',
      plate: d.plate || '',
      online: !!d.online,
      lat: d.pos ? d.pos.lat : null,
      lng: d.pos ? d.pos.lng : null,
      updated_at: new Date().toISOString()
    }, { onConflict: 'device_key' }).select().single().then(function (res) {
      if (res.error || !res.data) return null;
      try {
        var st = M.state();
        st.driver.serverId = res.data.id;
        M.save(true);
      } catch (e) {}
      return res.data;
    });
  }"""

NEW_SETDRIVER = """  /* معاينة الحسابات: ملف السائق بيتكتب بدالة على السيرفر مربوطة بالحساب،
     والعميل ما بيقراش device_key خالص. */
  function setDriver(d) {
    if (!enabled) return Promise.resolve(null);
    return client.rpc('driver_upsert', {
      p_name: (d.name && d.name !== 'سائق مشوارك') ? d.name : ('سائق مشوارك · ' + String(deviceKey()).slice(-4).toUpperCase()),
      p_car: d.car || '',
      p_plate: d.plate || '',
      p_online: !!d.online,
      p_lat: d.pos ? d.pos.lat : null,
      p_lng: d.pos ? d.pos.lng : null
    }).then(function (res) {
      if (res.error || !res.data) { console.warn('driver_upsert', res.error && res.error.message); return null; }
      try {
        var st = M.state();
        st.driver.serverId = res.data.id;
        M.save(true);
      } catch (e) {}
      return res.data;
    });
  }"""

def sub(path, pairs):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    for old, new in pairs:
        if old not in s:
            sys.exit('PATCH FAILED in %s: %r' % (os.path.basename(path), old[:70]))
        s = s.replace(old, new, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s)

os.makedirs(OUT, exist_ok=True)
for name in COPY:
    shutil.copy2(os.path.join(ROOT, name), os.path.join(OUT, name))

# ---------- config.js للمعاينة ----------
with open(os.path.join(ROOT, 'config.js'), encoding='utf-8') as f:
    cfg = f.read()
cfg = cfg.replace('window.MSW_CONFIG = {', "window.MSW_CONFIG = {\n  /* معاينة الحسابات: نفس السيرفر، بس التطبيق بيدخل بجلسة حساب */\n  PREVIEW: true,", 1)
with open(os.path.join(OUT, 'config.js'), 'w', encoding='utf-8') as f:
    f.write(cfg)

# ---------- index.html ----------
with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as f:
    html = f.read()
html = html.replace('<title>مشوارك — مشاويرك في مصر</title>',
                    '<title>مشوارك — معاينة الحسابات (PREVIEW)</title>', 1)
html = html.replace('<link rel="manifest" href="manifest.webmanifest">', '', 1)
html = html.replace('</head>', '<meta name="robots" content="noindex,nofollow">\n</head>', 1)
html = html.replace('</head>', '''<style>
  .pv-badge{position:fixed;top:0;left:0;right:0;z-index:99999;display:flex;justify-content:center;
    pointer-events:none;font-family:Cairo,system-ui,sans-serif}
  .pv-badge span{margin-top:6px;background:#f59e0b;color:#1a1205;font-size:11px;font-weight:700;
    padding:3px 10px;border-radius:999px;letter-spacing:.4px;box-shadow:0 2px 8px rgba(0,0,0,.35)}
</style>
</head>''', 1)
html = html.replace('<div id="app" class="app"></div>',
                    '<div id="app" class="app"></div>\n<div class="pv-badge"><span>معاينة الحسابات · PREVIEW</span></div>', 1)
with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(html)

# ---------- app.js: بدون service worker في المعاينة ----------
sub(os.path.join(OUT, 'app.js'), [
    ("    if (!('serviceWorker' in navigator)) return;",
     "    if (true) return; /* معاينة: بدون service worker */"),
])

# ---------- sync.js: جلسة حساب بدل مفتاح الجهاز ----------
sub(os.path.join(OUT, 'sync.js'), [
    # 1) متغيرات الجلسة
    ("  var client = null;\n  var enabled = false;",
     "  var client = null;\n  var enabled = false;\n"
     "  /* معاينة الحسابات: جلسة مجهولة (anonymous) قبل أي كتابة، والسيرفر بيعرف صاحب الصف من auth.uid() */\n"
     "  var ready = Promise.resolve(false);\n"
     "  var uidCache = null;\n"
     "  function uid() { return uidCache; }\n"
     "  function gate(fn, fallback) {\n"
     "    return function () {\n"
     "      var args = arguments;\n"
     "      return ready.then(function (ok) {\n"
     "        if (!ok) return (typeof fallback === 'function') ? fallback() : fallback;\n"
     "        return fn.apply(null, args);\n"
     "      });\n"
     "    };\n"
     "  }"),

    # 2) العميل بدون هيدر مفتاح الجهاز + تسجيل دخول مجهول
    ("""      /* مفتاح الجهاز بيتبعت في كل طلب — السيرفر بيسمح للجهاز يشوف مشاويره هو بس */
      client = window.supabase.createClient(url, key, {
        realtime: { params: { eventsPerSecond: 5 } },
        global: { headers: { 'x-device-key': deviceKey() } }
      });
      enabled = true;""",
     """      /* معاينة الحسابات: مفيش مفتاح جهاز في الهيدر — الطلبات بتمشي بتوكن الجلسة */
      client = window.supabase.createClient(url, key, {
        realtime: { params: { eventsPerSecond: 5 } }
      });
      enabled = true;
      ready = client.auth.getSession().then(function (res) {
        var s = res && res.data && res.data.session;
        if (s && s.user) { uidCache = s.user.id; return true; }
        return client.auth.signInAnonymously().then(function (r) {
          if (!r || r.error) { console.warn('anon sign-in', r && r.error && r.error.message); return false; }
          uidCache = (r.data && r.data.user && r.data.user.id) || null;
          return !!uidCache;
        });
      }).catch(function (e) { console.warn('auth ready', e && e.message); return false; });"""),

    # 3) الصف بياخد صاحب الحساب
    ("      rider_key: deviceKey(),",
     "      rider_key: deviceKey(),\n      rider_uid: uid(),"),

    # 4) السائق: ملفه بيتكتب بدالة على السيرفر (device_key مش مقروء للحساب)
    (OLD_SETDRIVER, NEW_SETDRIVER),

    # 5) المتابعة اللحظية بعد الجلسة
    ("  function watchRide(remoteId, onRow) {\n    if (!enabled || !remoteId) return function () {};",
     "  function watchRide(remoteId, onRow) {\n    if (!enabled || !remoteId) return function () {};\n"
     "    var stop = function () {};\n"
     "    ready.then(function (ok) { if (ok) stop = watchRideNow(remoteId, onRow); });\n"
     "    return function () { stop(); };\n  }\n\n  function watchRideNow(remoteId, onRow) {"),
    ("  function watchOpenRides(onRows) {\n    if (!enabled) return function () {};",
     "  function watchOpenRides(onRows) {\n    if (!enabled) return function () {};\n"
     "    var stop = function () {};\n"
     "    ready.then(function (ok) { if (ok) stop = watchOpenRidesNow(onRows); });\n"
     "    return function () { stop(); };\n  }\n\n  function watchOpenRidesNow(onRows) {"),

    # 6) كل نداء للسيرفر بيستنى الجلسة
    ("    probe: probe,\n    healthState: healthState\n  };\n})();",
     """    probe: probe,
    healthState: healthState
  };

  /* ---------- معاينة الحسابات: مفيش نداء للسيرفر قبل ما الجلسة تجهز ---------- */
  var gated = {
    createRide: gate(createRide, null),
    setDriver: gate(setDriver, null),
    onlineCount: gate(onlineCount, 0),
    myRides: gate(myRides, []),
    driverRides: gate(driverRides, []),
    rateDriver: gate(rateDriver, false),
    rateRider: gate(rateRider, false),
    patchRide: gate(patchRide, null),
    acceptRide: gate(acceptRide, null),
    arriveRide: gate(arriveRide, { ok: false, reason: 'auth' }),
    startRide: gate(startRide, { ok: false, reason: 'auth' }),
    finishRide: gate(finishRide, { ok: false, reason: 'auth' }),
    driverCancelRide: gate(driverCancelRide, { ok: false, reason: 'auth' }),
    setRideExtras: gate(setRideExtras, { ok: false, reason: 'auth' }),
    pingLocation: gate(pingLocation, { ok: false, reason: 'auth' }),
    cancelRide: gate(cancelRide, null),
    getRide: gate(getRide, null),
    createShare: gate(createShare, ''),
    revokeShare: gate(revokeShare, false),
    driverStats: gate(driverStats, { trips: 0, avg: 0, rated: 0 }),
    riderStats: gate(riderStats, null),
    riderStatsForRide: gate(riderStatsForRide, null),
    opsSnapshot: gate(opsSnapshot, null),
    probe: gate(probe, false)
  };
  Object.keys(gated).forEach(function (k) { M.remote[k] = gated[k]; });
  M.remote.ready = function () { return ready; };
  M.remote.uid = uid;
})();"""),
])

print('preview built at', OUT)
