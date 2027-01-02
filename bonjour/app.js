/* بونجور — Bonjour. Single-page French course app (Arabic UI). */
(function () {
  const D = window.DATA;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const LS = 'bonjour_state_v1';

  const blank = () => ({ done: {}, xp: 0, streak: { d: '', n: 0 }, mistakes: [], saved: [], level: null, dark: false, last: null, test: null, cards: {}, today: { d: '', lessons: 0, cards: 0 }, goal: 20, offline: {}, quiz: {}, fs: 0, notes: {} });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) { S = blank(); }
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fr = (s) => `<span class="fr">${esc(s)}</span>`;
  const todayStr = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.add('hidden'), 2200);
  }
  function norm(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[’']/g, "'").replace(/[.,!?;:«»"“”]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  const allLessons = () => D.levels.flatMap(l => l.lessons.map(x => Object.assign({ levelId: l.id, level: l }, x)));
  const lessonById = (id) => allLessons().find(l => l.id === id);
  const levelById = (id) => D.levels.find(l => l.id === id);

  /* audio */
  const player = $('#player');
  let slowNext = false;
  function play(audioId, text) {
    const slow = slowNext; slowNext = false;
    if (audioId) {
      player.src = 'audio/' + audioId + '.mp3';
      try { player.playbackRate = slow ? 0.6 : 1; } catch (e) {}
      player.play().catch(() => tts(text, slow));
      player.onplay = () => { try { player.playbackRate = slow ? 0.6 : 1; } catch (e) {} };
    } else tts(text, slow);
  }
  function tts(text, slow) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR'; u.rate = slow ? .55 : .92;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { toast('الصوت مش متاح'); }
  }
  const spk = (audioId, text) => `<button class="spk" data-audio="${esc(audioId || '')}" data-text="${esc(text || '')}" aria-label="اسمع">▶</button>`;
  const spkSlow = (audioId, text) => `<button class="spk" data-slow="1" data-audio="${esc(audioId || '')}" data-text="${esc(text || '')}" aria-label="ببطء" style="font-size:9px;letter-spacing:0">بطيء</button>`;
  const saveBtn = (lessonId, fr) => `<button class="pill" data-save="${esc(lessonId + '|' + fr)}" style="font-size:11px">${S.cards && S.cards[lessonId + '|' + fr] ? '✓ محفوظة' : '+ احفظ'}</button>`;

  /* progress helpers */
  const levelProgress = (lvl) => {
    const done = lvl.lessons.filter(l => S.done[l.id]).length;
    return { done, total: lvl.lessons.length, pct: Math.round(100 * done / Math.max(1, lvl.lessons.length)) };
  };
  const totalDone = () => allLessons().filter(l => S.done[l.id]).length;
  const todayStr2 = () => new Date().toLocaleDateString('en-CA');
  function today() {
    if (!S.today || S.today.d !== todayStr2()) S.today = { d: todayStr2(), lessons: 0, cards: 0 };
    return S.today;
  }
  const goalLeft = () => Math.max(0, (S.goal || 20) - (today().cards + today().lessons * 5));
  function logAct(kind, n) {
    bumpStreak();
    S.log = S.log || {};
    const k = todayStr2();
    const e = S.log[k] || { c: 0, l: 0 };
    if (kind === 'c') e.c += (n || 1); else e.l += (n || 1);
    S.log[k] = e;
    const keys = Object.keys(S.log).sort();
    while (keys.length > 60) { delete S.log[keys.shift()]; }
  }
  function bumpStreak() {
    const t = todayStr();
    if (S.streak.d === t) return;
    const y = new Date(Date.now() - 864e5).toLocaleDateString('en-CA');
    S.streak = { d: t, n: S.streak.d === y ? S.streak.n + 1 : 1 };
  }

  /* ---------- router ---------- */
  function route() {
    if (window.__mockTimer) { clearInterval(window.__mockTimer); window.__mockTimer = null; }
    const h = (location.hash || '#/home').replace(/^#\/?/, '');
    const _p = h.split('/');
    const page = _p[0];
    const arg = _p.slice(1).join('/');
    const nav = { home: 'home', dict: 'dict', grammar: 'grammar', exams: 'exams', me: 'me' }[page];
    $$('#tabbar a').forEach(a => { const on = a.dataset.tab === (nav || ''); a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    $('#backBtn').classList.toggle('hidden', !!nav || page === '');
    $('#topRight').innerHTML = '';
    const view = $('#view');
    view.innerHTML = '';
    const pages = { home, level, lesson, dict, grammar, exams, pron, me, test, review, stories, story, mock, stats, listen, write, mistakes, sentences, cert, plan, week, quiz, search, mywords };
    try{ (pages[page] || home)(arg, view); }catch(err){ console.error(err); view.innerHTML='<div class="card"><h3>حصلت مشكلة في الصفحة</h3><p class="small muted">جرّب ترجع للرئيسية.</p><a class="btn" href="#/home">الرئيسية</a></div>'; }
    $$('.fr', view).forEach(function (e) { e.setAttribute('lang', 'fr'); });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------- views ---------- */
  function home(arg, v) {
    const done = totalDone(), total = allLessons().length;
    const next = allLessons().find(l => !S.done[l.id]) || allLessons()[0];
    const wotd = wordOfDay();
    const lastL = S.last ? lessonById(S.last) : null;
    const resume = lastL || next;
    const resumePct = S.done[resume.id] ? Math.round(S.done[resume.id] * 100) : 0;
    v.innerHTML = `
    <div class="hero">
      <div class="kicker">Cours de français · A1 → C2</div>
      <span class="fr-big">On commence ?</span>
      <h1>الفرنساوي من الصفر للاحتراف</h1>
      <p>${D.levels.length} مستويات · ${total} درس · صوت لكل كلمة وجملة</p>
      <div class="row" style="margin-top:14px;gap:8px">
        <div class="pill" style="background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.18);color:#fff">${done} من ${total} درس</div>
        <div class="pill" style="background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.18);color:#fff">${S.streak.n || 0} يوم متواصل</div>
        <div class="pill" style="background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.18);color:#fff">هدف النهاردة: <span dir="ltr">${Math.min(100, Math.round(100 * (today().cards + today().lessons * 5) / (S.goal || 20)))}%</span></div>
      </div>
      ${D.app.apk ? `<a class="pill" href="${D.app.apk}" style="margin-top:12px;background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.22);color:#fff;text-decoration:none">تحميل نسخة أندرويد (APK) ↓</a>` : ``}
    </div>

    <div class="card">
      <div class="row between"><b>${lastL ? 'كمّل من حيث وقفت' : 'ابدأ من هنا'}</b><span class="pill gold">${resume.level.id} · درس ${resume.n}</span></div>
      <div class="small muted" style="margin-top:4px">${esc(resume.title_ar)} · ${fr(resume.title_fr)}</div>
      <div class="row" style="gap:6px;margin-top:9px;flex-wrap:wrap">
        <a class="pill" href="#/lesson/${resume.id}">${resumePct === 100 ? 'راجع الدرس' : 'افتح الدرس'}</a>
        <a class="pill" href="#/quiz/${resume.id}">اختبار سريع</a>
        <a class="pill" href="#/mywords">كلماتي</a>
      </div>
    </div>
    <div class="card">
      <div class="row between"><b>تقدمك في المستويات</b><a class="small muted" href="#/stats" style="color:inherit;text-decoration:none">التفاصيل →</a></div>
      ${D.levels.map(function (l) {
        const ls = l.lessons || []; const dn = ls.filter(function (x) { return S.done[x.id]; }).length;
        const pc = Math.round(100 * dn / Math.max(1, ls.length));
        return '<a href="#/level/' + l.id + '" style="display:block;text-decoration:none;color:inherit;margin-top:10px">' +
          '<div class="row between"><span class="small">' + l.id + ' · ' + esc(l.name_ar) + '</span><span class="small muted">' + dn + '/' + ls.length + '</span></div>' +
          '<div class="progress" style="margin-top:4px"><i style="width:' + pc + '%;background:' + (l.color || 'var(--rouge)') + '"></i></div></a>';
      }).join('')}
      <div class="small muted" style="margin-top:10px">كلمات مستحقة للمراجعة النهاردة: ${dueList().due.length} · محفوظة عندك: ${dueList().learned}</div>
    </div>

    <a class="card tap" href="#/lesson/${next.id}" style="display:block;text-decoration:none;color:inherit">
      <div class="row between"><span class="pill gold">التالي في طريقك</span><span class="small muted">${next.level.id} · درس ${next.n}</span></div>
      <h3 style="margin:8px 0 2px">${esc(next.title_ar)}</h3>
      <div class="muted small">${fr(next.title_fr)}</div>
    </a>

    <a class="card tap" href="#/review" style="display:block;text-decoration:none;color:inherit">
      <div class="row between"><span class="pill gold">مراجعة النهاردة</span><span class="small muted">${(() => { const d = dueList(); const n = d.due.length + Math.min(d.fresh.length, 10); return n === 0 ? 'خلصت' : (n === 1 ? 'بطاقة واحدة' : (n === 2 ? 'بطاقتين' : (n <= 10 ? n + ' بطاقات' : n + ' بطاقة'))); })()}</span></div>
      <div style="margin-top:6px;font-weight:600">بطاقات الكلمات اللي اتعلمتها</div>
      <div class="small muted">اللي مش عارفها بترجع تاني بعد شوية</div>
    </a>

    <a class="card tap" href="#/stories" style="display:block;text-decoration:none;color:inherit">
      <div class="row between"><span class="pill gold">جديد في 1.2</span><span class="small muted">${(D.stories || []).length} حكايات</span></div>
      <div style="margin-top:6px;font-weight:600">حكايات بونجور</div>
      <div class="small muted">قصة لكل مستوى، بالصوت والترجمة وأسئلة فهم</div>
    </a>

    <div class="grid2" style="margin-bottom:12px">
      <a class="card tap" href="#/listen" style="text-decoration:none;color:inherit;text-align:center">
        <div style="font-size:20px">♪</div><b style="font-size:13.5px">لعبة الاستماع</b>
        <div class="small muted">${S.bestListen ? 'أحسن: ' + S.bestListen + '/10' : '١٠ كلمات'}</div>
      </a>
      <a class="card tap" href="#/write" style="text-decoration:none;color:inherit;text-align:center">
        <div style="font-size:20px">✎</div><b style="font-size:13.5px">تمرين الكتابة</b>
        <div class="small muted">${S.bestWrite ? 'أحسن: ' + S.bestWrite + '/10' : '١٠ كلمات'}</div>
      </a>
      <a class="card tap" href="#/sentences" style="text-decoration:none;color:inherit;text-align:center">
        <div style="font-size:20px">§</div><b style="font-size:13.5px">جُمل كاملة</b>
        <div class="small muted">${S.bestSent ? 'أحسن: ' + S.bestSent + '/8' : '٨ جُمل'}</div>
      </a>
      <a class="card tap" href="#/plan" style="text-decoration:none;color:inherit;text-align:center">
        <div style="font-size:20px">▦</div><b style="font-size:13.5px">خطة ٧ أيام</b>
        <div class="small muted">درس كل يوم</div>
      </a>
    </div>

    <div class="grid2" style="margin-bottom:14px">
      <a class="card tap" href="#/test" style="text-decoration:none;color:inherit;text-align:center">
        <div style="font-size:22px">◎</div><b style="font-size:13.5px">اختبار تحديد المستوى</b>
        <div class="small muted">${S.test ? 'نتيجتك: ' + S.test : '٢٤ سؤال · ٦ دقايق'}</div>
      </a>
      <a class="card tap" href="#/pron" style="text-decoration:none;color:inherit;text-align:center">
        <div style="font-size:22px">◍</div><b style="font-size:13.5px">معمل النطق</b>
        <div class="small muted">أصوات الفرنساوي</div>
      </a>
    </div>

    <div class="row between" style="margin:2px 0 8px"><h2>المستويات</h2><a class="small muted" href="#/exams" style="text-decoration:none">الامتحانات ↗</a></div>
    <div class="levels">
      ${D.levels.map(l => {
        const p = levelProgress(l);
        return `<a class="lvl" href="#/level/${l.id}">
          <div class="badge" style="background:${l.color}">${l.id}</div>
          <div class="grow">
            <div class="row between"><span class="t">${esc(l.name_ar)}</span><span class="small muted">${p.done}/${p.total}</span></div>
            <div class="d">${esc(l.desc)}</div>
            <div class="progress"><i style="width:${p.pct}%"></i></div>
          </div>
        </a>`;
      }).join('')}
    </div>

    <div class="card" style="margin-top:14px">
      <div class="row between"><span class="pill">كلمة اليوم</span>${spk(wotd.a, wotd.fr)}</div>
      <div style="margin-top:8px"><span class="fr" style="font-size:20px">${esc(wotd.fr)}</span>
      <span class="pos" style="color:var(--rouge);font-size:11px"> ${esc(wotd.pos || '')}</span></div>
      <div>${esc(wotd.ar)}</div>
      ${wotd.ex_fr ? `<div class="small muted" style="margin-top:4px">${fr(wotd.ex_fr)} — ${esc(wotd.ex_ar || '')}</div>` : ''}
    </div>`;
  }

  function wordOfDay() {
    const all = allLessons().flatMap(l => (l.vocab || []).map(w => Object.assign({ lesson: l.id, level: l.levelId }, w)));
    const d = new Date(); const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    return all[n % all.length] || { fr: 'bonjour', ar: 'أهلاً' };
  }

  function level(arg, v) {
    const l = levelById(arg); if (!l) return home(null, v);
    const p = levelProgress(l);
    v.innerHTML = `
      <div class="card" style="background:${l.color};color:#fff;border:0">
        <div class="row between"><span class="pill" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.22);color:#fff">${l.id} · ${esc(l.cefr)}</span>
        <span class="small" style="color:rgba(255,255,255,.85)">${p.done}/${p.total}</span></div>
        <h1 style="color:#fff;margin:8px 0 2px">${esc(l.name_ar)}</h1>
        <div style="color:rgba(255,255,255,.85);font-size:13px">${esc(l.desc)}</div>
        <div class="progress" style="background:rgba(255,255,255,.22);margin-top:12px"><i style="width:${p.pct}%;background:#fff"></i></div>
      </div>
      <div class="card plain">
        <div class="small muted" style="margin-bottom:6px">${esc(l.goal || '')}</div>
        <button class="btn ghost sm" id="dlLevel" style="margin-bottom:10px">⤓ نزّل المستوى كله للأوفلاين</button>
        ${l.lessons.map(x => {
          const done = S.done[x.id];
          return `<a class="lesson-row" href="#/lesson/${x.id}">
            <div class="num ${done ? 'done' : ''}">${done ? '✓' : x.n}</div>
            <div class="grow"><div style="font-weight:600;font-size:14px">${esc(x.title_ar)}</div>
              <div class="small muted">${fr(x.title_fr)} · ${(x.vocab || []).length} كلمة</div></div>
            <div class="small muted">${done ? Math.round(done * 100) + '%' : '›'}</div>
          </a>`;
        }).join('')}
      </div>`;
    const dlLv = document.getElementById('dlLevel');
    if (dlLv) dlLv.onclick = function () { downloadLevel(l, dlLv); };
  }

  /* ---------- lesson ---------- */
  let lessonState = { tab: 'vocab', ex: 0, answers: {} };
  function lesson(arg, v) {
    const parts = String(arg || '').split('/');
    const L = lessonById(parts[0]); if (!L) return home(null, v);
    lessonState = { tab: parts[1] || 'vocab', ex: 0, answers: {} };
    renderLesson(L, v);
  }
  function renderLesson(L, v) {
    const tabs = [['vocab', 'مفردات'], ['grammar', 'قاعدة'], ['dialogue', 'حوار'], ['ex', 'تمارين'], ['tips', 'ملاحظات'], ['notes', 'ملاحظاتي']];
    v.innerHTML = `
      <div class="small muted">${L.level.id} · درس ${L.n}</div>
      <h1 style="margin:2px 0 2px">${esc(L.title_ar)}</h1>
      <div class="muted">${fr(L.title_fr)}</div>
      <div class="chip-row">${(L.goals || []).map(g => `<span class="chip">${esc(g)}</span>`).join('')}</div>
      <div class="row" style="gap:8px;margin:6px 0 2px">
        <button class="pill" id="dlLesson" style="font-size:12px">${(S.offline || {})[L.id] ? 'متاح أوفلاين ✓' : '⤓ نزّل الدرس للأوفلاين'}</button>
        ${S.quiz && S.quiz[L.id] ? `<span class="pill" style="font-size:12px">اختبار الدرس: ${S.quiz[L.id]}%</span>` : ''}
      </div>
      <div class="tabs">${tabs.map(([k, t]) => `<button data-tab="${k}" class="${lessonState.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div id="lessonBody"></div>`;
    const dl = document.getElementById('dlLesson');
    if (dl) dl.onclick = function () { downloadLesson(L, dl); };
    $$('.tabs button', v).forEach(b => b.onclick = () => {
      lessonState.tab = b.dataset.tab;
      $$('.tabs button', v).forEach(x => x.classList.toggle('on', x === b));
      body(L);
    });
    body(L);
  }
  function body(L) {
    const el = $('#lessonBody'); const t = lessonState.tab;
    if (t === 'vocab') {
      el.innerHTML = `<div class="card">${(L.vocab || []).map(w => `
        <div class="vocab">
          <div class="grow">
            <div class="w">${esc(w.fr)} <span class="pos">${esc(w.pos || '')}</span></div>
            <div class="ar">${esc(w.ar)}</div>
            ${w.ex_fr ? `<div class="vex">${fr(w.ex_fr)}<br>${esc(w.ex_ar || '')}</div>` : ''}
            <div style="margin-top:5px">${saveBtn(L.id, w.fr)}</div>
          </div>
          ${spk(w.a, w.fr)}
        </div>`).join('')}</div>
        <button class="btn rouge" id="toEx">يلا نتمرن ←</button>`;
      $('#toEx').onclick = () => { lessonState.tab = 'ex'; renderLesson(L, $('#view')); lessonState.tab = 'ex'; };
    } else if (t === 'notes') {
      const note = (S.notes || {})[L.id] || '';
      el.innerHTML = '<div class="card"><h3>ملاحظاتي على الدرس</h3>' +
        '<p class="small muted">أي حاجة تحب تفتكرها: قاعدة صعبة، كلمة، جملة. بتتحفظ على جهازك وبتفضل موجودة.</p>' +
        '<textarea id="noteBox" class="note" rows="8" placeholder="اكتب ملاحظتك هنا…">' + esc(note) + '</textarea>' +
        '<div class="small muted" id="noteStat" style="margin-top:6px">' + (note ? 'محفوظة' : 'لسه فاضية') + '</div></div>';
      const nb = document.getElementById('noteBox');
      nb.oninput = function () {
        S.notes = S.notes || {};
        if (nb.value.trim()) S.notes[L.id] = nb.value; else delete S.notes[L.id];
        save();
        const st = document.getElementById('noteStat');
        if (st) st.textContent = nb.value.trim() ? 'بتتحفظ تلقائي' : 'لسه فاضية';
      };
    } else if (t === 'grammar') {
      const g = L.grammar || {};
      el.innerHTML = `<div class="card">
        <h2>${esc(g.title || '')}</h2>
        ${(g.body || []).map(p => `<p>${p}</p>`).join('')}
        ${g.table ? `<table class="g"><thead><tr>${g.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${g.table.rows.map(r => `<tr>${r.map((c, i) => `<td class="${i ? 'ltr' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
        ${(g.examples || []).map(e => `<div class="row" style="align-items:flex-start;margin-top:6px">
            <div class="grow"><span class="fr" style="font-size:15px">${esc(e.fr)}</span><div class="small muted">${esc(e.ar)}</div></div>
            ${spk(e.a, e.fr)}</div>`).join('')}
      </div>`;
    } else if (t === 'dialogue') {
      const d = L.dialogue || { lines: [] };
      el.innerHTML = `<div class="card"><h3>${esc(d.title || 'حوار')}</h3><div class="dlg">
        ${d.lines.map(l => `<div class="line"><div class="who">${esc(l.sp || '')}</div>
          <div class="bub"><span class="fr">${esc(l.fr)}</span><div class="tr">${esc(l.ar)}</div></div>
          ${spk(l.a, l.fr)}</div>`).join('')}
      </div></div>
      <button class="btn ghost" id="playAll">▶ اسمع الحوار كله</button>`;
      $('#playAll').onclick = () => {
        let i = 0; const lines = d.lines;
        const next = () => { if (i >= lines.length) return; play(lines[i].a, lines[i].fr); i++; setTimeout(next, 2600); };
        next();
      };
    } else if (t === 'ex') {
      renderExercises(L, el);
    } else {
      el.innerHTML = `<div class="card">${(L.tips || []).map(x => `<p>• ${esc(x)}</p>`).join('') || '<p class="muted">مفيش ملاحظات إضافية.</p>'}</div>
        ${S.done[L.id] ? `<div class="feedback ok">خلصت الدرس ده بنتيجة ${Math.round(S.done[L.id] * 100)}%</div>` : ''}
        <a class="btn rouge" href="#/quiz/${L.id}" style="display:block;text-align:center">اختبار قصير على الدرس (٥ أسئلة)</a>`;
    }
  }

  function renderExercises(L, el) {
    const exs = L.exercises || [];
    if (!exs.length) { el.innerHTML = '<div class="card muted">مفيش تمارين في الدرس ده.</div>'; return; }
    if (lessonState.ex >= exs.length) return renderScore(L, el);
    const i = lessonState.ex, ex = exs[i], ans = lessonState.answers[i];
    let html = `<div class="small muted" style="margin-bottom:6px">تمرين ${i + 1} من ${exs.length}</div>`;
    if (ex.type === 'mcq' || ex.type === 'listen') {
      html += `<div class="ex"><div class="q" ${/[A-Za-z]/.test(ex.q||'')?'dir="auto"':''}>${ex.type === 'listen' ? 'اسمع واختار المعنى الصح' : esc(ex.q)}</div>
        ${ex.type === 'listen' ? `<div style="margin-bottom:10px">${spk(ex.a, ex.audio_text || '')}</div>` : ''}
        ${ex.options.map((o, k) => `<button class="opt ${ans && ans.pick === k ? 'sel' : ''} ${ans && ans.checked ? (k === ex.answer ? 'ok' : (ans.pick === k ? 'bad' : '')) : ''}" data-k="${k}" ${/[A-Za-z]/.test(o)?'dir="auto"':''}>${esc(o)}</button>`).join('')}
        ${ans && ans.checked ? `<div class="feedback ${ans.pick === ex.answer ? 'ok' : 'bad'}">${ans.pick === ex.answer ? 'صح ✓' : 'الصح: ' + esc(ex.options[ex.answer])}${ex.why ? '<br><span class="small">' + esc(ex.why) + '</span>' : ''}</div>
          <button class="btn" id="nextEx" style="margin-top:10px">${i + 1 === exs.length ? 'النتيجة' : 'التالي ←'}</button>` : ''}
      </div>`;
    } else {
      const isTr = ex.type === 'translate';
      html += `<div class="ex"><div class="q">${esc(ex.q)}</div>
        ${ex.hint ? `<div class="small muted" style="margin-bottom:8px">${esc(ex.hint)}</div>` : ''}
        ${isTr ? `<textarea class="txt ltr" id="ansBox" rows="2" placeholder="Écris en français…">${ans ? esc(ans.text || '') : ''}</textarea>`
               : `<input class="txt ltr" id="ansBox" value="${ans ? esc(ans.text || '') : ''}" placeholder="…">`}
        ${ans && ans.checked ? `<div class="feedback ${ans.ok ? 'ok' : 'bad'}">${ans.ok ? 'صح ✓' : 'الصح: ' + esc(ex.answer)}${ex.why ? '<br><span class="small">' + esc(ex.why) + '</span>' : ''}</div>
          <button class="btn" id="nextEx" style="margin-top:10px">${i + 1 === exs.length ? 'النتيجة' : 'التالي ←'}</button>`
        : `<button class="btn rouge" id="checkEx" style="margin-top:10px">تحقق</button>`}
      </div>`;
    }
    el.innerHTML = html;
    $$('.opt', el).forEach(b => b.onclick = () => {
      if (ans && ans.checked) return;
      const k = +b.dataset.k;
      lessonState.answers[i] = { pick: k, checked: false };
      $$('.opt', el).forEach(x => x.classList.toggle('sel', x === b));
      check(L, i, el);
    });
    const chk = $('#checkEx', el);
    if (chk) chk.onclick = () => {
      const txt = ($('#ansBox', el).value || '').trim();
      if (!txt) return toast('اكتب الإجابة الأول');
      lessonState.answers[i] = { text: txt, checked: false };
      check(L, i, el);
    };
    const nx = $('#nextEx', el);
    if (nx) nx.onclick = () => { lessonState.ex++; renderExercises(L, el); };
    if (ex.type === 'listen' && !ans) setTimeout(() => play(ex.a, ex.audio_text), 350);
  }

  function check(L, i, el) {
    const ex = (L.exercises || [])[i], a = lessonState.answers[i];
    if (!a) return;
    if (ex.type === 'mcq' || ex.type === 'listen') {
      a.ok = a.pick === ex.answer;
    } else {
      const good = [ex.answer].concat(ex.alt || []).map(norm);
      a.ok = good.includes(norm(a.text));
    }
    a.checked = true;
    if (!a.ok) {
      S.mistakes.unshift({ l: L.id, q: ex.q || (ex.options ? ex.options[ex.answer] : ''), correct: ex.answer != null && typeof ex.answer === 'number' ? ex.options[ex.answer] : ex.answer, mine: a.text || (ex.options || [])[a.pick], ts: Date.now() });
      S.mistakes = S.mistakes.slice(0, 120);
    }
    save();
    renderExercises(L, el);
  }

  function renderScore(L, el) {
    const exs = L.exercises || [];
    const ok = exs.filter((e, i) => (lessonState.answers[i] || {}).ok).length;
    const pct = Math.round(100 * ok / exs.length);
    const prev = S.done[L.id] || 0;
    S.done[L.id] = Math.max(prev, pct / 100);
    S.certDate = S.certDate || {};
    const _lvDone = (levelById(L.levelId) || {}).lessons || [];
    if (_lvDone.length && _lvDone.every(function (x) { return S.done[x.id]; }) && !S.certDate[L.levelId]) S.certDate[L.levelId] = todayStr();
    if (allLessons().every(function (x) { return S.done[x.id]; }) && !S.certDate.all) S.certDate.all = todayStr();
    S.xp += ok * 5; bumpStreak(); today().lessons++; logAct('l'); S.last = L.id; save();
    const nextL = allLessons().find(x => x.id !== L.id && !S.done[x.id]);
    el.innerHTML = `<div class="card" style="text-align:center">
      <div class="score-ring" style="--p:${pct}%"><span>${pct}%</span></div>
      <h2>${pct >= 80 ? 'ممتاز!' : pct >= 50 ? 'كويس، كمّل' : 'محتاج تعيد الدرس'}</h2>
      <div class="muted small">${ok} صح من ${exs.length} · +${ok * 5} نقطة</div>
      <div class="row" style="gap:8px;margin-top:14px">
        <button class="btn ghost" id="again">أعد التمارين</button>
        <a class="btn rouge" href="${nextL ? '#/lesson/' + nextL.id : '#/home'}">${nextL ? 'الدرس اللي بعده ←' : 'الرئيسية'}</a>
      </div>
    </div>`;
    $('#again').onclick = () => { lessonState = { tab: 'ex', ex: 0, answers: {} }; renderExercises(L, $('#lessonBody')); };
  }

  /* ---------- dictionary ---------- */
  let dictLevel = '';
  function dict(arg, v) {
    const all = allLessons().flatMap(l => (l.vocab || []).map(w => Object.assign({ level: l.levelId, lesson: l.id, lessonTitle: l.title_ar }, w)));
    const q = (arg || '').replace(/_/g, ' ');
    const pool = () => dictLevel ? all.filter(w => w.level === dictLevel) : all;
    const run = (term) => {
      const t = norm(term);
      const base = pool();
      const rows = !t ? base.slice(0, 30) : base.filter(w => norm(w.fr).includes(t) || norm(w.ar).includes(t) || norm(w.ex_fr || '').includes(t));
      return rows.slice(0, 60);
    };
    const rows = run(q);
    const chips = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (lv) {
      return '<button class="pill" data-lv="' + lv + '" style="' + (dictLevel === lv ? 'background:var(--ink);color:#fff;border-color:var(--ink)' : '') + '">' + (lv || 'الكل') + '</button>';
    }).join('');
    v.innerHTML = `
      <h1>القاموس</h1>
      <div class="small muted">${all.length} كلمة وعبارة من كل الدروس</div>
      <input class="txt" id="q" placeholder="دوّر بالعربي أو بالفرنساوي…" value="${esc(q)}" style="margin:10px 0 8px">
      <div class="row" id="lvchips" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">${chips}</div>
      <div id="res">${rows.map(w => `<div class="vocab"><div class="grow">
        <div class="w">${esc(w.fr)} <span class="pos">${esc(w.pos || '')}</span></div>
        <div class="ar">${esc(w.ar)}</div>
        <div class="small muted"><a href="#/lesson/${w.lesson}" style="color:inherit">${w.level} · ${esc(w.lessonTitle)}</a></div>
        <div style="margin-top:4px">${saveBtn(w.lesson, w.fr)}</div>
      </div><div style="display:flex;flex-direction:column;gap:6px">${spk(w.a, w.fr)}${spkSlow(w.a, w.fr)}</div></div>`).join('') || '<p class="muted">مفيش نتايج.</p>'}</div>`;
    const inp = $('#q');
    inp.oninput = () => {
      const r = run(inp.value);
      $('#res').innerHTML = r.map(w => `<div class="vocab"><div class="grow">
        <div class="w">${esc(w.fr)} <span class="pos">${esc(w.pos || '')}</span></div>
        <div class="ar">${esc(w.ar)}</div>
        <div class="small muted"><a href="#/lesson/${w.lesson}" style="color:inherit">${w.level} · ${esc(w.lessonTitle)}</a></div>
        <div style="margin-top:4px">${saveBtn(w.lesson, w.fr)}</div>
      </div><div style="display:flex;flex-direction:column;gap:6px">${spk(w.a, w.fr)}${spkSlow(w.a, w.fr)}</div></div>`).join('') || '<p class="muted">مفيش نتايج.</p>';
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-lv]'), (b) => {
      b.onclick = () => { dictLevel = b.dataset.lv; dict(q.replace(/ /g, '_'), v); };
    });
  }

  /* ---------- grammar index ---------- */
  function grammar(arg, v) {
    const items = allLessons().filter(l => l.grammar && l.grammar.title);
    v.innerHTML = `<h1>القواعد</h1><div class="small muted">${items.length} قاعدة مشروحة بالعربي</div>
      <div class="card" style="margin-top:10px">${items.map(l => `
        <a class="lesson-row" href="#/lesson/${l.id}" data-gtab="1">
          <div class="num">${l.level.id.replace(/[0-9]/g, '')}</div>
          <div class="grow"><div style="font-size:14px;font-weight:600">${esc(l.grammar.title)}</div>
          <div class="small muted">${l.level.id} · ${esc(l.title_ar)}</div></div><div class="small muted">›</div>
        </a>`).join('')}</div>`;
  }

  /* ---------- exams ---------- */
  function exams(arg, v) {
    v.innerHTML = `<h1>الامتحانات</h1>
      <div class="small muted">الطريق الرسمي: DELF للـA1–B2 وDALF للـC1–C2، من Centre international d'études françaises.</div>
      <div class="card" style="margin-top:12px">
        <div class="row between"><h3 style="margin:0">امتحان تجريبي بالوقت</h3><span class="pill gold">١٠ دقايق</span></div>
        <div class="small muted" style="margin:6px 0 10px">١٢ سؤال من منهج المستوى، بيقفل لوحده لما الوقت يخلص، وفي الآخر بتراجع غلطاتك.</div>
        <div class="row" style="gap:6px;flex-wrap:wrap">${D.levels.map(l => `<a class="pill" href="#/mock/${l.id}" style="text-decoration:none;color:inherit">${l.id}${(S.mockBest || {})[l.id] ? ' · ' + S.mockBest[l.id] + '%' : ''}</a>`).join('')}</div>
      </div>
      <div style="margin-top:12px">${D.exams.map(e => `
        <div class="card">
          <div class="row between"><h3 style="margin:0">${esc(e.name)}</h3><span class="pill" style="background:${(levelById(e.level) || {}).color || 'var(--ink)'};color:#fff;border:0">${esc(e.level)}</span></div>
          <div class="small muted" style="margin:6px 0 8px">${esc(e.desc)}</div>
          <table class="g"><tbody>${e.parts.map(p => `<tr><td>${esc(p[0])}</td><td class="ltr">${esc(p[1])}</td></tr>`).join('')}</tbody></table>
          <div class="small" style="margin-top:6px">${esc(e.note)}</div>
        </div>`).join('')}</div>`;
  }

  /* ---------- pronunciation lab ---------- */
  function pron(arg, v) {
    v.innerHTML = `<h1>معمل النطق</h1>
      <div class="small muted">أصوات الفرنساوي اللي بتوجع دماغ العربي — بالصوت والأمثلة.</div>
      <div style="margin-top:12px">${D.pron.map(p => `
        <div class="card">
          <div class="row between"><h3 style="margin:0">${esc(p.title)}</h3><span class="pill gold">${esc(p.ipa)}</span></div>
          <p class="small" style="margin:6px 0">${esc(p.hint)}</p>
          ${(p.examples || []).map(e => `<div class="row" style="align-items:flex-start;margin-top:4px">
            <div class="grow"><span class="fr" style="font-size:15px">${esc(e.fr)}</span><div class="small muted">${esc(e.ar)}</div></div>
            ${spk(e.a, e.fr)}</div>`).join('')}
        </div>`).join('')}</div>`;
  }

  /* ---------- placement test ---------- */
  let testState = null;
  function test(arg, v) {
    const qs = D.placement;
    if (!testState) testState = { i: 0, score: {}, answers: {} };
    if (testState.i >= qs.length) {
      const by = {};
      qs.forEach((q, i) => { const L = q.level; by[L] = by[L] || { ok: 0, n: 0 }; by[L].n++; if (testState.answers[i]) by[L].ok++; });
      let rec = 'A1';
      D.levels.forEach(l => { if (by[l.id] && by[l.id].ok / by[l.id].n >= 0.6) rec = l.id; });
      S.test = rec; save();
      const idx = D.levels.findIndex(l => l.id === rec);
      v.innerHTML = `<div class="card" style="text-align:center">
        <div class="small muted">نتيجة تحديد المستوى</div>
        <div style="font-family:var(--serif);font-size:44px;color:var(--rouge);margin:6px 0">${rec}</div>
        <div class="muted">مستواك المقترح: ${esc(D.levels[idx].name_ar)}</div>
        <div class="small muted" style="margin-top:8px">${esc(D.levels[idx].desc)}</div>
        <a class="btn rouge" href="#/level/${rec}" style="margin-top:14px">ابدأ من ${rec}</a>
        <button class="btn ghost" id="retest" style="margin-top:8px">أعد الاختبار</button>
      </div>`;
      $('#retest').onclick = () => { testState = null; test(null, v); };
      return;
    }
    const q = qs[testState.i];
    v.innerHTML = `<div class="small muted">سؤال ${testState.i + 1} من ${qs.length} · ${esc(q.level)}</div>
      <div class="progress" style="margin:6px 0 14px"><i style="width:${Math.round(100 * testState.i / qs.length)}%"></i></div>
      <div class="ex"><div class="q" dir="auto">${esc(q.q)}</div>
        ${q.options.map((o, k) => `<button class="opt" data-k="${k}" ${/[A-Za-z]/.test(o)?'dir="auto"':''}>${esc(o)}</button>`).join('')}
      </div>`;
    $$('.opt', v).forEach(b => b.onclick = () => {
      testState.answers[testState.i] = +b.dataset.k === q.answer;
      testState.i++; test(null, v);
    });
  }

  /* ---------- review (flashcards) ---------- */
  const DAY = 864e5, STEPS = [0, 1, 3, 7, 16, 35];
  const allWords = () => allLessons().flatMap(l => (l.vocab || []).map(w => Object.assign({}, w, { lesson: l.id, level: l.levelId, lessonTitle: l.title_ar })));
  const ckey = (w) => w.lesson + '|' + w.fr;
  function dueList() {
    const now = Date.now(), words = allWords();
    const due = [], fresh = [];
    words.forEach(w => {
      const c = S.cards[ckey(w)];
      if (!c) fresh.push(w); else if (c.due <= now) due.push(w);
    });
    return { due: due, fresh: fresh, total: words.length, learned: words.length - fresh.length };
  }
  let reviewState = null;
  function review(arg, v) {
    if (!reviewState) {
      const d = dueList();
      reviewState = { i: 0, shown: false, cards: d.due.concat(d.fresh.slice(0, 10)), results: [] };
    }
    const cards = reviewState.cards;
    if (!cards.length) {
      v.innerHTML = '<h1>مراجعة</h1><div class="card"><p>مفيش بطاقات مستحقة دلوقتي. خلّص درس جديد وهتلاقي كلمات تتراجع.</p>' +
        '<a class="btn" href="#/home">رجوع للدروس</a></div>';
      return;
    }
    if (reviewState.i >= cards.length) {
      const ok = reviewState.results.filter(function (r) { return r; }).length;
      v.innerHTML = '<div class="card" style="text-align:center">' +
        '<div class="score-ring" style="--p:' + Math.round(100 * ok / cards.length) + '%"><span>' + ok + '/' + cards.length + '</span></div>' +
        '<h2>خلصت المراجعة</h2><p class="small muted">اللي مش عارفها هيرجعلك تاني بعد شوية، واللي عرفتها هتبعد.</p>' +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/home">الرئيسية</a>' +
        '<button class="btn rouge" id="againRev">مراجعة تانية</button></div></div>';
      document.getElementById('againRev').onclick = function () { reviewState = null; review(null, v); };
      return;
    }
    const w = cards[reviewState.i];
    v.innerHTML = '<div class="small muted">بطاقة ' + (reviewState.i + 1) + ' من ' + cards.length + ' · ' + w.level + '</div>' +
      '<div class="progress" style="margin:6px 0 16px"><i style="width:' + Math.round(100 * reviewState.i / cards.length) + '%"></i></div>' +
      '<div class="card" style="text-align:center;padding:34px 18px;margin-top:5vh;min-height:44vh;display:flex;flex-direction:column;justify-content:center">' +
      '<div style="font-family:var(--serif);font-size:30px;direction:ltr;margin-bottom:6px">' + esc(w.fr) + '</div>' +
      '<div class="small muted">' + esc(w.pos || '') + '</div>' +
      '<div style="margin:12px 0">' + spk(w.a, w.fr) + '</div>' +
      (reviewState.shown
        ? '<div style="font-size:19px;margin-top:10px">' + esc(w.ar) + '</div>' +
          (w.ex_fr ? '<div class="small muted" style="margin-top:8px">' + fr(w.ex_fr) + '<br>' + esc(w.ex_ar || '') + '</div>' : '')
        : '<button class="btn rouge" id="show">اظهر المعنى</button>') +
      '</div>' +
      (reviewState.shown ? '<div class="row" style="gap:8px">' +
        '<button class="btn ghost" data-grade="0">مش عارف</button>' +
        '<button class="btn" data-grade="1">عرفتها</button></div>' : '');
    const sh = document.getElementById('show');
    if (sh) sh.onclick = function () { reviewState.shown = true; review(null, v); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-grade]'), function (b) {
      b.onclick = function () {
        const good = b.dataset.grade === '1';
        const k = ckey(w), prev = S.cards[k] || { b: 0 };
        const box = good ? Math.min(prev.b + 1, STEPS.length - 1) : 0;
        S.cards[k] = { b: box, due: Date.now() + (good ? STEPS[box] * DAY : 10 * 60000) }; today().cards++; logAct('c');
        S.xp = (S.xp || 0) + (good ? 2 : 0);
        reviewState.results.push(good); reviewState.i++; reviewState.shown = false;
        save(); review(null, v);
      };
    });
  }


  /* ---------- stories ---------- */
  function stories(arg, v) {
    const list = D.stories || [];
    v.innerHTML = '<h1>حكايات</h1><p class="small muted">قصة واحدة لكل مستوى. اسمع الفقرة، اقرا الترجمة، وبعدين جاوب أسئلة الفهم.</p>' +
      list.map(function (s) {
        const lv = D.levels.find(function (l) { return l.id === s.level; }) || {};
        return '<a class="card tap" href="#/story/' + s.id + '" style="display:block;text-decoration:none;color:inherit">' +
          '<div class="row between"><span class="pill gold">' + s.level + ' · ' + esc(lv.name_ar || '') + '</span>' +
          '<span class="small muted">' + s.paras.length + ' فقرات · ' + s.questions.length + ' أسئلة</span></div>' +
          '<h3 style="margin:8px 0 2px">' + esc(s.title_ar) + '</h3>' +
          '<div class="muted small">' + fr(s.title_fr) + '</div></a>';
      }).join('');
  }
  let storyState = null;
  function story(arg, v) {
    const s = (D.stories || []).find(function (x) { return x.id === arg; });
    if (!s) { v.innerHTML = '<div class="card">القصة مش موجودة.</div>'; return; }
    if (!storyState || storyState.id !== s.id) storyState = { id: s.id, showAr: true, ans: {} };
    const st = storyState;
    v.innerHTML = '<h1 style="margin-bottom:2px">' + esc(s.title_ar) + '</h1>' +
      '<div class="muted small">' + fr(s.title_fr) + '</div>' +
      '<div class="row between" style="margin:10px 0 10px"><span class="pill gold">' + s.level + '</span>' +
      '<button class="pill" id="tr">' + (st.showAr ? 'اخفي الترجمة' : 'اظهر الترجمة') + '</button></div>' +
      (s.intro_ar ? '<p class="small muted">' + esc(s.intro_ar) + '</p>' : '') +
      s.paras.map(function (p, i) {
        return '<div class="card"><div class="row between"><span class="small muted">الفقرة ' + (i + 1) + '</span>' + spk(p.a, p.fr) + '</div>' +
          '<div style="direction:ltr;text-align:left;font-size:16px;line-height:1.75;margin-top:4px">' + esc(p.fr) + '</div>' +
          (st.showAr ? '<div class="small muted" style="margin-top:8px;line-height:1.8">' + esc(p.ar) + '</div>' : '') + '</div>';
      }).join('') +
      '<h2 style="margin:18px 0 4px">أسئلة الفهم</h2>' +
      s.questions.map(function (q, qi) {
        const chosen = st.ans[qi];
        return '<div class="card"><div style="font-weight:600;margin-bottom:8px">' + (qi + 1) + '. ' + esc(q.q_ar) + '</div>' +
          q.opts.map(function (o, k) {
            let style = 'display:block;width:100%;text-align:left;direction:ltr;margin-bottom:6px';
            let cls = 'btn ghost';
            if (chosen !== undefined && k === q.answer) cls = 'btn';
            const mark = (chosen !== undefined && k === q.answer) ? ' ✓' : (chosen === k ? ' ✗' : '');
            return '<button class="' + cls + '" style="' + style + '" data-q="' + qi + '" data-k="' + k + '">' + esc(o) + mark + '</button>';
          }).join('') + '</div>';
      }).join('') +
      '<div class="row" style="gap:8px;margin-top:6px"><a class="btn ghost" href="#/stories">كل الحكايات</a>' +
      '<button class="btn rouge" id="againStory">من الأول</button></div>';
    document.getElementById('tr').onclick = function () { st.showAr = !st.showAr; story(s.id, v); };
    document.getElementById('againStory').onclick = function () { st.ans = {}; story(s.id, v); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-q]'), function (b) {
      b.onclick = function () { st.ans[+b.dataset.q] = +b.dataset.k; story(s.id, v); };
    });
  }


  /* ---------- mock exam (timed) ---------- */
  function mockPool(levelId) {
    const lv = D.levels.find(function (l) { return l.id === levelId; });
    if (!lv) return [];
    const mcq = [], fill = [];
    lv.lessons.forEach(function (les) {
      (les.exercises || []).forEach(function (e) {
        if (e.type === 'mcq') mcq.push(Object.assign({ lesson: les.title_ar }, e));
        if (e.type === 'fill') fill.push(Object.assign({ lesson: les.title_ar }, e));
      });
    });
    const pick = (arr, n) => arr.slice(0, n);
    return pick(mcq, 8).concat(pick(fill, 4)).map(function (e, i) { return Object.assign({ idx: i }, e); });
  }
  let mockState = null;
  function mock(arg, v) {
    const lv = D.levels.find(function (l) { return l.id === arg; }) || D.levels[0];
    if (!mockState || mockState.level !== lv.id) {
      mockState = { level: lv.id, qs: mockPool(lv.id), i: 0, ans: {}, end: Date.now() + 10 * 60000, done: false, typed: '' };
    }
    const st = mockState;
    if (st.done) {
      const ok = st.qs.filter(function (q, i) { return st.ans[i] === true; }).length;
      const pct = Math.round(100 * ok / st.qs.length);
      const wrong = st.qs.filter(function (q, i) { return st.ans[i] !== true; });
      const best = (S.mockBest || {})[lv.id] || 0;
      if (pct > best) { S.mockBest = S.mockBest || {}; S.mockBest[lv.id] = pct; save(); }
      v.innerHTML = '<div class="card" style="text-align:center">' +
        '<div class="score-ring" style="--p:' + pct + '%"><span>' + ok + '/' + st.qs.length + '</span></div>' +
        '<h2>نتيجة الامتحان التجريبي</h2>' +
        '<p class="small muted">' + lv.id + ' · ' + pct + '% · أحسن نتيجة ليك: ' + Math.max(best, pct) + '%</p></div>' +
        (wrong.length ? '<h3 style="margin:16px 0 8px">راجع اللي غلطت فيه</h3>' + wrong.map(function (q) {
          const right = q.type === 'mcq' ? q.options[q.answer] : q.answer;
          return '<div class="card"><div class="small muted">' + esc(q.lesson || '') + '</div>' +
            '<div style="font-weight:600;margin:4px 0">' + esc(q.q) + '</div>' +
            '<div class="small" style="color:#7A9E7E">الصح: ' + esc(right) + '</div>' +
            (q.why ? '<div class="small muted" style="margin-top:4px">' + esc(q.why) + '</div>' : '') + '</div>';
        }).join('') : '<div class="card"><p>كل الإجابات صح. جرّب مستوى أعلى.</p></div>') +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/exams">الامتحانات</a>' +
        '<button class="btn rouge" id="retryMock">امتحان تاني</button></div>';
      document.getElementById('retryMock').onclick = function () { mockState = null; mock(lv.id, v); };
      return;
    }
    const q = st.qs[st.i];
    const left = Math.max(0, Math.round((st.end - Date.now()) / 1000));
    const mm = Math.floor(left / 60), ss = ('0' + (left % 60)).slice(-2);
    v.innerHTML = '<div class="row between"><span class="pill gold">امتحان تجريبي · ' + lv.id + '</span>' +
      '<span class="pill" id="clock">' + mm + ':' + ss + '</span></div>' +
      '<div class="progress" style="margin:10px 0 14px"><i style="width:' + Math.round(100 * st.i / st.qs.length) + '%"></i></div>' +
      '<div class="card"><div class="small muted" style="margin-bottom:6px">سؤال ' + (st.i + 1) + ' من ' + st.qs.length + '</div>' +
      '<div style="font-weight:600;font-size:16px;line-height:1.6;' + (/[\u0600-\u06FF]/.test(q.q) ? '' : 'direction:ltr;text-align:left') + '">' + esc(q.q) + '</div>' +
      (q.hint ? '<div class="small muted" style="margin-top:6px">' + esc(q.hint) + '</div>' : '') +
      '</div>' +
      (q.type === 'mcq'
        ? q.options.map(function (o, k) {
            return '<button class="btn ghost" style="display:block;width:100%;text-align:left;direction:ltr;margin-bottom:6px" data-opt="' + k + '">' + esc(o) + '</button>';
          }).join('')
        : '<input id="fillIn" class="btn ghost" style="width:100%;direction:ltr;text-align:left;padding:12px 14px" placeholder="اكتب الإجابة بالفرنساوي" value="' + esc(st.typed || '') + '">' +
          '<button class="btn rouge" id="sendFill" style="margin-top:8px;width:100%">التالي</button>') +
      '<button class="btn ghost" id="skipMock" style="margin-top:6px;width:100%">سيبها وكمّل</button>';
    const tick = function () {
      const el = document.getElementById('clock');
      if (!el) return;
      const l = Math.max(0, Math.round((st.end - Date.now()) / 1000));
      el.textContent = Math.floor(l / 60) + ':' + ('0' + (l % 60)).slice(-2);
      if (l <= 0) { st.done = true; if (window.__mockTimer) { clearInterval(window.__mockTimer); window.__mockTimer = null; } mock(lv.id, v); }
    };
    if (!window.__mockTimer) window.__mockTimer = setInterval(tick, 1000);
    const nextQ = function (correct) {
      st.ans[st.i] = correct; st.i++; st.typed = '';
      if (st.i >= st.qs.length) { st.done = true; if (window.__mockTimer) { clearInterval(window.__mockTimer); window.__mockTimer = null; } }
      mock(lv.id, v);
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-opt]'), function (b) {
      b.onclick = function () { nextQ(+b.dataset.opt === q.answer); };
    });
    const send = document.getElementById('sendFill');
    if (send) send.onclick = function () {
      const val = (document.getElementById('fillIn').value || '').trim();
      const okAns = [q.answer].concat(q.alt || []).map(function (x) { return x.toLowerCase().replace(/\s+/g, ' ').trim(); });
      nextQ(okAns.indexOf(val.toLowerCase().replace(/\s+/g, ' ').trim()) >= 0);
    };
    document.getElementById('skipMock').onclick = function () { nextQ(false); };
  }










  /* ---------- offline download ---------- */
  function lessonAudioUrls(L) {
    const urls = [];
    (L.vocab || []).forEach(function (w) { if (w.a) urls.push('audio/' + w.a + '.mp3'); });
    (((L.grammar || {}).examples) || []).forEach(function (e) { if (e.a) urls.push('audio/' + e.a + '.mp3'); });
    (((L.dialogue || {}).lines) || []).forEach(function (l) { if (l.a) urls.push('audio/' + l.a + '.mp3'); });
    (L.exercises || []).forEach(function (e) { if (e.a) urls.push('audio/' + e.a + '.mp3'); });
    return Array.from(new Set(urls));
  }
  function downloadLesson(L, btn) {
    if (!('caches' in window)) { toast('التحميل مش متاح في المتصفح ده'); return; }
    const urls = lessonAudioUrls(L).concat(['data.js', 'app.js', 'style.css', 'index.html']);
    btn.textContent = 'بنزّل… ٠/' + urls.length;
    caches.open('bonjour-media').then(function (c) {
      let done = 0, bad = 0;
      const step = function (u) {
        const guard = new Promise(function (res) { setTimeout(function () { res('slow'); }, 20000); });
        const job = fetch(u, { cache: 'reload' }).then(function (res) {
          if (!res || !res.ok) throw new Error('bad');
          return c.put(u, res);
        }).then(function () { return 'ok'; }).catch(function () { return 'bad'; });
        return Promise.race([job, guard]).then(function (r) {
          if (r !== 'ok') bad++;
          done++;
          if (done % 5 === 0 || done === urls.length) btn.textContent = 'بنزّل… ' + done + '/' + urls.length;
        });
      };
      return urls.reduce(function (p, u) { return p.then(function () { return step(u); }); }, Promise.resolve()).then(function () { return bad; });
    }).then(function (badCount) {
      if (badCount > 0) { btn.textContent = '⤓ جرّب تاني'; toast('نزل ' + (urls.length - badCount) + ' من ' + urls.length + ' ملف — جرّب تاني'); return; }
      S.offline = S.offline || {};
      S.offline[L.id] = lessonAudioUrls(L).length;
      save();
      btn.textContent = 'متاح أوفلاين ✓';
      toast('الدرس اتحمّل — هيفتح من غير نت');
    }).catch(function () { btn.textContent = '⤓ جرّب تاني'; });
  }

  /* ---------- lesson quiz ---------- */
  let quizState = null;
  function quiz(arg, v) {
    const L = lessonById(String(arg || '').split('/')[0]);
    if (!L) { home(null, v); return; }
    const all = allLessons().flatMap(function (l) { return l.vocab || []; });
    if (!quizState || quizState.lesson !== L.id) {
      const src = (L.vocab || []).slice();
      for (let si = src.length - 1; si > 0; si--) { const sj = Math.floor(Math.random() * (si + 1)); const tmp = src[si]; src[si] = src[sj]; src[sj] = tmp; }
      const pool = src.slice(0, 5).map(function (w) {
        const opts = [w.ar];
        let guard = 0;
        while (opts.length < 4 && guard++ < 200) {
          const o = all[Math.floor(Math.random() * all.length)];
          if (o && opts.indexOf(o.ar) < 0) opts.push(o.ar);
        }
        for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
        return { fr: w.fr, a: w.a, ar: w.ar, ex_fr: w.ex_fr, ex_ar: w.ex_ar, opts: opts };
      });
      quizState = { lesson: L.id, qs: pool, i: 0, score: 0, pick: null, done: false, wrong: [] };
    }
    const st = quizState;
    if (!st.qs.length) { v.innerHTML = '<div class="card">الدرس ده مفيهوش كلمات كفاية للاختبار.</div>'; return; }
    if (st.done) {
      const pct = Math.round(100 * st.score / st.qs.length);
      S.quiz = S.quiz || {}; S.quiz[L.id] = Math.max(S.quiz[L.id] || 0, pct); logAct('c', st.score); save();
      v.innerHTML = '<div class="card" style="text-align:center">' +
        '<div class="score-ring" style="--p:' + pct + '%"><span>' + st.score + '/' + st.qs.length + '</span></div>' +
        '<h2>نتيجة اختبار الدرس</h2><p class="small muted">' + esc(L.title_ar) + ' · ' + pct + '%</p></div>' +
        (st.wrong.length ? '<div class="card"><b>راجع دول</b>' + st.wrong.map(function (w) {
          return '<div class="row between" style="margin-top:8px"><div><div style="direction:ltr;text-align:left;font-weight:600">' + esc(w.fr) + '</div><div class="small muted">' + esc(w.ar) + '</div></div>' + spk(w.a, w.fr) + '</div>';
        }).join('') + '</div>' : '<div class="card"><p>كل الإجابات صح.</p></div>') +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/lesson/' + L.id + '/tips">رجوع للدرس</a>' +
        (st.wrong.length ? '<button class="btn" id="retryWrong">اختبر اللي غلطت فيه</button>' : '') +
        '<button class="btn rouge" id="againQuiz">جرّب تاني</button></div>';
      document.getElementById('againQuiz').onclick = function () { quizState = null; quiz(L.id, v); };
      const rw = document.getElementById('retryWrong');
      if (rw) rw.onclick = function () { quizState = { lesson: L.id, qs: st.wrong.slice(), i: 0, score: 0, pick: null, done: false, wrong: [] }; quiz(L.id, v); };
      return;
    }
    const q = st.qs[st.i];
    v.innerHTML = '<div class="row between"><span class="pill gold">اختبار الدرس</span>' +
      '<span class="small muted">' + (st.i + 1) + ' من ' + st.qs.length + '</span></div>' +
      '<div class="progress" style="margin:10px 0 14px"><i style="width:' + Math.round(100 * st.i / st.qs.length) + '%"></i></div>' +
      '<div class="card" style="text-align:center;padding:22px 16px">' +
      '<div class="small muted">معنى الكلمة دي إيه؟</div>' +
      '<div style="font-family:var(--serif);font-size:26px;direction:ltr;margin:8px 0">' + esc(q.fr) + '</div>' +
      spk(q.a, q.fr) + '</div>' +
      q.opts.map(function (o, k) {
        let cls = 'btn ghost';
        if (st.pick !== null) { if (o === q.ar) cls = 'btn'; }
        return '<button class="' + cls + '" style="display:block;width:100%;text-align:right;margin-bottom:6px" data-qo="' + k + '">' + esc(o) + '</button>';
      }).join('') +
      (st.pick !== null ? '<div class="card" style="text-align:right">' +
        '<b style="color:' + (q.opts[st.pick] === q.ar ? 'var(--ok)' : 'var(--bad)') + '">' + (q.opts[st.pick] === q.ar ? 'صح' : 'الإجابة الصح: ' + esc(q.ar)) + '</b>' +
        (q.ex_fr ? '<div style="margin-top:8px"><span class="fr" style="font-size:15px">' + esc(q.ex_fr) + '</span><div class="small muted">' + esc(q.ex_ar || '') + '</div></div>' : '') +
        '<div class="row" style="gap:6px;margin-top:8px">' + spk(q.a, q.fr) + spkSlow(q.a, q.fr) + '</div></div>' : '') +
      (st.pick !== null ? '<button class="btn rouge" id="qNext" style="width:100%">' + (st.i + 1 === st.qs.length ? 'النتيجة' : 'التالي') + '</button>' : '');
    Array.prototype.forEach.call(document.querySelectorAll('[data-qo]'), function (b) {
      b.onclick = function () {
        if (st.pick !== null) return;
        const ok = q.opts[+b.dataset.qo] === q.ar;
        st.pick = +b.dataset.qo;
        if (ok) st.score++; else st.wrong.push(q);
        quiz(L.id, v);
      };
    });
    const nx = document.getElementById('qNext');
    if (nx) nx.onclick = function () { st.i++; st.pick = null; if (st.i >= st.qs.length) st.done = true; quiz(L.id, v); };
  }

  /* ---------- weekly activity ---------- */
  function week(arg, v) {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('en-CA');
      const e = (S.log || {})[key] || { c: 0, l: 0 };
      days.push({ key: key, label: d.toLocaleDateString('ar-EG', { weekday: 'short' }), c: e.c, l: e.l, pts: e.c + e.l * 5 });
    }
    const max = Math.max.apply(null, days.map(function (x) { return x.pts; }).concat([(S.goal || 20)]));
    const totalCards = days.reduce(function (a, x) { return a + x.c; }, 0);
    const totalLessons = days.reduce(function (a, x) { return a + x.l; }, 0);
    v.innerHTML = '<h1>أسبوعك</h1>' +
      '<p class="small muted">آخر ٧ أيام: ' + totalCards + ' بطاقة · ' + totalLessons + ' درس.</p>' +
      '<div class="card"><div style="display:flex;align-items:flex-end;gap:8px;height:170px;justify-content:space-between">' +
      days.map(function (x) {
        const h = Math.round(140 * x.pts / Math.max(1, max));
        return '<div style="flex:1;text-align:center">' +
          '<div class="small muted" style="font-size:10px">' + (x.pts || '') + '</div>' +
          '<div style="height:' + Math.max(4, h) + 'px;background:' + (x.pts >= (S.goal || 20) ? 'var(--rouge,#c0503f)' : 'rgba(22,35,63,.25)') + ';border-radius:6px;margin-top:4px"></div>' +
          '<div class="small muted" style="font-size:10px;margin-top:4px">' + x.label + '</div></div>';
      }).join('') + '</div>' +
      '<div class="small muted" style="margin-top:10px">الخط الأحمر = أي يوم وصلت فيه لهدفك (' + (S.goal || 20) + ').</div></div>' +
      '<div class="card"><div class="row between"><b>الأيام اللي وصلت فيها للهدف</b><span>' + days.filter(function (x) { return x.pts >= (S.goal || 20); }).length + '/7</span></div></div>' +
      '<div class="row" style="gap:8px"><a class="btn ghost" href="#/stats">لوحة تقدمي</a><a class="btn ghost" href="#/review">راجع دلوقتي</a></div>';
  }

  /* ---------- 7-day plan ---------- */
  function plan(arg, v) {
    const nextLesson = allLessons().find(function (l) { return !S.done[l.id]; }) || allLessons()[0];
    const lv = D.levels.find(function (l) { return l.id === nextLesson.levelId; }) || D.levels[0];
    const ls = (lv.lessons || []).filter(function (l) { return !S.done[l.id]; }).slice(0, 7);
    const story = (D.stories || []).find(function (x) { return x.level === lv.id; });
    const startOf = function (i) {
      const d = new Date(); d.setDate(d.getDate() + i);
      return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' });
    };
    if (!ls.length) {
      v.innerHTML = '<h1>خطة ٧ أيام</h1><div class="card"><p>خلصت كل دروس ' + lv.id + ' — مبروك. المستوى اللي بعده مستنيك.</p>' +
        '<a class="btn ghost" href="#/stats" style="display:block;text-align:center">لوحة تقدمي</a></div>';
      return;
    }
    v.innerHTML = '<h1>خطة ٧ أيام</h1>' +
      '<p class="small muted">خطة بسيطة على ' + lv.id + ': درس كل يوم + ١٠ بطاقات مراجعة' + (story ? ' + حكاية المستوى' : '') + '.</p>' +
      ls.map(function (l, i) {
        return '<a class="card tap" href="#/lesson/' + l.id + '" style="display:block;text-decoration:none;color:inherit">' +
          '<div class="row between"><span class="pill">يوم ' + (i + 1) + '</span><span class="small muted">' + startOf(i) + '</span></div>' +
          '<div style="margin-top:6px;font-weight:600">' + esc(l.title_ar) + '</div>' +
          '<div class="small muted">' + fr(l.title_fr) + ' · درس ' + l.n + '</div>' +
          '</a>';
      }).join('') +
      '<div class="card"><div class="row between"><b>كل يوم كمان</b><span class="small muted">١٠ بطاقات</span></div>' +
      '<a class="btn ghost" href="#/review" style="display:block;margin-top:8px;text-align:center">افتح المراجعة</a>' +
      (story ? '<a class="btn ghost" href="#/story/' + story.id + '" style="display:block;margin-top:8px;text-align:center">حكاية ' + lv.id + ': ' + esc(story.title_ar) + '</a>' : '') +
      '</div>' +
      '<div class="small muted">الخطة بتتحدّث لوحدها: اللي تخلصه بيطلع من القايمة، وبياخد مكانه الدرس اللي بعده.</div>';
  }

  /* ---------- level certificate ---------- */
  function levelQuizAvg(levelId) {
    const lv = D.levels.find(function (l) { return l.id === levelId; }) || {};
    const ids = (lv.lessons || []).map(function (l) { return l.id; });
    const vals = ids.map(function (id) { return (S.quiz || {})[id]; }).filter(function (v) { return typeof v === 'number'; });
    if (!vals.length) return null;
    return Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
  }
  function fmtDate(iso) {
    const d = iso ? new Date(iso + 'T12:00:00') : new Date();
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  function certData(lv) {
    const ls = lv.lessons || [];
    const dn = ls.filter(function (x) { return S.done[x.id]; }).length;
    const name = (S.name || 'محمد ماجد').trim();
    const d = new Date();
    return {
      level: lv.id, levelName: lv.name_ar, cefr: lv.cefr || '',
      name: name, lessons: ls.length, done: dn,
      pct: Math.round(100 * dn / Math.max(1, ls.length)),
      quiz: levelQuizAvg(lv.id),
      date: fmtDate(S.certDate && S.certDate[lv.id]),
      iso: d.toISOString().slice(0, 10)
    };
  }
  function drawCert(cd) {
    const W = 1240, H = 1754, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#FAF6EF'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#16233f'; x.lineWidth = 6; x.strokeRect(56, 56, W - 112, H - 112);
    x.lineWidth = 2; x.strokeRect(76, 76, W - 152, H - 152);
    // MM monogram
    const mx = W / 2 - 60, my = 170, ms = 120;
    x.strokeStyle = '#16233f'; x.lineWidth = 3;
    x.beginPath();
    if (x.roundRect) { x.roundRect(mx, my, ms, ms, 26); } else { x.rect(mx, my, ms, ms); }
    x.stroke();
    x.fillStyle = '#16233f'; x.font = '52px Georgia, serif'; x.textAlign = 'center'; x.direction = 'ltr';
    x.fillText('MM', W / 2, my + 78);
    x.font = '26px sans-serif'; x.fillStyle = '#3c4a68'; x.direction = 'ltr';
    x.fillText('Bonjour · Cours de français', W / 2, my + 170);
    x.fillStyle = '#16233f'; x.font = 'bold 62px sans-serif'; x.direction = 'rtl';
    x.fillText('شهادة إتمام', W / 2, my + 290);
    x.font = '30px sans-serif'; x.fillStyle = '#3c4a68';
    x.fillText('تشهد بأن', W / 2, my + 360);
    x.fillStyle = '#16233f'; x.font = 'bold 58px sans-serif';
    x.fillText(cd.name, W / 2, my + 450);
    x.fillStyle = '#3c4a68'; x.font = '32px sans-serif';
    x.fillText(cd.course ? 'أتمّ كورس بونجور الكامل من A1 إلى C2' : ('أتمّ مستوى ' + cd.level + ' — ' + cd.levelName + (cd.cefr ? ' (' + cd.cefr + ')' : '')), W / 2, my + 520);
    x.font = '28px sans-serif';
    x.fillText(cd.lessons + ' درس مكتملة · نسبة الإنجاز ' + cd.pct + '%', W / 2, my + 580);
    if (cd.quiz !== null) x.fillText('متوسط اختبارات الدروس ' + cd.quiz + '%', W / 2, my + 630);
    x.font = '28px sans-serif'; x.fillStyle = '#3c4a68';
    x.fillText('تاريخ الإتمام: ' + cd.date, W / 2, my + 720);
    x.strokeStyle = 'rgba(22,35,63,.25)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(W / 2 - 200, H - 400); x.lineTo(W / 2 + 200, H - 400); x.stroke();
    x.fillStyle = '#16233f'; x.font = 'bold 34px sans-serif';
    x.fillText('محمد ماجد، مالك ومطوّر', W / 2, H - 350);
    x.fillStyle = '#8a90a0'; x.font = '22px sans-serif'; x.direction = 'ltr';
    x.fillText('ENG/ MOHAMED MAGED · OWNER & DEVELOPER', W / 2, H - 312);
    x.font = '24px Georgia, serif'; x.fillStyle = '#c0503f';
    x.fillText('Bonjour', W / 2, H - 240);
    return c;
  }
  function certCourse(v) {
    const all = allLessons();
    const dn = all.filter(function (x) { return S.done[x.id]; }).length;
    const pct = Math.round(100 * dn / Math.max(1, all.length));
    const qs = Object.keys(S.quiz || {}).map(function (k) { return S.quiz[k]; });
    const cd = { course: true, name: (S.name || 'محمد ماجد').trim(), lessons: all.length, done: dn, pct: pct,
      quiz: qs.length ? Math.round(qs.reduce(function (a, b) { return a + b; }, 0) / qs.length) : null,
      date: fmtDate(S.certDate && S.certDate.all) };
    if (dn < all.length) {
      v.innerHTML = '<h1>شهادة الكورس الكامل</h1><div class="card">' +
        '<p>الشهادة دي بتتفتح لما تخلّص الست مستويات كلها (' + all.length + ' درس).</p>' +
        '<div class="progress" style="margin:8px 0"><i style="width:' + pct + '%"></i></div>' +
        '<div class="small muted">' + dn + ' من ' + all.length + ' درس</div>' +
        '<a class="btn ghost" href="#/home" style="display:block;margin-top:12px;text-align:center">كمّل</a></div>';
      return;
    }
    const mm = '<svg viewBox="0 0 64 64" style="width:44px;height:44px"><rect x="1.6" y="1.6" width="60.8" height="60.8" rx="14" fill="none" stroke="currentColor" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="25" letter-spacing="1.5" fill="currentColor">MM</text></svg>';
    v.innerHTML = '<h1>شهادة الكورس الكامل</h1>' +
      '<div id="certSheet" class="card" style="text-align:center;padding:26px 18px;border:2px solid var(--ink)">' +
      '<div class="mm aboutmm" style="margin-bottom:4px">' + mm + '</div>' +
      '<div class="small muted">Bonjour · Cours de français</div>' +
      '<div style="font-family:var(--serif);font-size:22px;margin:10px 0 4px">شهادة إتمام الكورس</div>' +
      '<div class="small muted">تشهد بأن</div>' +
      '<div style="font-size:21px;font-weight:700;margin-top:6px">' + esc(cd.name) + '</div>' +
      '<div class="small muted" style="margin-top:6px">أتمّ كورس بونجور الكامل من A1 إلى C2</div>' +
      '<div class="small muted" style="margin-top:2px">' + cd.lessons + ' درس مكتملة · نسبة الإنجاز <span dir="ltr">' + cd.pct + '%</span></div>' +
      (cd.quiz !== null ? '<div class="small muted">متوسط اختبارات الدروس <span dir="ltr">' + cd.quiz + '%</span></div>' : '') +
      '<div class="small muted" style="margin-top:10px">تاريخ الإتمام: ' + esc(cd.date) + '</div>' +
      '<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:10px">' +
      '<div style="font-weight:700;font-size:14px">محمد ماجد، مالك ومطوّر</div>' +
      '<div class="ownline">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</div></div>' +
      '<div style="font-family:var(--serif);font-size:22px;margin-top:10px">Bonjour</div>' +
      '</div>' +
      '<div class="row" style="gap:8px;margin-top:10px">' +
      '<button class="btn rouge" id="cImg" style="flex:1">حفظ كصورة</button>' +
      '<button class="btn ghost" id="cPdf" style="flex:1">حفظ PDF</button></div>' +
      '<div class="small muted" style="margin-top:10px">شهادة جوه التطبيق ومولّدة من تقدمك الحقيقي. مش شهادة رسمية — الرسمي من DELF/DALF.</div>';
    document.getElementById('cImg').onclick = function () {
      try {
        const c = drawCert(cd);
        const a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = 'Bonjour-C2-certificate.png';
        document.body.appendChild(a); a.click(); a.remove();
        toast('اتحفظت كصورة');
      } catch (e) { toast('الصورة مش متاحة هنا'); }
    };
    document.getElementById('cPdf').onclick = function () {
      document.body.classList.add('print-cert');
      setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('print-cert'); }, 800); }, 120);
    };
  }
  function cert(arg, v) {
    if (arg === 'all') { certCourse(v); return; }
    const lv = D.levels.find(function (l) { return l.id === arg; }) || D.levels[0];
    const cd = certData(lv);
    if (cd.done < cd.lessons || cd.lessons === 0) {
      v.innerHTML = '<h1>شهادة <span dir="ltr">' + lv.id + '</span></h1><div class="card">' +
        '<p>الشهادة بتتفتح لما تخلّص كل دروس ' + lv.id + ' (' + esc(lv.name_ar) + ').</p>' +
        '<div class="progress" style="margin:8px 0"><i style="width:' + cd.pct + '%"></i></div>' +
        '<div class="small muted">' + cd.done + ' من ' + cd.lessons + ' درس</div>' +
        '<a class="btn ghost" href="#/level/' + lv.id + '" style="display:block;margin-top:12px;text-align:center">كمّل المستوى</a></div>';
      return;
    }
    v.innerHTML = '<h1>شهادة <span dir="ltr">' + lv.id + '</span></h1>' +
      '<div id="certSheet" class="card" style="text-align:center;padding:26px 18px;border:2px solid var(--ink)">' +
      '<div class="mm aboutmm" style="margin-bottom:4px"><svg viewBox="0 0 64 64" style="width:44px;height:44px"><rect x="1.6" y="1.6" width="60.8" height="60.8" rx="14" fill="none" stroke="currentColor" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="25" letter-spacing="1.5" fill="currentColor">MM</text></svg></div>' +
      '<div class="small muted">Bonjour · Cours de français</div>' +
      '<div style="font-family:var(--serif);font-size:22px;margin:10px 0 4px">شهادة إتمام</div>' +
      '<div class="small muted">تشهد بأن</div>' +
      '<div style="font-size:21px;font-weight:700;margin-top:6px">' + esc(cd.name) + '</div>' +
      '<div class="small muted" style="margin-top:6px">أتمّ مستوى ' + lv.id + ' — ' + esc(cd.levelName) + (cd.cefr ? ' (' + esc(cd.cefr) + ')' : '') + '</div>' +
      '<div class="small muted" style="margin-top:2px">' + cd.lessons + ' درس مكتملة · نسبة الإنجاز ' + cd.pct + '%</div>' +
      (cd.quiz !== null ? '<div class="small muted">متوسط اختبارات الدروس ' + cd.quiz + '%</div>' : '') +
      '<div class="small muted" style="margin-top:10px">تاريخ الإتمام: ' + esc(cd.date) + '</div>' +
      '<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:10px">' +
      '<div style="font-weight:700;font-size:14px">محمد ماجد، مالك ومطوّر</div>' +
      '<div class="ownline">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</div></div>' +
      '<div style="font-family:var(--serif);font-size:22px;margin-top:10px">Bonjour</div>' +
      '</div>' +
      '<input class="txt" id="certName" placeholder="اسمك على الشهادة" value="' + esc(cd.name) + '" style="margin:10px 0 8px">' +
      '<div class="row" style="gap:8px;margin-bottom:8px">' +
      '<button class="btn rouge" id="certImg" style="flex:1">حفظ كصورة</button>' +
      '<button class="btn ghost" id="certPdf" style="flex:1">حفظ PDF</button></div>' +
      '<div class="row" style="gap:8px">' +
      '<button class="btn ghost" id="certSave" style="flex:1">احفظ الاسم</button>' +
      '<button class="btn ghost" id="certShare" style="flex:1">شارك</button></div>' +
      '<div class="small muted" style="margin-top:10px">الشهادة دي جوه التطبيق وبتتولد من تقدمك الحقيقي. مش شهادة رسمية — الشهادات الرسمية من DELF/DALF.</div>';
    document.getElementById('certSave').onclick = function () {
      S.name = (document.getElementById('certName').value || '').trim().slice(0, 40); save(); toast('اتحفظ'); cert(lv.id, v);
    };
    document.getElementById('certImg').onclick = function () {
      try {
        const c = drawCert(certData(lv));
        const a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = 'Bonjour-' + lv.id + '-certificate.png';
        document.body.appendChild(a); a.click(); a.remove();
        toast('اتحفظت كصورة');
      } catch (e) { toast('الصورة مش متاحة هنا'); }
    };
    document.getElementById('certPdf').onclick = function () {
      document.body.classList.add('print-cert');
      setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('print-cert'); }, 800); }, 120);
    };
    document.getElementById('certShare').onclick = function () {
      const txt = 'خلصت مستوى ' + lv.id + ' (' + lv.levelName + ') في كورس بونجور للفرنساوي\n' + location.origin + location.pathname;
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('اتنسخ'); }).catch(function () { toast(txt); });
      else toast(txt);
    };
  }

  /* ---------- sentence listening ---------- */
  let sentState = null;
  function sentences(arg, v) {
    const pool = [];
    D.levels.forEach(function (lv) {
      (lv.lessons || []).forEach(function (les) {
        ((les.dialogue || {}).lines || []).forEach(function (l) { if (l.a && l.ar) pool.push({ fr: l.fr, ar: l.ar, a: l.a, level: lv.id }); });
        ((les.grammar || {}).examples || []).forEach(function (e) { if (e.a && e.ar) pool.push({ fr: e.fr, ar: e.ar, a: e.a, level: lv.id }); });
      });
    });
    const pick = function () {
      const w = pool[Math.floor(Math.random() * pool.length)];
      const opts = [w];
      let guard = 0;
      while (opts.length < 4 && guard++ < 300) {
        const o = pool[Math.floor(Math.random() * pool.length)];
        if (o.ar !== w.ar && !opts.some(function (x) { return x.ar === o.ar; })) opts.push(o);
      }
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return { w: w, opts: opts };
    };
    if (!sentState || sentState.done) sentState = { i: 0, score: 0, total: 8, round: pick(), answered: null, done: false };
    const st = sentState;
    if (st.i >= st.total) {
      const pct = Math.round(100 * st.score / st.total);
      S.bestSent = Math.max(S.bestSent || 0, st.score); save();
      v.innerHTML = '<div class="card" style="text-align:center">' +
        '<div class="score-ring" style="--p:' + pct + '%"><span>' + st.score + '/' + st.total + '</span></div>' +
        '<h2>خلصت جلسة الجُمل</h2><p class="small muted">أحسن نتيجة: ' + S.bestSent + ' من ' + st.total + '</p>' +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/home">الرئيسية</a>' +
        '<button class="btn rouge" id="againSent">جلسة تانية</button></div></div>';
      document.getElementById('againSent').onclick = function () { sentState = null; sentences(null, v); };
      return;
    }
    const r = st.round;
    v.innerHTML = '<div class="row between"><span class="pill gold">استماع جُمل كاملة</span>' +
      '<span class="small muted">' + (st.i + 1) + ' من ' + st.total + ' · ' + st.score + ' صح</span></div>' +
      '<div class="progress" style="margin:10px 0 16px"><i style="width:' + Math.round(100 * st.i / st.total) + '%"></i></div>' +
      '<div class="card" style="text-align:center;padding:26px 18px">' +
      '<div class="small muted">اسمع الجملة واختار معناها</div>' +
      '<div style="margin:16px 0;display:flex;justify-content:center;align-items:center;gap:10px">' + spk(r.w.a, r.w.fr) + spkSlow(r.w.a, r.w.fr) + '</div>' +
      (st.answered !== null ? '<div style="direction:ltr;font-size:16px;line-height:1.6">' + esc(r.w.fr) + '</div>' +
        '<div class="small muted" style="margin-top:6px">' + esc(r.w.ar) + '</div>' : '<div class="small muted">▶ لو محتاج تسمعها تاني</div>') +
      '</div>' +
      r.opts.map(function (o, k) {
        let cls = 'btn ghost';
        if (st.answered !== null && o.ar === r.w.ar) cls = 'btn';
        return '<button class="' + cls + '" style="display:block;width:100%;text-align:right;margin-bottom:6px" data-sop="' + k + '">' + esc(o.ar) + '</button>';
      }).join('') +
      (st.answered !== null ? '<button class="btn rouge" id="nextSent" style="width:100%;margin-top:6px">التالي</button>' : '');
    Array.prototype.forEach.call(document.querySelectorAll('[data-sop]'), function (b) {
      b.onclick = function () {
        if (st.answered !== null) return;
        const ok = r.opts[+b.dataset.sop].ar === r.w.ar;
        st.answered = ok; if (ok) st.score++;
        S.xp = (S.xp || 0) + (ok ? 1 : 0); save();
        sentences(null, v);
      };
    });
    const nx = document.getElementById('nextSent');
    if (nx) nx.onclick = function () { st.i++; st.answered = null; st.round = pick(); sentences(null, v); };
  }

  /* ---------- mistakes drill ---------- */
  const deacc2 = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  let mistState = { open: -1 };
  function mistakes(arg, v) {
    const list = S.mistakes || [];
    const all = allLessons().flatMap(function (l) { return (l.vocab || []).map(function (w) { return Object.assign({ level: l.levelId }, w); }); });
    const render = function () {
      if (!list.length) {
        v.innerHTML = '<h1>دفتر الأخطاء</h1><div class="card"><p>مفيش أخطاء محفوظة. دفتر الأخطاء بيتعبى من تمرين الكتابة والامتحانات.</p>' +
          '<div class="row" style="gap:8px"><a class="btn ghost" href="#/write">تمرين الكتابة</a><a class="btn ghost" href="#/home">الرئيسية</a></div></div>';
        return;
      }
      v.innerHTML = '<h1>دفتر الأخطاء</h1>' +
        '<p class="small muted">' + (list.length === 1 ? 'غلطة واحدة' : (list.length === 2 ? 'غلطتين' : list.length + ' غلطات')) + '. اكتب الكلمة الصح وتطلع من الدفتر.</p>' +
        list.map(function (m, i) {
          const w = all.find(function (x) { return deacc2(x.fr) === deacc2(m.correct); }) || {};
          const open = mistState.open === i;
          return '<div class="card"><div class="row between"><div class="grow">' +
            '<div class="small">' + esc(m.q || '') + '</div>' +
            '<div class="small"><span style="color:var(--bad)">' + esc(m.mine || '—') + '</span> → <b style="direction:ltr;display:inline-block">' + esc(m.correct || '') + '</b></div>' +
            '</div>' + (w.a ? spk(w.a, m.correct) : '') + '</div>' +
            (open
              ? '<input class="txt" id="mIn' + i + '" placeholder="اكتب الصح…" style="direction:ltr;text-align:left;margin-top:8px">' +
                '<button class="btn rouge" data-mok="' + i + '" style="width:100%;margin-top:6px">صحّح</button>'
              : '<button class="btn ghost sm" data-mtry="' + i + '" style="margin-top:8px">جرّب تاني</button>') +
            '</div>';
        }).join('') +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/write">تمرين الكتابة</a>' +
        '<button class="btn ghost" id="clearMist">امسح الدفتر</button></div>';
      Array.prototype.forEach.call(document.querySelectorAll('[data-mtry]'), function (b) {
        b.onclick = function () { mistState.open = +b.dataset.mtry; render(); };
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-mok]'), function (b) {
        b.onclick = function () {
          const i = +b.dataset.mok;
          const val = (document.getElementById('mIn' + i).value || '');
          if (deacc2(val) === deacc2(list[i].correct)) {
            S.mistakes.splice(i, 1); mistState.open = -1; save(); toast('طلع من الدفتر ✓');
          } else toast('لسه مش مظبوطة، جرّب تاني');
          render();
        };
      });
      document.getElementById('clearMist').onclick = function () {
        if (confirm('هتمسح دفتر الأخطاء كله؟')) { S.mistakes = []; save(); render(); }
      };
    };
    render();
  }

  /* ---------- writing practice ---------- */
  const deacc = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  let writeState = null;
  function write(arg, v) {
    const all = allLessons().flatMap(function (l) { return (l.vocab || []).map(function (w) { return Object.assign({ level: l.levelId, lesson: l.id }, w); }); });
    const pick = function () { return all[Math.floor(Math.random() * all.length)]; };
    if (!writeState || writeState.done) writeState = { i: 0, score: 0, total: 10, cur: pick(), checked: null, mine: '', done: false };
    const st = writeState;
    if (st.i >= st.total) {
      const pct = Math.round(100 * st.score / st.total);
      S.bestWrite = Math.max(S.bestWrite || 0, st.score); logAct('c', st.score); save();
      v.innerHTML = '<div class="card" style="text-align:center">' +
        '<div class="score-ring" style="--p:' + pct + '%"><span>' + st.score + '/' + st.total + '</span></div>' +
        '<h2>خلصت تمرين الكتابة</h2><p class="small muted">أحسن نتيجة: ' + S.bestWrite + ' من ' + st.total + '</p>' +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/me">دفتر الأخطاء</a>' +
        '<button class="btn rouge" id="againWrite">تمرين تاني</button></div></div>';
      document.getElementById('againWrite').onclick = function () { writeState = null; write(null, v); };
      return;
    }
    const w = st.cur;
    v.innerHTML = '<div class="row between"><span class="pill gold">تمرين الكتابة</span>' +
      '<span class="small muted">' + (st.i + 1) + ' من ' + st.total + ' · ' + st.score + ' صح</span></div>' +
      '<div class="progress" style="margin:10px 0 16px"><i style="width:' + Math.round(100 * st.i / st.total) + '%"></i></div>' +
      '<div class="card" style="text-align:center;padding:24px 18px">' +
      '<div class="small muted">اكتب الكلمة بالفرنساوي</div>' +
      '<div style="font-size:20px;margin-top:10px;font-weight:600">' + esc(w.ar) + '</div>' +
      '<div style="margin-top:10px;display:flex;justify-content:center;gap:10px">' + spk(w.a, w.fr) + spkSlow(w.a, w.fr) + '</div>' +
      '<div class="small muted" style="margin-top:6px">' + esc(w.pos || '') + ' · ' + w.level + '</div></div>' +
      '<input class="txt" id="wIn" placeholder="اكتب هنا…" style="direction:ltr;text-align:left" value="' + esc(st.mine || '') + '" ' + (st.checked !== null ? 'disabled' : '') + '>' +
      (st.checked === null
        ? '<button class="btn rouge" id="wCheck" style="width:100%;margin-top:8px">صحّح</button>'
        : '<div class="card" style="margin-top:8px;text-align:center">' +
            (st.checked ? '<div style="color:#7A9E7E;font-weight:600">صح ✓</div>' : '<div style="color:var(--bad);font-weight:600">غلط</div>') +
            '<div style="direction:ltr;font-family:var(--serif);font-size:22px;margin-top:6px">' + esc(w.fr) + '</div>' +
            (w.ex_fr ? '<div class="small muted" style="margin-top:6px;direction:ltr">' + esc(w.ex_fr) + '</div><div class="small muted">' + esc(w.ex_ar || '') + '</div>' : '') +
          '</div>' +
          '<button class="btn rouge" id="wNext" style="width:100%;margin-top:8px">التالي</button>');
    const inp = document.getElementById('wIn');
    if (inp && st.checked === null) inp.oninput = function () { st.mine = inp.value; };
    const ck = document.getElementById('wCheck');
    if (ck) ck.onclick = function () {
      const mine = (document.getElementById('wIn').value || '');
      const ok = deacc(mine) === deacc(w.fr);
      st.checked = ok; st.mine = mine;
      if (ok) st.score++;
      else { S.mistakes = S.mistakes || []; S.mistakes.unshift({ q: w.ar, mine: mine, correct: w.fr }); S.mistakes = S.mistakes.slice(0, 60); }
      save(); write(null, v);
    };
    const nx = document.getElementById('wNext');
    if (nx) nx.onclick = function () { st.i++; st.checked = null; st.mine = ''; st.cur = pick(); write(null, v); };
  }

  /* ---------- listening game ---------- */
  let listenState = null;
  function listen(arg, v) {
    const all = allLessons().flatMap(function (l) { return (l.vocab || []).map(function (w) { return Object.assign({ level: l.levelId, lesson: l.id }, w); }); });
    const pickWord = function () {
      const w = all[Math.floor(Math.random() * all.length)];
      const opts = [w];
      let guard = 0;
      while (opts.length < 4 && guard++ < 200) {
        const o = all[Math.floor(Math.random() * all.length)];
        if (o.ar !== w.ar && !opts.some(function (x) { return x.ar === o.ar; })) opts.push(o);
      }
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return { w: w, opts: opts };
    };
    if (!listenState || listenState.done) {
      listenState = { i: 0, score: 0, round: pickWord(), answered: null, total: 10, done: false };
    }
    const st = listenState;
    if (st.i >= st.total) {
      const pct = Math.round(100 * st.score / st.total);
      const best = Math.max(S.bestListen || 0, st.score);
      S.bestListen = best; save();
      v.innerHTML = '<div class="card" style="text-align:center">' +
        '<div class="score-ring" style="--p:' + pct + '%"><span>' + st.score + '/' + st.total + '</span></div>' +
        '<h2>خلصت الجولة</h2><p class="small muted">أحسن نتيجة ليك: ' + best + ' من ' + st.total + '</p>' +
        '<div class="row" style="gap:8px"><a class="btn ghost" href="#/home">الرئيسية</a>' +
        '<button class="btn rouge" id="againListen">جولة تانية</button></div></div>';
      document.getElementById('againListen').onclick = function () { listenState = null; listen(null, v); };
      return;
    }
    const r = st.round;
    v.innerHTML = '<div class="row between"><span class="pill gold">لعبة الاستماع</span>' +
      '<span class="small muted">' + (st.i + 1) + ' من ' + st.total + ' · ' + st.score + ' صح</span></div>' +
      '<div class="progress" style="margin:10px 0 16px"><i style="width:' + Math.round(100 * st.i / st.total) + '%"></i></div>' +
      '<div class="card" style="text-align:center;padding:26px 18px">' +
      '<div class="small muted">اسمع الكلمة واختار معناها</div>' +
      '<div style="margin:16px 0;display:flex;justify-content:center;align-items:center;gap:10px">' + spk(r.w.a, r.w.fr) + spkSlow(r.w.a, r.w.fr) + '</div>' +
      (st.answered !== null
        ? '<div style="font-family:var(--serif);font-size:24px;direction:ltr">' + esc(r.w.fr) + '</div><div class="small muted" style="margin-top:4px">' + esc(r.w.ar) + '</div>'
        : '<div class="small muted">اضغط ▶ لو محتاج تسمعها تاني</div>') +
      '</div>' +
      r.opts.map(function (o, k) {
        let cls = 'btn ghost';
        if (st.answered !== null) { if (o.ar === r.w.ar) cls = 'btn'; }
        return '<button class="' + cls + '" style="display:block;width:100%;text-align:right;margin-bottom:6px" data-lop="' + k + '">' + esc(o.ar) + '</button>';
      }).join('') +
      (st.answered !== null ? '<button class="btn rouge" id="nextListen" style="width:100%;margin-top:6px">التالي</button>' : '');
    Array.prototype.forEach.call(document.querySelectorAll('[data-lop]'), function (b) {
      b.onclick = function () {
        if (st.answered !== null) return;
        const ok = r.opts[+b.dataset.lop].ar === r.w.ar;
        st.answered = ok; if (ok) st.score++;
        S.xp = (S.xp || 0) + (ok ? 1 : 0); save();
        listen(null, v);
      };
    });
    const nx = document.getElementById('nextListen');
    if (nx) nx.onclick = function () { st.i++; st.answered = null; st.round = pickWord(); listen(null, v); };
  }

  /* ---------- progress dashboard ---------- */
  function stats(arg, v) {
    const done = totalDone(), total = allLessons().length;
    const d = dueList();
    const learned = d.learned, words = d.total;
    const boxes = [0, 0, 0, 0, 0, 0];
    Object.keys(S.cards || {}).forEach(function (k) { const b = (S.cards[k] || {}).b || 0; boxes[Math.max(0, Math.min(5, b))]++; });
    const weak = [];
    Object.keys(S.cards || {}).forEach(function (k) {
      const c = S.cards[k] || {};
      if ((c.b || 0) === 0) {
        const parts = k.split('|');
        const les = allLessons().find(function (l) { return l.id === parts[0]; });
        const w = les && (les.vocab || []).find(function (x) { return x.fr === parts[1]; });
        if (w && les) weak.push({ fr: w.fr, ar: w.ar, a: w.a, level: les.levelId });
      }
    });
    const bar = function (pct, color) {
      return '<div class="progress" style="margin:6px 0 0"><i style="width:' + pct + '%;' + (color ? 'background:' + color : '') + '"></i></div>';
    };
    const td = today();
    v.innerHTML = '<h1>تقدمي</h1>' +
      '<div class="card"><div class="row between"><h3 style="margin:0">هدف النهاردة</h3><span class="small muted">' + td.cards + ' بطاقة · ' + td.lessons + ' درس</span></div>' +
      '<div class="progress" style="margin-top:8px"><i style="width:' + Math.min(100, Math.round(100 * (td.cards + td.lessons * 5) / (S.goal || 20))) + '%"></i></div>' +
      '<div class="small muted" style="margin-top:6px">الهدف: ' + (S.goal || 20) + ' · فاضل ' + goalLeft() + '</div></div>' +
      '<div class="card" style="display:flex;justify-content:space-between;text-align:center">' +
      '<div class="stat"><b>' + S.xp + '</b><span>نقطة</span></div>' +
      '<div class="stat"><b>' + (S.streak.n || 0) + '</b><span>يوم متواصل</span></div>' +
      '<div class="stat"><b>' + learned + '</b><span>كلمة محفوظة</span></div>' +
      '<div class="stat"><b>' + done + '</b><span>درس مخلص</span></div></div>' +
      '<div class="card"><div class="row between"><h3 style="margin:0">المنهج</h3><span class="small muted">' + done + ' من ' + total + ' درس</span></div>' +
      bar(Math.round(100 * done / total)) +
      D.levels.map(function (l) {
        const ls = l.lessons || [];
        const dn = ls.filter(function (x) { return S.done[x.id]; }).length;
        return '<div style="margin-top:12px"><div class="row between"><span class="small"><a href="#/cert/' + l.id + '" style="color:inherit">' + l.id + ' · ' + esc(l.name_ar) + (dn === ls.length && ls.length ? ' · شهادة' : '') + '</a></span>' +
          '<span class="small muted">' + dn + '/' + ls.length + '</span></div>' + bar(Math.round(100 * dn / Math.max(1, ls.length)), l.color) + '</div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="row between"><h3 style="margin:0">الكلمات</h3><span class="small muted">' + learned + ' من ' + words + '</span></div>' +
      bar(Math.round(100 * learned / Math.max(1, words))) +
      '<div style="margin-top:12px">' + boxes.map(function (n, i) {
        const labels = ['لسه بتتعلم', 'بعد يوم', 'بعد ٣ أيام', 'بعد أسبوع', 'بعد ١٦ يوم', 'ماستر'];
        return '<div class="row between" style="margin-top:6px"><span class="small">' + labels[i] + '</span><span class="small muted">' + n + '</span></div>' +
          '<div class="progress" style="margin-top:4px"><i style="width:' + Math.round(100 * n / Math.max(1, learned)) + '%"></i></div>';
      }).join('') + '</div>' +
      '<a class="btn ghost" href="#/week" style="display:block;margin-top:12px;text-align:center">أسبوعك</a>' +
      '<a class="btn ghost" href="#/review" style="display:block;margin-top:12px;text-align:center">راجع النهاردة (' + (d.due.length + Math.min(d.fresh.length, 10)) + ')</a></div>' +
      ((S.mockBest && Object.keys(S.mockBest).length) ? '<div class="card"><h3 style="margin:0 0 8px">امتحانات تجريبية</h3>' +
        Object.keys(S.mockBest).sort().map(function (k) {
          return '<div class="row between" style="margin-top:6px"><span class="small">' + k + '</span><span class="small muted">' + S.mockBest[k] + '%</span></div>' +
            '<div class="progress" style="margin-top:4px"><i style="width:' + S.mockBest[k] + '%"></i></div>';
        }).join('') + '</div>' : '') +
      (weak.length ? '<div class="card"><div class="row between"><h3 style="margin:0">أصعب الكلمات عندك</h3><span class="small muted">' + weak.length + '</span></div>' +
        weak.slice(0, 12).map(function (w) {
          return '<div class="row between" style="margin-top:10px"><div><div style="direction:ltr;text-align:left;font-weight:600">' + esc(w.fr) + '</div>' +
            '<div class="small muted">' + esc(w.ar) + '</div></div>' + spk(w.a, w.fr) + '</div>';
        }).join('') +
        (weak.length > 12 ? '<div class="small muted" style="margin-top:8px">و' + (weak.length - 12) + ' كلمة كمان في المراجعة</div>' : '') +
        '<a class="btn ghost" href="#/review" style="display:block;margin-top:10px;text-align:center">راجعهم</a></div>' : '');
  }

  /* ---------- me ---------- */
  function me(arg, v) {
    const done = totalDone(), total = allLessons().length;
    v.innerHTML = `<h1>أنا</h1>
      <a class="card tap" href="#/stats" style="display:block;text-decoration:none;color:inherit">
        <div class="row between"><b>لوحة تقدمي</b><span class="small muted">التفاصيل →</span></div>
        <div class="small muted" style="margin-top:4px">المنهج والكلمات والامتحانات وأصعب الكلمات عندك</div>
      </a>
      <div class="grid2" style="margin:10px 0 14px">
        <div class="stat"><b>${done}</b><span>درس خلصته</span></div>
        <div class="stat"><b>${S.streak.n || 0}</b><span>يوم متواصل</span></div>
        <div class="stat"><b>${S.xp || 0}</b><span>نقطة</span></div>
        <div class="stat"><b>${S.test || '—'}</b><span>مستواك</span></div>
      </div>
      <div class="card">
        <div class="row between"><h3 style="margin:0"><a href="#/mistakes" style="color:inherit;text-decoration:none">دفتر الأخطاء →</a></h3><span class="small muted">${S.mistakes.length}</span></div>
        ${S.mistakes.length ? S.mistakes.slice(0, 8).map(m => `<div class="vocab"><div class="grow">
            <div class="small">${esc(m.q || '')}</div>
            <div class="small"><span style="color:var(--bad)">${esc(m.mine || '')}</span> → <b>${esc(m.correct || '')}</b></div>
          </div></div>`).join('') : '<div class="small muted">مفيش أخطاء محفوظة. لسه بدري.</div>'}
      </div>
      <div class="card">
        <div class="row between"><span>هدف النهاردة</span><span class="small muted">${today().cards} بطاقة · ${today().lessons} درس</span></div>
        <div class="row" style="gap:6px;margin-top:8px">
          ${[10, 20, 40].map(g => `<button class="btn sm ${(S.goal || 20) === g ? 'rouge' : 'ghost'}" data-goal="${g}">${g}</button>`).join('')}
        </div>
        <div class="small muted" style="margin-top:6px">كل درس = ٥ بطاقات. الهدف اليومي هو اللي بيحافظ على السلسلة.</div>
      </div>
      <div class="card">
        <div class="row between"><span>دروس متاحة أوفلاين</span><span class="small muted">${Object.keys(S.offline || {}).length}</span></div>
        ${Object.keys(S.offline || {}).length ? '<button class="btn sm ghost" id="clrOff" style="margin-top:8px">امسح كل الدروس المحملة</button>' : ''}
        ${Object.keys(S.offline || {}).length ? Object.keys(S.offline).map(function (id) {
          const L2 = lessonById(id); if (!L2) return '';
          return '<div class="row between" style="margin-top:8px"><span class="small">' + esc(L2.title_ar) + ' · ' + L2.level.id + '</span>' +
            '<button class="btn sm ghost" data-rmoff="' + id + '">امسح</button></div>';
        }).join('') : '<div class="small muted" style="margin-top:6px">افتح أي درس واضغط «نزّل الدرس للأوفلاين» عشان يشتغل من غير نت.</div>'}
      </div>
      <a class="card tap" href="#/mywords" style="display:block;text-decoration:none;color:inherit">
        <div class="row between"><b>كلماتي المحفوظة</b><span class="small muted">${Object.keys(S.cards || {}).length} →</span></div>
        <div class="small muted" style="margin-top:4px">كل الكلمات اللي حفظتها وموعد مراجعة كل واحدة</div>
      </a>
      <div class="card">
        <div class="row between"><span>حجم الخط</span><span class="small muted">${['عادي', 'كبير', 'أكبر'][S.fs || 0]}</span></div>
        <div class="row" style="gap:6px;margin-top:8px">
          ${[0, 1, 2].map(function (f) { return '<button class="btn sm ' + ((S.fs || 0) === f ? 'rouge' : 'ghost') + '" data-fs="' + f + '">' + ['أ', 'أ+', 'أ++'][f] + '</button>'; }).join('')}
        </div>
      </div>
      <div class="card">
        <div class="row between"><span>نسخة احتياطية من تقدمك</span><span class="small muted">ملف على جهازك</span></div>
        <div class="row" style="gap:8px;margin-top:8px">
          <button class="btn sm ghost" id="bkOut" style="flex:1">نزّل نسخة</button>
          <button class="btn sm ghost" id="bkIn" style="flex:1">استرجع من ملف</button>
        </div>
        <input type="file" id="bkFile" accept="application/json,.json" class="hidden">
        <details style="margin-top:8px"><summary class="small muted">أو انسخ النص واسترجع بيه</summary>
          <textarea id="bkText" class="note" rows="4" placeholder="الصق النسخة الاحتياطية هنا"></textarea>
          <div class="row" style="gap:8px;margin-top:6px">
            <button class="btn sm ghost" id="bkCopy" style="flex:1">انسخ نسخة</button>
            <button class="btn sm ghost" id="bkPaste" style="flex:1">استرجع من النص</button>
          </div>
        </details>
      </div>
      <div class="card">
        <div class="row between"><span>ثبّت التطبيق على الشاشة</span>
          <button class="btn sm ghost" id="installBtn">تثبيت</button></div>
        <div class="small muted" style="margin-top:6px">لو الزرار مش شغال، من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».</div>
      </div>
      <div class="card">
        <div class="row between"><span>الوضع الليلي</span>
          <button class="btn sm ${S.dark ? 'rouge' : 'ghost'}" id="dark">${S.dark ? 'مفعّل' : 'مقفول'}</button></div>
        <div class="row between" style="margin-top:10px"><span>تصفير التقدّم</span>
          <button class="btn sm ghost" id="reset">امسح</button></div>
      </div>
      <div class="card">
        <h3>عن التطبيق</h3>
        <p class="small muted">بونجور — كورس الفرنساوي من الصفر للاحتراف (A1 → C2). ${total} درس، صوت لكل كلمة، وتمارين تصحح لوحدها.</p>
        <p class="small muted">محمد ماجد، مالك ومطوّر.</p>
        <svg class="mm aboutmm" viewBox="0 0 64 64" aria-hidden="true"><rect x="1.6" y="1.6" width="60.8" height="60.8" rx="14" fill="none" stroke="currentColor" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="25" letter-spacing="1.5" fill="currentColor">MM</text></svg>
        <p class="ownline">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</p>
        <p class="small muted">الإصدار ${D.app.version} · ${esc(D.app.date)}</p>
        ${D.app.apk ? `<a class="btn ghost sm" href="${D.app.apk}" style="margin-top:8px">تحميل APK (أندرويد)</a>` : ``}
      </div>`;
    Array.prototype.forEach.call(document.querySelectorAll('[data-rmoff]'), (b) => {
      b.onclick = () => { delete S.offline[b.dataset.rmoff]; save(); me(null, v); };
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-goal]'), (b) => {
      b.onclick = () => { S.goal = +b.dataset.goal; save(); me(null, v); };
    });
    $('#dark').onclick = () => { S.dark = !S.dark; save(); document.body.classList.toggle('dark', S.dark); me(null, v); };
    $('#reset').onclick = () => { if (confirm('هتمسح كل التقدّم؟')) { S = blank(); save(); document.body.classList.remove('dark'); applyFs(); me(null, v); } };
    $$('[data-fs]', v).forEach(function (b) { b.onclick = function () { S.fs = +b.dataset.fs; save(); applyFs(); me(null, v); }; });
    const ib = $('#installBtn');
    if (ib) {
      if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) { ib.textContent = 'متثبّت ✓'; ib.disabled = true; }
      ib.onclick = function () { if (installEvt) { installEvt.prompt(); installEvt = null; } else toast('من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»'); };
    }
    const bo = $('#bkOut'), bi = $('#bkIn'), bf = $('#bkFile'), bt = $('#bkText'), bp = $('#bkPaste'), bc = $('#bkCopy'), co = $('#clrOff');
    if (bo) bo.onclick = function () { exportBackup(); };
    if (bi) bi.onclick = function () { bf.click(); };
    if (bf) bf.onchange = function () { const f = bf.files && bf.files[0]; if (!f) return; const r = new FileReader(); r.onload = function () { importBackup(String(r.result || '')); }; r.readAsText(f); };
    if (bc) bc.onclick = function () { const t = exportBackup(); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('اتنسخت — احفظها في مكان آمن'); }).catch(function () { bt.value = t; }); else bt.value = t; };
    if (bp) bp.onclick = function () { importBackup(bt.value || ''); };
    if (co) co.onclick = function () { if (!confirm('هتمسح كل الدروس المحملة؟')) return; S.offline = {}; save(); if ('caches' in window) caches.delete('bonjour-media').catch(function () {}); toast('اتمسحوا'); me(null, v); };
  }


  /* ---------- font size ---------- */
  function applyFs() {
    const z = [1, 1.1, 1.22][S.fs || 0];
    const a = document.getElementById('app');
    if (a) a.style.zoom = z;
  }

  /* ---------- install prompt ---------- */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); installEvt = e;
  });

  /* ---------- global search ---------- */
  let searchQ = '';
  function search(arg, v) {
    const q = String(arg || searchQ || '').replace(/_/g, ' ');
    searchQ = q;
    const t = norm(q);
    const lessons = t ? allLessons().filter(function (l) {
      return norm(l.title_ar).includes(t) || norm(l.title_fr).includes(t) || (l.goals || []).some(function (g) { return norm(g).includes(t); });
    }).slice(0, 12) : [];
    const words = t ? allLessons().flatMap(function (l) {
      return (l.vocab || []).map(function (w) { return { w: w, l: l }; });
    }).filter(function (x) { return norm(x.w.fr).includes(t) || norm(x.w.ar).includes(t); }).slice(0, 25) : [];
    const stories = t ? (D.stories || []).filter(function (s) {
      return norm(s.title_ar || '').includes(t) || norm(s.title_fr || '').includes(t);
    }).slice(0, 6) : [];
    const none = t && !lessons.length && !words.length && !stories.length;
    v.innerHTML = '<h1>بحث</h1>' +
      '<div class="card"><input id="sq" class="note" type="search" placeholder="كلمة عربي أو فرنساوي، أو اسم درس" value="' + esc(q) + '" autocomplete="off" style="padding:12px"></div>' +
      (!t ? '<div class="card"><p class="small muted">اكتب حاجة وانا هدوّر في الدروس والكلمات والقصص كلها.</p></div>' : '') +
      (lessons.length ? '<div class="card"><b>دروس</b>' + lessons.map(function (l) {
        return '<a class="lesson-row" href="#/lesson/' + l.id + '"><div class="num">' + l.n + '</div><div class="grow">' +
          '<div style="font-weight:600;font-size:14px">' + esc(l.title_ar) + '</div>' +
          '<div class="small muted">' + l.levelId + ' · ' + esc(l.title_fr) + '</div></div></a>';
      }).join('') + '</div>' : '') +
      (words.length ? '<div class="card"><b>كلمات</b>' + words.map(function (x) {
        return '<div class="vocab"><div class="grow"><div class="w">' + esc(x.w.fr) + '</div>' +
          '<div class="ar">' + esc(x.w.ar) + '</div>' +
          '<div class="small muted">' + esc(x.l.title_ar) + ' · ' + x.l.levelId + '</div></div>' +
          spk(x.w.a, x.w.fr) + saveBtn(x.l.id, x.w.fr) + '</div>';
      }).join('') + '</div>' : '') +
      (stories.length ? '<div class="card"><b>قصص</b>' + stories.map(function (s) {
        return '<a class="lesson-row" href="#/story/' + esc(s.id || '') + '"><div class="grow">' +
          '<div style="font-weight:600">' + esc(s.title_ar || '') + '</div>' +
          '<div class="small muted">' + esc(s.title_fr || '') + '</div></div></a>';
      }).join('') + '</div>' : '') +
      (none ? '<div class="card"><p class="small muted">مفيش نتائج لـ «' + esc(q) + '». جرّب كلمة أقصر أو من غير تشكيل.</p></div>' : '');
    const inp = document.getElementById('sq');
    if (inp) {
      inp.oninput = function () {
        searchQ = inp.value;
        clearTimeout(inp._h);
        inp._h = setTimeout(function () { location.hash = '#/search/' + encodeURIComponent(inp.value); }, 350);
      };
    }
  }

  /* ---------- my saved words ---------- */
  function mywords(arg, v) {
    const keys = Object.keys(S.cards || {});
    const now = Date.now();
    const rows = keys.map(function (k) {
      const p = k.split('|');
      const L = lessonById(p[0]);
      const w = L ? (L.vocab || []).find(function (x) { return x.fr === p[1]; }) : null;
      return { k: k, L: L, w: w, fr: p[1], due: (S.cards[k] && S.cards[k].due) || 0 };
    }).sort(function (a, b) { return a.due - b.due; });
    const dueN = rows.filter(function (r) { return r.due <= now; }).length;
    v.innerHTML = '<h1>كلماتي</h1>' +
      '<p class="small muted">' + rows.length + ' كلمة محفوظة · ' + dueN + ' مستحقة للمراجعة دلوقتي.</p>' +
      (rows.length ? '<div class="card">' + rows.map(function (r) {
        const d = new Date(r.due || now);
        return '<div class="vocab"><div class="grow"><div class="w">' + esc(r.fr) + '</div>' +
          '<div class="ar">' + esc(r.w ? r.w.ar : '') + '</div>' +
          '<div class="small muted">' + (r.L ? esc(r.L.title_ar) + ' · ' + r.L.levelId : '') +
          ' · مراجعة ' + d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + '</div></div>' +
          spk(r.w ? r.w.a : '', r.fr) +
          '<button class="btn sm ghost" data-unword="' + esc(r.k) + '">امسح</button></div>';
      }).join('') + '</div>' : '<div class="card"><p class="small muted">لسه مفيش كلمات محفوظة. من أي درس اضغط «+ احفظ» جنب الكلمة وهتلاقيها هنا.</p><a class="btn" href="#/home">يلا نبدأ</a></div>') +
      (rows.length ? '<a class="btn rouge" href="#/review" style="display:block;text-align:center">راجع المستحق</a>' : '');
    $$('[data-unword]', v).forEach(function (b) {
      b.onclick = function () { delete S.cards[b.dataset.unword]; save(); mywords(arg, v); };
    });
  }

  /* ---------- offline: whole level ---------- */
  function downloadLevel(l, btn) {
    if (!('caches' in window)) { toast('التحميل مش متاح في المتصفح ده'); return; }
    const lessons = (l.lessons || []).slice();
    const urls = [];
    lessons.forEach(function (x) { lessonAudioUrls(x).forEach(function (u) { if (urls.indexOf(u) < 0) urls.push(u); }); });
    ['data.js', 'app.js', 'style.css', 'index.html'].forEach(function (u) { if (urls.indexOf(u) < 0) urls.push(u); });
    btn.textContent = 'بنزّل… 0/' + urls.length;
    caches.open('bonjour-media').then(function (c) {
      let done = 0, bad = 0;
      const step = function (u) {
        const guard = new Promise(function (res) { setTimeout(function () { res('slow'); }, 20000); });
        const job = fetch(u, { cache: 'reload' }).then(function (res) {
          if (!res || !res.ok) throw new Error('bad');
          return c.put(u, res);
        }).then(function () { return 'ok'; }).catch(function () { return 'bad'; });
        return Promise.race([job, guard]).then(function (r) {
          if (r !== 'ok') bad++;
          done++;
          if (done % 5 === 0 || done === urls.length) btn.textContent = 'بنزّل… ' + done + '/' + urls.length;
        });
      };
      return urls.reduce(function (p, u) { return p.then(function () { return step(u); }); }, Promise.resolve()).then(function () { return bad; });
    }).then(function (badCount) {
      if (badCount > 0) { btn.textContent = '⤓ جرّب تاني'; toast('نزل ' + (urls.length - badCount) + ' من ' + urls.length + ' ملف — جرّب تاني'); return; }
      S.offline = S.offline || {};
      lessons.forEach(function (x) { S.offline[x.id] = lessonAudioUrls(x).length; });
      save();
      btn.textContent = 'المستوى متاح أوفلاين ✓';
      toast('المستوى اتحمّل كله — يفتح من غير نت');
    }).catch(function () { btn.textContent = '⤓ جرّب تاني'; });
  }

  /* ---------- backup / restore ---------- */
  function exportBackup() {
    const data = JSON.stringify({ app: 'bonjour', v: D.app.version, at: new Date().toISOString(), state: S }, null, 1);
    try {
      const blob = new Blob([data], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bonjour-backup-' + todayStr() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      toast('نزلت النسخة الاحتياطية');
    } catch (e) { toast('انسخ النص من الخانة اللي تحت'); }
    return data;
  }
  function importBackup(text) {
    let j = null;
    try { j = JSON.parse(String(text || '')); } catch (e) { toast('الملف مش مقروء'); return; }
    const st = j && j.state ? j.state : j;
    if (!st || typeof st !== 'object' || !st.done || typeof st.done !== 'object' || Array.isArray(st.done)) { toast('الملف مش نسخة احتياطية لبونجور'); return; }
    if (!confirm('هيتم استبدال التقدم الحالي بالنسخة دي. تمام؟')) return;
    S = Object.assign(blank(), st);
    save();
    document.body.classList.toggle('dark', !!S.dark);
    applyFs();
    toast('اتسترجع التقدم');
    location.hash = '#/home';
    route();
  }

  /* ---------- global click for audio ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-audio]');
    if (b) { e.preventDefault(); if (b.dataset.slow) slowNext = true; play(b.dataset.audio, b.dataset.text); }
    const sv = e.target.closest('[data-save]');
    if (sv) {
      e.preventDefault();
      const k = sv.dataset.save;
      if (!S.cards[k]) { S.cards[k] = { b: 0, due: Date.now() }; save(); toast('اتضافت لبطاقات المراجعة'); }
      else toast('الكلمة دي في بطاقاتك خلاص');
      sv.textContent = '✓ محفوظة';
    }
    const sb = e.target.closest('#searchBtn');
    if (sb) { e.preventDefault(); location.hash = '#/search'; return; }
    const back = e.target.closest('#backBtn');
    if (back) { history.length > 1 ? history.back() : (location.hash = '#/home'); }
  });

  /* ---------- boot ---------- */
  const _sp = document.getElementById('splash');
  if (_sp) setTimeout(function () { _sp.classList.add('out'); setTimeout(function () { _sp.remove(); }, 500); }, 520);
  document.body.classList.toggle('dark', !!S.dark);
  applyFs();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  route();
})();
