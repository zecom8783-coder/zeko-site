/* ==========================================================
   مشوارك — طبقة المزامنة بين الراكب والسائق (Supabase Realtime)
   لو config.js فيه URL ومفتاح anon، الطلب بيتنشر على السيرفر
   والراكب والسائق على جهازين مختلفين بيتزامنوا لحظيًا.
   ========================================================== */
(function () {
  'use strict';
  var M = window.MSW;
  var cfg = window.MSW_CONFIG || {};
  var url = (cfg.SUPABASE_URL || '').trim();
  var key = (cfg.SUPABASE_ANON_KEY || '').trim();
  var client = null;
  var enabled = false;
  /* معاينة الحسابات: جلسة مجهولة (anonymous) قبل أي كتابة، والسيرفر بيعرف صاحب الصف من auth.uid() */
  var ready = Promise.resolve(false);
  var uidCache = null;
  /* حالة الجلسة: pending (بنسجّل الدخول) — ok (الكتابة والقراءة شغّالة) — failed (مفيش جلسة) */
  var session = 'pending';
  var retryN = 0;
  function announce() {
    try { window.dispatchEvent(new CustomEvent('mashwarak:session', { detail: session })); } catch (e) {}
  }
  function setSession(v) { if (session !== v) { session = v; announce(); } }
  function uid() { return uidCache; }
  function gate(fn, fallback) {
    return function () {
      var args = arguments;
      return ready.then(function (ok) {
        if (!ok) return (typeof fallback === 'function') ? fallback() : fallback;
        return fn.apply(null, args);
      });
    };
  }

  function deviceKey() {
    var k = null;
    try { k = localStorage.getItem('mashwarak.device'); } catch (e) {}
    if (!k) {
      k = 'dev-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      try { localStorage.setItem('mashwarak.device', k); } catch (e) {}
    }
    return k;
  }

  if (url && key && window.supabase && window.supabase.createClient) {
    try {
      /* معاينة الحسابات: مفيش مفتاح جهاز في الهيدر — الطلبات بتمشي بتوكن الجلسة */
      client = window.supabase.createClient(url, key, {
        realtime: { params: { eventsPerSecond: 5 } }
      });
      enabled = true;
      function signIn() {
        return client.auth.signInAnonymously().then(function (r) {
          if (!r || r.error || !r.data || !r.data.user) {
            console.warn('anon sign-in', r && r.error && r.error.message);
            return false;
          }
          uidCache = r.data.user.id;
          return !!uidCache;
        }).catch(function (e) { console.warn('anon sign-in', e && e.message); return false; });
      }
      /* مفيش جلسة = مفيش كتابة على السيرفر. بنحاول تاني لوحدنا بدل ما الشاشة تقول متصل وهي مش متصلة.
         سقف 12 محاولة و5 دقايق بين المحاولات عشان ما نستهلكش حد تسجيل الدخول المجهول. */
      function retryLater() {
        if (retryN >= 12) return;
        var wait = Math.min(300000, 15000 * Math.pow(2, Math.min(retryN, 4)));
        retryN++;
        setTimeout(function () {
          if (session !== 'failed') return;
          signIn().then(function (ok) {
            if (!ok) { retryLater(); return; }
            retryN = 0;
            ready = Promise.resolve(true);
            setSession('ok');
          });
        }, wait);
      }
      /* رجوع التطبيق للشاشة = فرصة جديدة للدخول */
      try {
        document.addEventListener('visibilitychange', function () {
          if (document.hidden || session !== 'failed' || retryN < 12) return;
          retryN = 0;
          retryLater();
        });
      } catch (e) {}
      ready = client.auth.getSession().then(function (res) {
        var s = res && res.data && res.data.session;
        if (s && s.user) { uidCache = s.user.id; setSession('ok'); return true; }
        return signIn().then(function (ok) {
          if (ok) { setSession('ok'); return true; }
          setSession('failed');
          retryLater();
          return false;
        });
      }).catch(function (e) {
        console.warn('auth ready', e && e.message);
        setSession('failed');
        retryLater();
        return false;
      });
    } catch (e) { enabled = false; }
  }

  function code4() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function rowFromRide(ride) {
    return {
      code: ride.code || code4(),
      rider_key: deviceKey(),
      rider_uid: uid(),
      rider_name: (ride.rider && ride.rider.name) || 'راكب مشوارك',
      status: ride.status || 'searching',
      pickup_label: ride.pickup.label,
      pickup_lat: ride.pickup.lat,
      pickup_lng: ride.pickup.lng,
      dropoff_label: ride.dropoff.label,
      dropoff_lat: ride.dropoff.lat,
      dropoff_lng: ride.dropoff.lng,
      stops: ride.stops || [],
      scheduled_at: ride.scheduledAt ? new Date(ride.scheduledAt).toISOString() : null,
      distance_m: Math.round(ride.distanceM || 0),
      duration_s: Math.round(ride.durationS || 0),
      class_key: (ride.fare && ride.fare.classKey) || 'normal',
      fare: ride.fare || {},
      pay_method: ride.payMethod || 'cash'
    };
  }

  function rideFromRow(row, base) {
    var out = JSON.parse(JSON.stringify(base || {}));
    out.remoteId = row.id;
    out.code = row.code;
    out.status = row.status;
    out.pickup = { label: row.pickup_label, lat: row.pickup_lat, lng: row.pickup_lng };
    out.dropoff = { label: row.dropoff_label, lat: row.dropoff_lat, lng: row.dropoff_lng };
    out.stops = row.stops || out.stops || [];
    out.stopIdx = (typeof row.stop_idx === 'number') ? row.stop_idx : (out.stopIdx || 0);
    out.scheduledAt = row.scheduled_at ? new Date(row.scheduled_at).getTime() : out.scheduledAt;
    out.distanceM = row.distance_m;
    out.durationS = row.duration_s;
    out.fare = row.fare || out.fare || {};
    out.payMethod = row.pay_method || out.payMethod || 'cash';
    out.rider = { name: row.rider_name };
    out.riderKey = row.rider_key || null;
    if (row.driver_name || row.driver_car || row.driver_plate) {
      out.driver = {
        name: row.driver_name || 'سائق مشوارك',
        car: row.driver_car || '',
        plate: row.driver_plate || '',
        phone: (out.driver && out.driver.phone) || ''
      };
    }
    out.driver = out.driver || { name: 'سائق مشوارك', car: '', plate: '' };
    out.acceptedAt = row.accepted_at ? new Date(row.accepted_at).getTime() : out.acceptedAt;
    out.startedAt = row.started_at ? new Date(row.started_at).getTime() : out.startedAt;
    out.finishedAt = row.finished_at ? new Date(row.finished_at).getTime() : out.finishedAt;
    out.driverPos = (row.driver_lat != null && row.driver_lng != null) ? { lat: row.driver_lat, lng: row.driver_lng } : out.driverPos;
    out.rating = row.rating != null ? row.rating : out.rating;
    if (row.rider_cancel_reason) out.riderCancelReason = row.rider_cancel_reason;
    out.riderRating = row.rider_rating != null ? row.rider_rating : out.riderRating;
    out.invoice = row.invoice || out.invoice;
    if (row.driver_cancel_reason) out.driverCancelReason = row.driver_cancel_reason;
    return out;
  }

  /* ---------- الراكب: إنشاء الطلب ومتابعته ---------- */
  function createRide(ride) {
    if (!enabled) return Promise.resolve(null);
    return client.from('rides').insert(rowFromRide(ride)).select().single().then(function (res) {
      if (res.error) { console.warn('create ride', res.error.message); return null; }
      return res.data;
    });
  }

  function watchRide(remoteId, onRow) {
    if (!enabled || !remoteId) return function () {};
    var stop = function () {};
    ready.then(function (ok) { if (ok) stop = watchRideNow(remoteId, onRow); });
    return function () { stop(); };
  }

  function watchRideNow(remoteId, onRow) {
    /* قناة لحظية + سحب دوري: السحب هو اللي بيضمن التحديث
       لأن صلاحيات الصفوف بتتأكد من مفتاح الجهاز في كل قراءة. */
    /* اسم قناة فريد لكل مراقب — نفس الاسم مرتين بيمنع إضافة مستمع جديد */
    var ch = client.channel('ride-' + remoteId + '-' + Math.random().toString(36).slice(2, 8))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides', filter: 'id=eq.' + remoteId }, function (payload) {
        if (payload.new) onRow(payload.new);
      })
      .subscribe();
    var stopped = false;
    function pull() {
      client.from('rides').select('*').eq('id', remoteId).maybeSingle().then(function (res) {
        if (!stopped && !res.error && res.data) onRow(res.data);
      });
    }
    var timer = setInterval(pull, 2500);
    pull();
    return function () { stopped = true; clearInterval(timer); try { client.removeChannel(ch); } catch (e) {} };
  }

  /* ---------- السائق: الطلبات المفتوحة ---------- */
  function watchOpenRides(onRows) {
    if (!enabled) return function () {};
    var stop = function () {};
    ready.then(function (ok) { if (ok) stop = watchOpenRidesNow(onRows); });
    return function () { stop(); };
  }

  function watchOpenRidesNow(onRows) {
    var stopped = false;
    function pull() {
      /* الطلبات الأقدم من 10 دقايق بتتجاهل — الراكب اللي قفل التطبيق مش طلب شغّال */
      /* الدالة دي على السيرفر وبترجع الطلبات المفتوحة بالحد الأدنى بس */
      client.rpc('list_open_rides').then(function (res) {
        if (!stopped && !res.error && res.data) onRows(res.data);
      });
    }
    pull();
    var ch = client.channel('open-rides')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, function () { pull(); })
      .subscribe();
    var timer = setInterval(pull, 4000);
    return function () { stopped = true; clearInterval(timer); try { client.removeChannel(ch); } catch (e) {} };
  }

  /* ---------- السائق: التواجد ---------- */
  /* معاينة الحسابات: ملف السائق بيتكتب بدالة على السيرفر مربوطة بالحساب،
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
  }

  /* عدد السائقين المتاحين دلوقتي على السيرفر */
  function onlineCount() {
    if (!enabled) return Promise.resolve(0);
    /* السائق اللي مابعتش تحديث في آخر 3 دقايق بيتحسب مش متاح (قفل التطبيق مثلًا) */
    var fresh = new Date(Date.now() - 3 * 60 * 1000).toISOString();
    return client.from('drivers').select('id', { count: 'exact', head: true })
      .eq('online', true).gte('updated_at', fresh)
      .then(function (res) { return res.error ? 0 : (res.count || 0); });
  }

  /* مشاوير الراكب من السيرفر (بتفضل موجودة لو غيّر جهازه) */
  function myRides() {
    if (!enabled) return Promise.resolve([]);
    return client.from('rides').select('*').eq('rider_key', deviceKey())
      .order('created_at', { ascending: false }).limit(40)
      .then(function (res) { return res.error ? [] : (res.data || []); });
  }

  /* مشاوير السائق من السيرفر (لأرباحه) */
  function driverRides(driverId) {
    if (!enabled || !driverId) return Promise.resolve([]);
    return client.from('rides').select('*').eq('driver_id', driverId)
      .order('created_at', { ascending: false }).limit(60)
      .then(function (res) { return res.error ? [] : (res.data || []); });
  }

  /* ---------- تحديثات الحالة ---------- */
  function patchRide(remoteId, patch) {
    if (!enabled || !remoteId) return Promise.resolve(null);
    return client.from('rides').update(patch).eq('id', remoteId).then(function (res) {
      if (res.error) { markFail(); console.warn('patch ride', res.error.message); return null; }
      markOk();
      return res.data;
    }).catch(function (e) { markFail(); console.warn('patch ride', e && e.message); return null; });
  }

  /* فحص سريع: السيرفر بيرد ولا لأ */
  /* البقشيش: بنقرأ الصف بعد الكتابة عشان نعرف إنه وصل فعلًا مش بس إن مفيش خطأ */
  function setTip(remoteId, fare) {
    if (!enabled || !remoteId) return Promise.resolve(null);
    return client.from('rides').update({ fare: fare }).eq('id', remoteId).select('id,fare').maybeSingle()
      .then(function (res) {
        if (res.error) { markFail(); console.warn('setTip', res.error.message); return null; }
        markOk();
        return res.data || null;
      })
      .catch(function (e) { markFail(); console.warn('setTip', e && e.message); return null; });
  }

  function probe() {
    if (!enabled) return Promise.resolve(false);
    return client.from('rides').select('id', { count: 'exact', head: true }).limit(1).then(function (res) {
      if (res.error) { markFail(); return false; }
      markOk();
      return true;
    }).catch(function () { markFail(); return false; });
  }

  function healthState() {
    return { fails: health.fails, okAt: health.okAt, failAt: health.failAt, enabled: enabled };
  }

  function acceptRide(remoteId, driver) {
    if (!enabled || !remoteId) return Promise.resolve(null);
    var st = M.state();
    /* الدالة دي على السيرفر: أول سائق يقبل بس هو اللي بيكسب، والباقي بيرجع فاضي */
    return client.rpc('accept_ride', {
      p_ride: remoteId,
      p_driver: st.driver.serverId || null,
      p_name: st.driver.name || null,
      p_car: st.driver.car || null,
      p_plate: st.driver.plate || null,
      p_lat: driver && driver.pos ? driver.pos.lat : null,
      p_lng: driver && driver.pos ? driver.pos.lng : null
    }).then(function (res) {
      if (res.error) { console.warn('accept_ride', res.error.message); return null; }
      return res.data;
    });
  }

  /* تقييم الراكب للسائق */
  function rateDriver(remoteId, stars) {
    return rateSide(remoteId, stars, 'rider');
  }

  /* التقييم بيتسجل من السيرفر: الراكب يقيّم السائق والسائق يقيّم الراكب، والصلاحية متأكد منها جوه الدالة */
  function rateSide(remoteId, stars, side) {
    if (!enabled || !remoteId) return Promise.resolve(false);
    var n = Math.max(1, Math.min(5, Number(stars) || 0));
    return client.rpc('rate_ride', { p_ride: remoteId, p_stars: n, p_side: side })
      .then(function (res) { return !res.error && !!(res.data && res.data.ok); })
      .catch(function () { return false; });
  }

  /* تقييم السائق للراكب */
  function rateRider(remoteId, stars) {
    return rateSide(remoteId, stars, 'driver');
  }

  /* إلغاء المشوار على السيرفر — من غير كده الطلب يفضل ظاهر للسواقين */
  function cancelRide(remoteId, reason) {
    if (!enabled || !remoteId) return Promise.resolve(null);
    var patch = { status: 'canceled' };
    if (reason) { patch.rider_cancel_reason = String(reason).slice(0, 120); patch.rider_canceled_at = new Date().toISOString(); }
    return client.from('rides').update(patch)
      .eq('id', remoteId).in('status', ['searching', 'accepted', 'arrived'])
      .select('id,status')
      .then(function (res) {
        if (res.error) { console.warn('cancelRide', res.error.message); return null; }
        return (res.data && res.data[0]) || null;
      });
  }

  /* قراءة مشوار واحد بلينكه — لصفحة المتابعة اللي بتتفتح لأي حد */
  /* مشوار واحد بلينك متابعة (توكن) — السيرفر بيرجع مشوار واحد بس أو لا شيء */
  function getRide(token) {
    if (!enabled || !token) return Promise.resolve(null);
    return client.rpc('track_ride', { p_token: token }).then(function (res) {
      if (res.error) { console.warn('track_ride', res.error.message); return null; }
      var row = Array.isArray(res.data) ? res.data[0] : res.data;
      return row || null;
    });
  }

  /* إنشاء لينك متابعة بتوكن بينتهي */
  function createShare(remoteId, hours) {
    if (!enabled || !remoteId) return Promise.resolve('');
    return client.rpc('create_ride_share', { p_ride: remoteId, p_hours: hours || 24 })
      .then(function (res) { return (res.error || !res.data) ? '' : String(res.data); });
  }

  function revokeShare(token) {
    if (!enabled || !token) return Promise.resolve(false);
    return client.rpc('revoke_ride_share', { p_token: token }).then(function (res) { return !res.error && !!res.data; });
  }

  /* ---------- توثيق السائق من بيانات حقيقية ---------- */
  function driverStats(driverId) {
    if (!enabled || !driverId) return Promise.resolve({ trips: 0, avg: 0, rated: 0 });
    return client.from('rides').select('rating').eq('status', 'finished').eq('driver_id', driverId).limit(300)
      .then(function (res) {
        if (res.error || !res.data) return { trips: 0, avg: 0, rated: 0 };
        var rated = res.data.filter(function (r) { return r.rating > 0; });
        var sum = rated.reduce(function (a, r) { return a + Number(r.rating); }, 0);
        return {
          trips: res.data.length,
          rated: rated.length,
          avg: rated.length ? Math.round((sum / rated.length) * 10) / 10 : 0
        };
      });
  }

  /* تقييم الراكب من مشاويره اللي خلصت — بيظهر للسائق قبل ما يقبل */
  /* عدد مشاوير الراكب وتقييمه — من دالة على السيرفر، وبترجّع null لو ماعرفناش نجيبها */
  function riderStats(riderKey) {
    if (!enabled || !riderKey) return Promise.resolve(null);
    return client.rpc('rider_stats', { p_key: riderKey }).then(function (res) {
      if (res.error || !res.data) return null;
      var d = res.data || {};
      return { trips: Number(d.trips) || 0, rated: Number(d.rated) || 0, avg: Number(d.avg) || 0 };
    }).catch(function () { return null; });
  }

  /* نفس البيانات بس برقم المشوار — السائق عنده رقم المشوار ومش مفتاح جهاز الراكب */
  function riderStatsForRide(rideId) {
    if (!enabled || !rideId) return Promise.resolve(null);
    return client.rpc('rider_stats_for_ride', { p_ride: rideId }).then(function (res) {
      if (res.error || !res.data) return null;
      var d = res.data || {};
      return { trips: Number(d.trips) || 0, rated: Number(d.rated) || 0, avg: Number(d.avg) || 0 };
    }).catch(function () { return null; });
  }

  /* هل السائق موثّق؟ بيانات كاملة + 3 مشاوير خلصت + تقييم 4.5 أو أعلى */
  function isVerified(st, complete) {
    return !!(complete && st && st.trips >= 3 && st.avg >= 4.5);
  }

  /* توثيق السائق لمشوار معيّن (بنقرا المشوار عشان نعرف مين السائق) */
  function verifyDriverForRide(remoteId) {
    return getRide(remoteId).then(function (row) {
      if (!row || !row.driver_id) return null;
      return driverStats(row.driver_id).then(function (st) {
        var complete = !!(row.driver_name && row.driver_car && row.driver_plate);
        return { stats: st, complete: complete, verified: isVerified(st, complete) };
      });
    });
  }

  /* ---------- لوحة التشغيل (للمالك) ---------- */
  function opsSnapshot() {
    if (!enabled) return Promise.resolve(null);
    var since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    return Promise.all([
      client.from('rides').select('id,status,pickup_label,dropoff_label,fare,driver_name,driver_id,created_at,finished_at,updated_at,rating,driver_cancel_reason,driver_canceled_at,rider_cancel_reason,rider_canceled_at')
        .gte('created_at', since).order('created_at', { ascending: false }).limit(80),
      client.from('drivers').select('id,name,car,plate,online,lat,lng,updated_at').limit(60),
      client.from('rides').select('driver_id,rating,status,fare').eq('status', 'finished').limit(600)
    ]).then(function (res) {
      var rides = (res[0] && res[0].data) || [];
      var drivers = (res[1] && res[1].data) || [];
      var finished = (res[2] && res[2].data) || [];
      var byDriver = {};
      finished.forEach(function (r) {
        if (!r.driver_id) return;
        var b = byDriver[r.driver_id] || (byDriver[r.driver_id] = { trips: 0, rated: 0, sum: 0, gross: 0 });
        b.trips += 1;
        b.gross += Number((r.fare && r.fare.total) || 0) + (((r.fare && r.fare.extras) || []).reduce(function (t, x) { return t + Number((x && x.amount) || 0); }, 0));
        if (r.rating > 0) { b.rated += 1; b.sum += Number(r.rating); }
      });
      Object.keys(byDriver).forEach(function (k) {
        var b = byDriver[k];
        b.avg = b.rated ? Math.round((b.sum / b.rated) * 10) / 10 : 0;
      });
      return { rides: rides, drivers: drivers, stats: byDriver, finished: finished };
    });
  }

  /* ---------- حراسة المشوار: السائق بيكتب من خلال دوال محمية على السيرفر ---------- */
  /* صحة الاتصال بالسيرفر: كام محاولة ورا بعض فشلت، وآخر مرة نجحنا */
  var health = { fails: 0, okAt: 0, failAt: 0 };
  function markOk() { health.fails = 0; health.okAt = Date.now(); }
  function markFail() { health.fails += 1; health.failAt = Date.now(); }

  function rpcGuard(name, args, fallback) {
    if (!enabled) return Promise.resolve({ ok: false, reason: 'offline' });
    return client.rpc(name, args).then(function (res) {
      if (res.error) {
        /* نرجع للطريقة القديمة بس لو الدالة نفسها مش موجودة على السيرفر.
           أي خطأ تاني بيترجع للشاشة بدل ما نعمل نفسنا نجحنا. */
        var msg = res.error.message || '';
        var missing = res.error.code === 'PGRST202' || /42883|does not exist/i.test(msg);
        if (fallback && missing) return Promise.resolve(fallback()).then(function () { return { ok: true, reason: '', legacy: true }; });
        if (missing) markFail();
        return { ok: false, reason: msg || 'rpc_error' };
      }
      markOk();
      var d = res.data || {};
      return { ok: !!d.ok, reason: d.reason || '', legacy: false };
    }).catch(function (e) { markFail(); return { ok: false, reason: String((e && e.message) || e) }; });
  }

  function arriveRide(remoteId) {
    return rpcGuard('arrive_ride', { p_ride: remoteId }, function () {
      return patchRide(remoteId, { status: 'arrived' });
    });
  }

  function startRide(remoteId, code) {
    return rpcGuard('start_ride', { p_ride: remoteId, p_code: String(code || '') }, function () {
      return patchRide(remoteId, { status: 'started', started_at: new Date().toISOString() });
    });
  }

  function finishRide(remoteId, patch) {
    patch = patch || {};
    return rpcGuard('finish_ride', { p_ride: remoteId, p_invoice: patch.invoice || null, p_fare: patch.fare || null }, function () {
      return patchRide(remoteId, { status: 'finished', finished_at: new Date().toISOString(), invoice: patch.invoice || null, fare: patch.fare || null });
    });
  }

  function setRideExtras(remoteId, list) {
    return rpcGuard('set_ride_extras', { p_ride: remoteId, p_extras: list || [] }, null);
  }

  /* الراكب بيسجّل وصول السواق للمحطة على السيرفر — مش على الجهاز بس */
  function setStopIdx(remoteId, idx) {
    return rpcGuard('set_stop_idx', { p_ride: remoteId, p_idx: idx }, null);
  }

  /* السواق بيضيف محطة وهو ماشي — السيرفر هو اللي بيضيفها وبيرجّع القايمة */
  function addStop(remoteId, stop) {
    if (!enabled || !remoteId || !stop) return Promise.resolve({ ok: false, reason: 'offline' });
    return client.rpc('add_ride_stop', { p_ride: remoteId, p_stop: stop }).then(function (res) {
      if (res.error) { markFail(); return { ok: false, reason: res.error.message || 'rpc_error' }; }
      markOk();
      var d = res.data || {};
      return { ok: !!d.ok, reason: d.reason || '', stops: d.stops || null };
    }).catch(function (e) { markFail(); return { ok: false, reason: String((e && e.message) || e) }; });
  }

  function driverCancelRide(remoteId, reason) {
    return rpcGuard('driver_cancel_ride', { p_ride: remoteId, p_reason: reason || null }, null);
  }

  function pingLocation(remoteId, pos) {
    return rpcGuard('ping_ride', { p_ride: remoteId, p_lat: pos.lat, p_lng: pos.lng }, function () {
      return patchRide(remoteId, { driver_lat: pos.lat, driver_lng: pos.lng });
    });
  }


  /* ---------- محادثة المشوار: رسايل بتتحفظ على السيرفر ---------- */
  function sendMessage(remoteId, side, body) {
    if (!enabled || !remoteId) return Promise.resolve(null);
    var txt = String(body == null ? '' : body).replace(/\s+/g, ' ').trim().slice(0, 300);
    if (!txt) return Promise.resolve(null);
    return client.from('ride_messages')
      .insert({ ride_id: remoteId, side: side === 'driver' ? 'driver' : 'rider', body: txt })
      .select().single()
      .then(function (res) {
        if (res.error) { console.warn('send message', res.error.message); return null; }
        return res.data;
      });
  }

  function listMessages(remoteId) {
    if (!enabled || !remoteId) return Promise.resolve([]);
    return client.from('ride_messages').select('id,side,body,at').eq('ride_id', remoteId)
      .order('at', { ascending: true }).limit(200)
      .then(function (res) { return (res.error || !res.data) ? [] : res.data; });
  }

  /* قناة لحظية + سحب احتياطي كل 5 ثواني — الرسالة ما تضيعش لو القناة قطعت */
  function watchMessages(remoteId, onRow) {
    if (!enabled || !remoteId) return function () {};
    var stop = function () {};
    ready.then(function (ok) { if (ok) stop = watchMessagesNow(remoteId, onRow); });
    return function () { try { stop(); } catch (e) {} };
  }

  function watchMessagesNow(remoteId, onRow) {
    var ch = client.channel('msgs-' + remoteId + '-' + Math.random().toString(36).slice(2, 8))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ride_messages', filter: 'ride_id=eq.' + remoteId },
        function (payload) { if (payload && payload.new) onRow(payload.new); })
      .subscribe();
    var stopped = false;
    function pull() {
      client.from('ride_messages').select('id,side,body,at').eq('ride_id', remoteId)
        .order('at', { ascending: true }).limit(200).then(function (res) {
          if (stopped || res.error || !res.data) return;
          res.data.forEach(onRow);
        });
    }
    pull();
    var timer = setInterval(pull, 5000);
    return function () { stopped = true; clearInterval(timer); try { client.removeChannel(ch); } catch (e) {} };
  }

  M.remote = {
    enabled: function () { return enabled; },
    session: function () { return enabled ? session : 'off'; },
    deviceKey: deviceKey,
    client: function () { return client; },
    createRide: createRide,
    watchRide: watchRide,
    watchOpenRides: watchOpenRides,
    rideFromRow: rideFromRow,
    setDriver: setDriver,
    onlineCount: onlineCount,
    myRides: myRides,
    driverRides: driverRides,
    rateDriver: rateDriver,
    rateRider: rateRider,
    patchRide: patchRide,
    setTip: setTip,
    acceptRide: acceptRide,
    arriveRide: arriveRide,
    startRide: startRide,
    driverCancelRide: driverCancelRide,
    setRideExtras: setRideExtras,
    setStopIdx: setStopIdx,
    addStop: addStop,
    pingLocation: pingLocation,
    cancelRide: cancelRide,
    getRide: getRide,
    createShare: createShare,
    revokeShare: revokeShare,
    driverStats: driverStats,
    riderStats: riderStats,
    riderStatsForRide: riderStatsForRide,
    isVerified: isVerified,
    verifyDriverForRide: verifyDriverForRide,
    opsSnapshot: opsSnapshot,
    finishRide: finishRide,
    sendMessage: sendMessage,
    listMessages: listMessages,
    watchMessages: watchMessages,
    probe: probe,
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
    setStopIdx: gate(setStopIdx, { ok: false, reason: 'auth' }),
    addStop: gate(addStop, { ok: false, reason: 'auth' }),
    pingLocation: gate(pingLocation, { ok: false, reason: 'auth' }),
    cancelRide: gate(cancelRide, null),
    getRide: gate(getRide, null),
    createShare: gate(createShare, ''),
    revokeShare: gate(revokeShare, false),
    driverStats: gate(driverStats, { trips: 0, avg: 0, rated: 0 }),
    riderStats: gate(riderStats, null),
    riderStatsForRide: gate(riderStatsForRide, null),
    opsSnapshot: gate(opsSnapshot, null),
    probe: gate(probe, false),
    sendMessage: gate(sendMessage, null),
    listMessages: gate(listMessages, []),
    watchMessages: watchMessages
  };
  Object.keys(gated).forEach(function (k) { M.remote[k] = gated[k]; });
  M.remote.ready = function () { return ready; };
  M.remote.uid = uid;
})();
