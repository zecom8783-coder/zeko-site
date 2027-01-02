/* MZEKO shared UI - v1: command palette */
(function(){
'use strict';
var doc=document,W=window;
var MZ=window.MZ=window.MZ||{};
var vm=doc.querySelector('meta[name="site-version"]'); MZ.version=vm?vm.content:'dev';
var cs=doc.currentScript;
MZ.base=cs?((cs.getAttribute('src')||'assets/site.js').replace(/[^/]*$/,'')):'assets/';
MZ.root=MZ.base.charAt(0)==='/'?MZ.base.replace(/assets\/$/,''):'';
MZ.u=function(p){return MZ.root+p};

MZ.norm=function(s){return String(s==null?'':s).toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/\s+/g,' ').trim();};
MZ.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});};
MZ.store={
  get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},
  set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};

var DATA=null,loading=null;
function data(){
  if(DATA) return Promise.resolve(DATA);
  if(loading) return loading;
  loading=fetch(MZ.base+'tools.json',{cache:'force-cache'}).then(function(r){return r.json()}).then(function(d){
    d.tools=d.tools||[];d.pages=d.pages||[];d.cats=d.cats||[];
    d.tools.forEach(function(t){t._n=MZ.norm(t.n+' '+t.e+' '+t.c+' '+(t.d||''))});
    d.pages.forEach(function(p){p._n=MZ.norm(p.n+' '+p.k)});
    DATA=d;return d;
  }).catch(function(){DATA={tools:[],pages:[],cats:[]};return DATA});
  return loading;
}
MZ.data=data;

function score(q,t){
  if(!q) return 1;
  var n=t._n||MZ.norm(t.n),i=n.indexOf(q);
  if(i>=0) return 1000-i-n.length*0.01;
  var qi=0,last=-1,s=0,start=-1;
  for(var k=0;k<n.length&&qi<q.length;k++){
    if(n[k]===q[qi]){if(start<0)start=k;s+=(k===last+1?3:1);last=k;qi++;}
  }
  if(qi<q.length) return 0;
  return 100+s-start*0.5-n.length*0.01;
}
MZ.score=score;

/* ---------- command palette ---------- */
var pal=null,inp=null,list=null,items=[],sel=0,lastFocus=null;

function recents(){var r=MZ.store.get('mz_pal_rec',[]);return Array.isArray(r)?r:[]}
function find(s){var d=DATA;if(!d)return null;for(var i=0;i<d.tools.length;i++)if(d.tools[i].s===s)return d.tools[i];for(var j=0;j<d.pages.length;j++)if(d.pages[j].s===s)return d.pages[j];return null}

function build(){
  pal=doc.createElement('div');
  pal.className='mz-pal';pal.hidden=true;
  pal.innerHTML='<div class="mz-pal-bg" data-x="1"></div>'
   +'<div class="mz-pal-box" role="dialog" aria-modal="true" aria-label="بحث سريع في الموقع">'
   +'<input class="mz-pal-in" id="mz-pal-in" type="text" role="combobox" aria-expanded="true" aria-controls="mz-pal-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="ابحث عن أداة أو صفحة…">'
   +'<ul class="mz-pal-list" id="mz-pal-list" role="listbox" aria-label="النتائج"></ul>'
   +'<div class="mz-pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> تنقّل</span><span><kbd>Enter</kbd> فتح</span><span><kbd>Esc</kbd> إغلاق</span><span class="mz-pal-n" id="mz-pal-n"></span></div>'
   +'</div>';
  doc.body.appendChild(pal);
  inp=pal.querySelector('.mz-pal-in');list=pal.querySelector('.mz-pal-list');
  pal.addEventListener('mousedown',function(e){if(e.target.dataset&&e.target.dataset.x)close()});
  inp.addEventListener('input',render);
  list.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a'):null;
    if(!a)return;
    if(a.getAttribute('href')==='#'){e.preventDefault();go(+a.parentNode.dataset.i)}
  });
  inp.addEventListener('keydown',onKey);
}

function commands(){
  return [
    {n:'تبديل المظهر (فاتح/غامق/تلقائي)',c:'أوامر',_n:MZ.norm('تبديل المظهر theme dark light'),run:function(){var m=MZ.theme.get();MZ.theme.set(m==='system'?'light':m==='light'?'dark':'system');toast('المظهر: '+(m==='system'?'فاتح':m==='light'?'غامق':'تلقائي'))}},
    {n:'أداة عشوائية',c:'أوامر',_n:MZ.norm('عشوائية random'),run:function(){data().then(function(d){location.href=MZ.u(d.tools[Math.floor(Math.random()*d.tools.length)].s)})}},
    {n:'المفضلة',c:'أوامر',_n:MZ.norm('المفضلة favorites'),run:function(){location.href=MZ.u('favorites.html')}},
    {n:'مقارنة الأدوات',c:'أوامر',_n:MZ.norm('مقارنة compare'),run:function(){location.href=MZ.u('compare.html')}},
    {n:'مسارات التعلّم',c:'أوامر',_n:MZ.norm('مسارات تعلّم paths'),run:function(){location.href=MZ.u('paths.html')}},
    {n:'إحصاءات الموقع',c:'أوامر',_n:MZ.norm('إحصاءات stats'),run:function(){location.href=MZ.u('stats.html')}},
    {n:'سجل الإصدارات',c:'أوامر',_n:MZ.norm('سجل الإصدارات changelog'),run:function(){location.href=MZ.u('changelog.html')}},
    {n:'نسخ رابط الصفحة الحالية',c:'أوامر',_n:MZ.norm('نسخ رابط copy link'),run:function(){copyText(location.href).then(function(){toast('تم نسخ الرابط')})}}
  ];
}
function render(){
  var q=MZ.norm(inp.value),d=DATA||{tools:[],pages:[]},res=[];
  var cmds=commands();
  if(!q){
    res=cmds.slice(0,5);
    var rc=recents().map(find).filter(Boolean).slice(0,4);
    res=res.concat(rc.length?rc:d.tools.slice(0,3));
  }else{
    cmds.forEach(function(c){var s=score(q,c);if(s>0){c._s=s;res.push(c)}});
    res.sort(function(a,b){return (b._s||0)-(a._s||0)});
    res=res.slice(0,2);
    var sc=[];
    d.tools.forEach(function(t){var s=score(q,t);if(s>0)sc.push([s,t])});
    sc.sort(function(a,b){return b[0]-a[0]});
    var tps=sc.slice(0,7).map(function(x){return x[1]});
    var ps=d.pages.map(function(p){return [score(q,p),p]}).filter(function(x){return x[0]>0})
      .sort(function(a,b){return b[0]-a[0]}).slice(0,3).map(function(x){return x[1]});
    res=res.concat(tps,ps);
  }
  items=res;sel=0;
  var html='',last=null;
  res.forEach(function(t,i){
    var kind=t.run?'cmd':(t.c||t.d!=null)?'tool':'page';
    if(kind!==last){html+='<li class="mz-pal-h" role="presentation">'+(kind==='cmd'?'أوامر':kind==='tool'?'أدوات':'صفحات')+'</li>';last=kind;}
    var href=t.run?'#':MZ.u(t.s);
    html+='<li class="mz-pal-i'+(i===0?' on':'')+'" role="option" id="mz-pal-o'+i+'" aria-selected="'+(i===0)+'" data-i="'+i+'">'
      +'<a href="'+MZ.esc(href)+'"><b>'+MZ.esc(t.n)+'</b>'+(t.c?'<small>'+MZ.esc(t.c)+'</small>':'')+'</a></li>';
  });
  if(!res.length) html='<li class="mz-pal-e" role="presentation">مفيش نتائج. جرّب كلمة تانية.</li>';
  list.innerHTML=html;
  var n=pal.querySelector('#mz-pal-n');if(n)n.textContent=res.length?res.length+' نتيجة':'';
  inp.setAttribute('aria-activedescendant',res.length?'mz-pal-o0':'');
}

function mark(){
  var els=list.querySelectorAll('.mz-pal-i');
  for(var i=0;i<els.length;i++){var on=+els[i].dataset.i===sel;els[i].classList.toggle('on',on);els[i].setAttribute('aria-selected',on?'true':'false');}
  inp.setAttribute('aria-activedescendant','mz-pal-o'+sel);
  var a=list.querySelector('.mz-pal-i.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest'});
}
function move(d){if(!items.length)return;sel=(sel+d+items.length)%items.length;mark();}
function go(i){
  var t=items[i];if(!t)return;
  if(t.run){close();t.run();return}
  var r=recents().filter(function(x){return x!==t.s});r.unshift(t.s);MZ.store.set('mz_pal_rec',r.slice(0,8));
  location.href=MZ.u(t.s);
}
function onKey(e){
  var k=e.key;
  if(k==='ArrowDown'){e.preventDefault();move(1)}
  else if(k==='ArrowUp'){e.preventDefault();move(-1)}
  else if(k==='Enter'){e.preventDefault();go(sel)}
  else if(k==='Escape'){e.preventDefault();close()}
  else if(k==='Tab'){close()}
}
function open(){
  if(!pal)build();
  lastFocus=doc.activeElement;
  pal.hidden=false;
  doc.documentElement.style.overflow='hidden';
  inp.value='';
  data().then(function(){render();inp.focus()});
  inp.focus();
}
function close(){
  if(!pal||pal.hidden)return;
  pal.hidden=true;
  doc.documentElement.style.overflow='';
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
MZ.palette={open:open,close:close,isOpen:function(){return !!pal&&!pal.hidden}};

function headerBtn(){
  var nav=doc.querySelector('header nav');
  if(!nav||doc.querySelector('.mz-kbd'))return;
  var b=doc.createElement('button');
  b.type='button';b.className='mz-kbd';b.setAttribute('aria-label','بحث سريع في الموقع (Ctrl+K)');
  b.innerHTML='<span>بحث</span><kbd>Ctrl K</kbd>';
  b.addEventListener('click',function(e){e.preventDefault();open()});
  nav.insertBefore(b,nav.firstChild);
}

doc.addEventListener('keydown',function(e){
  var k=(e.key||'').toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='k'){e.preventDefault();(pal&&!pal.hidden)?close():open();return;}
  if(e.key==='Escape'&&pal&&!pal.hidden){e.preventDefault();close();}
});


/* ---------- v2: tool page intelligence ---------- */
function curPage(){var p=location.pathname.split('/').pop()||'index.html';return p}
function toolCtx(){
  var main=doc.querySelector('main');if(!main)return null;
  if(main.querySelector('.grid'))return null;
  var h1=main.querySelector('h1');if(!h1)return null;
  if(!main.querySelector('.tag'))return null;
  return {main:main,h1:h1};
}
function progress(){
  if(doc.getElementById('mz-prog'))return;
  var b=doc.createElement('div');b.id='mz-prog';b.setAttribute('aria-hidden','true');b.innerHTML='<i></i>';
  doc.body.appendChild(b);
  var bar=b.firstChild;
  function upd(){
    var h=doc.documentElement;
    var max=(h.scrollHeight-h.clientHeight);
    var v=max>0?Math.min(100,Math.max(0,(h.scrollTop||doc.body.scrollTop)/max*100)):0;
    bar.style.width=v+'%';
  }
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
}
function toc(ctx){
  var hs=[].slice.call(ctx.main.querySelectorAll('h2'));
  if(hs.length<2)return;
  var nav=doc.createElement('nav');nav.className='mz-toc';nav.setAttribute('aria-label','محتويات الصفحة');
  var ol=doc.createElement('ol');
  hs.forEach(function(h,i){
    if(!h.id)h.id='mz-s'+(i+1);
    var li=doc.createElement('li'),a=doc.createElement('a');
    a.href='#'+h.id;a.textContent=h.textContent.trim();a.dataset.t=h.id;
    li.appendChild(a);ol.appendChild(li);
  });
  nav.innerHTML='<b>محتويات الصفحة</b>';
  nav.appendChild(ol);
  var anchor=ctx.main.querySelector('p');if(anchor&&anchor.nextSibling)ctx.main.insertBefore(nav,anchor.nextSibling);else ctx.main.insertBefore(nav,hs[0]);
  if('IntersectionObserver' in W){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          var as=nav.querySelectorAll('a');
          for(var i=0;i<as.length;i++)as[i].classList.toggle('on',as[i].dataset.t===e.target.id);
        }
      });
    },{rootMargin:'-20% 0px -70% 0px'});
    hs.forEach(function(h){io.observe(h)});
  }
}
function related(ctx,d){
  var cur=curPage();
  var me=null;
  for(var i=0;i<d.tools.length;i++)if(d.tools[i].s===cur){me=d.tools[i];break;}
  if(!me||!me.c)return;
  var same=d.tools.filter(function(t){return t.c===me.c&&t.s!==cur});
  if(!same.length)return;
  var idx=d.tools.indexOf(me);
  var picks=[];for(var k=1;k<=same.length&&picks.length<4;k++){picks.push(same[(k-1)%same.length])}
  var box=doc.createElement('section');box.className='mz-rel';
  var h=doc.createElement('h2');h.textContent='أدوات ذات صلة في '+me.c;box.appendChild(h);
  var g=doc.createElement('div');g.className='mz-rel-grid';
  picks.forEach(function(t){
    var a=doc.createElement('a');a.href=MZ.u(t.s);
    a.innerHTML='<b>'+MZ.esc(t.n)+'</b><small>'+MZ.esc(t.p||'')+'</small>';
    g.appendChild(a);
  });
  box.appendChild(g);
  // prev / next inside category
  var ci=d.tools.filter(function(t){return t.c===me.c});
  var pos=ci.indexOf(me),prev=ci[(pos-1+ci.length)%ci.length],next=ci[(pos+1)%ci.length];
  if(ci.length>1){
    var pn=doc.createElement('nav');pn.className='mz-pn';pn.setAttribute('aria-label','التنقل داخل التصنيف');
    pn.innerHTML='<a href="'+MZ.esc(MZ.u(prev.s))+'"><small>السابق في '+MZ.esc(me.c)+'</small><b>'+MZ.esc(prev.n)+'</b></a>'
      +'<a class="nx" href="'+MZ.esc(MZ.u(next.s))+'"><small>التالي في '+MZ.esc(me.c)+'</small><b>'+MZ.esc(next.n)+'</b></a>';
    box.appendChild(pn);
  }
  var date=ctx.main.querySelector('p.date');
  if(date)ctx.main.insertBefore(box,date.nextSibling);else ctx.main.appendChild(box);
  // breadcrumb
  var crumb=doc.createElement('nav');crumb.className='mz-crumb';crumb.setAttribute('aria-label','مسار التنقل');
  crumb.innerHTML='<a href="'+MZ.u('index.html')+'">الرئيسية</a><span>›</span><a href="'+MZ.u('index.html')+'#q='+encodeURIComponent(me.c)+'">'+MZ.esc(me.c)+'</a><span>›</span><span>'+MZ.esc(me.n)+'</span>';
  var back=ctx.main.querySelector('a[href="index.html"]');
  if(back)back.replaceWith(crumb);else ctx.main.insertBefore(crumb,ctx.main.firstChild);
}
function initTool(){
  var ctx=toolCtx();if(!ctx)return;
  progress();toc(ctx);
  data().then(function(d){related(ctx,d)});
}

/* ---------- v3: home search 2.0 ---------- */
function lev1(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  var i=0,j=0,e=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue}
    if(++e>1)return false;
    if(a.length>b.length)i++;
    else if(a.length<b.length)j++;
    else{i++;j++;}
  }
  if(i<a.length||j<b.length)e++;
  return e<=1;
}
function lev(a,b){
  var m=a.length,n=b.length,d=[];
  for(var i=0;i<=m;i++){d[i]=[i];for(var j=1;j<=n;j++)d[i][j]=0}
  for(var j=0;j<=n;j++)d[0][j]=j;
  for(var i=1;i<=m;i++)for(var j=1;j<=n;j++)
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return d[m][n];
}
function homeSearch(){
  var q=doc.getElementById('q'),grid=doc.querySelector('.grid');
  if(!q||!grid||!grid.querySelector('.card'))return;
  var cards=[].slice.call(grid.querySelectorAll('.card'));
  var count=doc.getElementById('count'),empty=doc.getElementById('empty');
  cards.forEach(function(c){
    var h=c.querySelector('h3'),p=c.querySelector('p');
    c._h3=h;c._p=p;c._t3=h?h.textContent:'';c._tp=p?p.textContent:'';
    c._free=(c.querySelector('.tag')||{textContent:''}).textContent.indexOf('مجاني')>=0;
    var sm=c.querySelector('small');
    c._blob=MZ.norm([c._t3,(sm?sm.textContent:''),c.getAttribute('data-cat')||'',c._tp,c.getAttribute('data-k')||''].join(' '));
    c._toks=c._blob.split(/\s+/).filter(Boolean);
  });
  var HIST='mz_srch';
  function hist(){var h=MZ.store.get(HIST,[]);return Array.isArray(h)?h:[]}
  function pushHist(v){
    v=String(v||'').trim();if(v.length<2)return;
    var h=hist().filter(function(x){return x!==v});h.unshift(v);MZ.store.set(HIST,h.slice(0,6));drawHist();
  }
  var hbox=null;
  function drawHist(){
    var h=hist();
    if(!hbox){
      if(!h.length)return;
      hbox=doc.createElement('div');hbox.className='mz-hist';
      q.parentNode.insertBefore(hbox,q.nextSibling);
    }
    if(!h.length){hbox.remove();hbox=null;return}
    hbox.innerHTML='<b>بحث سابق:</b>';
    h.slice(0,5).forEach(function(v){
      var b=doc.createElement('button');b.type='button';b.textContent=v;
      b.addEventListener('click',function(){q.value=v;run();q.focus()});
      hbox.appendChild(b);
    });
    var c=doc.createElement('button');c.type='button';c.textContent='مسح';
    c.addEventListener('click',function(){MZ.store.set(HIST,[]);drawHist()});
    hbox.appendChild(c);
  }
  function wordOk(w,toks){
    for(var i=0;i<toks.length;i++){
      var t=toks[i];
      if(t.indexOf(w)>=0)return true;
      if(w.length>=5&&t.length>=3&&lev1(w,t))return true;
    }
    return false;
  }
  function markText(txt,words){
    return String(txt).split(/(\s+)/).map(function(tk){
      if(!tk.trim())return tk;
      var nt=MZ.norm(tk),hit=false;
      for(var i=0;i<words.length;i++){var w=words[i];if(nt.indexOf(w)>=0||(w.length>=5&&nt.length>=3&&lev1(w,nt))){hit=true;break}}
      return hit?'<mark>'+MZ.esc(tk)+'</mark>':MZ.esc(tk);
    }).join('');
  }
  function hl(c,words){
    if(!c._h3)return;
    if(!words.length){
      if(c._h3.innerHTML!==MZ.esc(c._t3))c._h3.textContent=c._t3;
      if(c._p&&c._p.innerHTML!==MZ.esc(c._tp))c._p.textContent=c._tp;
      return;
    }
    c._h3.innerHTML=markText(c._t3,words);
    if(c._p)c._p.innerHTML=markText(c._tp,words);
  }
  function curCat(){var s=doc.querySelector('.cats span.on');return s?(s.dataset.c||''):''}
  function curPr(){var s=doc.querySelector('.price span.on');return s?(s.dataset.p||''):''}
  function favs(){var f=MZ.store.get('mz_fav',[]);return Array.isArray(f)?f:[]}
  var vis=[],act=-1;
  function suggest(raw){
    var w=MZ.norm(raw).split(' ')[0]||'';
    if(!w)return [];
    var sc=[];
    cards.forEach(function(c){
      var name=(c.querySelector('h3')||{textContent:''}).textContent;
      sc.push([lev(w,MZ.norm(name).split(' ')[0]),name,c.getAttribute('href')]);
    });
    sc.sort(function(a,b){return a[0]-b[0]});
    return sc.slice(0,3).filter(function(x){return x[0]<=Math.max(3,w.length-1)});
  }
  var SYN={
    'داتابيز':['postgresql.html','mysql.html','mongodb.html','redis.html','sqlite.html','cassandra.html','dynamodb.html'],
    'قواعد بيانات':['postgresql.html','mysql.html','mongodb.html','redis.html','sqlite.html','cassandra.html','dynamodb.html'],
    'database':['postgresql.html','mysql.html','mongodb.html','redis.html','sqlite.html','cassandra.html','dynamodb.html'],
    'حاويات':['docker.html','kubernetes.html','podman.html','helm.html'],
    'containers':['docker.html','kubernetes.html','podman.html','helm.html'],
    'استضافة':['vercel.html','netlify.html','heroku.html','railway.html','digitalocean.html','cloudflare.html'],
    'hosting':['vercel.html','netlify.html','heroku.html','railway.html','digitalocean.html','cloudflare.html'],
    'اختبار':['jest.html','vitest.html','pytest.html','cypress.html','playwright.html','k6.html'],
    'testing':['jest.html','vitest.html','pytest.html','cypress.html','playwright.html','k6.html'],
    'ذكاء اصطناعي':['tensorflow.html','huggingface.html','langchain.html','scikit-learn.html','keras.html','mlflow.html'],
    'ai':['tensorflow.html','huggingface.html','langchain.html','scikit-learn.html','keras.html','mlflow.html'],
    'موبايل':['flutter.html','reactnative.html','expo.html','capacitor.html','kotlin.html','androidstudio.html'],
    'mobile':['flutter.html','reactnative.html','expo.html','capacitor.html','kotlin.html','androidstudio.html'],
    'واجهات':['react.html','vue.html','svelte.html','angular.html','nextjs.html','solidjs.html'],
    'frontend':['react.html','vue.html','svelte.html','angular.html','nextjs.html','solidjs.html'],
    'سيرفر':['nodejs.html','django.html','flask.html','fastapi.html','spring-boot.html','express.html'],
    'backend':['nodejs.html','django.html','flask.html','fastapi.html','spring-boot.html','express.html']
  };
  function synFor(raw){
    var n=MZ.norm(raw);
    if(!n)return [];
    var out=[];
    for(var k in SYN){if(SYN.hasOwnProperty(k)&&n.indexOf(MZ.norm(k))>=0)out=out.concat(SYN[k])}
    return out;
  }
  function run(){
    var raw=q.value.trim(),nw=MZ.norm(raw).split(' ').filter(Boolean);
    var syn=synFor(raw),synN=0;
    var cat=curCat(),pr=curPr(),fv=favs(),n=0;
    vis=[];act=-1;
    cards.forEach(function(c){
      var ok=true;
      for(var i=0;i<nw.length&&ok;i++)ok=wordOk(nw[i],c._toks);
      if(!ok&&syn.length&&syn.indexOf(c.getAttribute('href'))>=0)ok=true;
      if(ok&&nw.length&&syn.indexOf(c.getAttribute('href'))>=0)synN++;
      if(ok&&cat){ok=(cat==='__fav')?fv.indexOf(c._h)>=0:c._c===cat}
      if(ok&&pr){ok=(pr==='مجاني')?c._free:(c._p===pr)}
      c.style.display=ok?'':'none';
      c.classList.remove('mz-act');
      if(ok){n++;vis.push(c)}
      hl(c,ok?nw:[]);
    });
    count.textContent=n+' نتيجة'+(synN?' · منها '+synN+' من اقتراحات البحث':'');
    count.setAttribute('aria-live','polite');
    if(n){empty.style.display='none'}
    else{
      empty.style.display='block';
      var sg=suggest(raw);
      empty.innerHTML='مفيش نتائج'+(raw?' لـ "'+MZ.esc(raw)+'"':'')+'.'
        +(sg.length?'<div class="mz-sug"><span>جرّب:</span>'+sg.map(function(x){return '<a href="'+MZ.esc(x[2])+'">'+MZ.esc(x[1])+'</a>'}).join('')+'</div>':'');
    }
  }
  function moveAct(d){
    if(!vis.length)return;
    act=(act+d+vis.length)%vis.length;
    vis.forEach(function(c,i){c.classList.toggle('mz-act',i===act)});
    vis[act].scrollIntoView({block:'nearest'});
  }
  q.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){e.preventDefault();moveAct(1)}
    else if(e.key==='ArrowUp'){e.preventDefault();moveAct(-1)}
    else if(e.key==='Enter'){if(q.value.trim())pushHist(q.value.trim());if(act>=0&&vis[act])location.href=vis[act].getAttribute('href')}
  });
  grid.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a.card'):null;
    if(a&&q.value.trim())pushHist(q.value.trim());
  },true);
  W.f=run;
  q.addEventListener('input',function(){setTimeout(run,0)});
  drawHist();
  run();
}

/* ---------- v4: compare tray ---------- */
var CMP='mz_cmp',CMPMAX=3;
function cmpList(){var a=MZ.store.get(CMP,[]);return Array.isArray(a)?a:[]}
function cmpSet(a){MZ.store.set(CMP,a.slice(0,CMPMAX));paintTray();syncBtns()}
function inCmp(h){return cmpList().indexOf(h)>=0}
function toggleCmp(h){
  var a=cmpList(),i=a.indexOf(h);
  if(i>=0)a.splice(i,1);
  else{if(a.length>=CMPMAX)a.shift();a.push(h)}
  cmpSet(a);
}
function nameOf(h){
  var d=DATA;if(!d)return h.replace('.html','');
  for(var i=0;i<d.tools.length;i++)if(d.tools[i].s===h)return d.tools[i].n;
  for(var j=0;j<d.pages.length;j++)if(d.pages[j].s===h)return d.pages[j].n;
  return h.replace('.html','');
}
function paintTray(){
  var a=cmpList(),el=doc.getElementById('mz-tray');
  if(!a.length){if(el)el.remove();return}
  if(!el){el=doc.createElement('div');el.id='mz-tray';el.className='mz-tray';doc.body.appendChild(el)}
  el.innerHTML='<div class="mz-tray-in"><b>مقارنة '+a.length+'/'+CMPMAX+'</b>'
    +a.map(function(h){return '<span class="mz-chip">'+MZ.esc(nameOf(h))+'<button type="button" data-h="'+MZ.esc(h)+'" aria-label="إزالة">×</button></span>'}).join('')
    +'</div><div class="mz-tray-b">'+(curPage()==='compare.html'?'':'<a class="mz-go" href="'+MZ.u('compare.html')+'?t='+encodeURIComponent(a.join(','))+'">قارن الآن</a>')+'<button type="button" class="mz-clr">مسح</button></div>';
  el.querySelector('.mz-clr').addEventListener('click',function(){cmpSet([])});
  var bs=el.querySelectorAll('.mz-chip button');
  for(var i=0;i<bs.length;i++)bs[i].addEventListener('click',function(){toggleCmp(this.dataset.h)});
}
function syncBtns(){
  var bs=doc.querySelectorAll('[data-cmp]');
  for(var i=0;i<bs.length;i++){
    var on=inCmp(bs[i].dataset.cmp);
    bs[i].classList.toggle('on',on);
    bs[i].setAttribute('aria-pressed',on?'true':'false');
  }
}
function cmpBtn(h,cls){
  var b=doc.createElement('button');
  b.type='button';b.className='mz-cmpb'+(cls?' '+cls:'');b.dataset.cmp=h;
  b.innerHTML='⇄';b.title='أضف إلى المقارنة';b.setAttribute('aria-label','أضف إلى المقارنة');
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();toggleCmp(h)});
  return b;
}
function mountCmp(){
  var page=curPage();
  if(page!=='compare.html'){
    var cards=doc.querySelectorAll('.grid .card');
    for(var i=0;i<cards.length;i++){
      var c=cards[i],fb=c.querySelector('.fb');
      if(fb&&!fb.querySelector('[data-cmp]'))fb.appendChild(cmpBtn(c.getAttribute('href'),'mini'));
    }
    var ctx=toolCtx();
    if(ctx&&!ctx.main.querySelector('[data-cmp]')){
      var small=ctx.main.querySelector('small');
      var b=cmpBtn(page);
      if(small&&small.parentNode)small.parentNode.insertBefore(b,small.nextSibling);
    }
  }
  data().then(function(){paintTray();syncBtns()});
}

/* ---------- v5: PWA (service worker + install) ---------- */
function pwa(){
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    try{navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}
  }
  var dp=null;
  function btn(show){
    var nav=doc.querySelector('header nav');if(!nav)return;
    var b=doc.getElementById('mz-inst');
    if(!show){if(b)b.remove();return}
    if(b)return;
    b=doc.createElement('button');b.id='mz-inst';b.type='button';b.className='mz-kbd';
    b.innerHTML='<span>تثبيت</span>⬇';
    b.setAttribute('aria-label','تثبيت الموقع كتطبيق');
    b.addEventListener('click',function(){
      if(!dp)return;
      dp.prompt();
      if(dp.userChoice)dp.userChoice.then(function(){dp=null;btn(false)});
    });
    nav.insertBefore(b,nav.firstChild);
  }
  W.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;btn(true)});
  W.addEventListener('appinstalled',function(){dp=null;btn(false)});
  MZ.install={prompt:function(){if(dp){dp.prompt();return true}return false},available:function(){return !!dp}};
}

/* ---------- v6: theme ---------- */
function theme(){
  var K='mz_theme',root=doc.documentElement;
  var mq=W.matchMedia?W.matchMedia('(prefers-color-scheme: light)'):null;
  var mode=MZ.store.get(K,'system');
  function resolved(m){return m==='light'?'light':m==='dark'?'dark':(mq&&mq.matches?'light':'dark')}
  function apply(){
    var r=resolved(mode);
    root.setAttribute('data-theme',r);
    root.style.colorScheme=r;
    var m=doc.querySelector('meta[name="theme-color"]');
    if(m)m.setAttribute('content',r==='light'?'#f5f7ff':'#0a0f1e');
    paint();
  }
  function label(){
    return mode==='system'?'تلقائي':mode==='light'?'فاتح':'غامق';
  }
  function icon(){return mode==='system'?'◐':mode==='light'?'☀':'☾'}
  var btn=null;
  function paint(){
    if(!btn)return;
    btn.innerHTML='<span>'+icon()+'</span>'+label();
    btn.setAttribute('aria-label','المظهر: '+label()+' — اضغط للتغيير');
    btn.title='المظهر: '+label();
  }
  var nav=doc.querySelector('header nav');
  if(nav){
    btn=doc.createElement('button');btn.type='button';btn.className='mz-th';
    btn.addEventListener('click',function(){
      mode=mode==='system'?'light':mode==='light'?'dark':'system';
      MZ.store.set(K,mode);apply();
    });
    nav.insertBefore(btn,nav.firstChild);
  }
  if(mq&&mq.addEventListener)mq.addEventListener('change',function(){if(mode==='system')apply()});
  apply();
  MZ.theme={set:function(m){mode=m;MZ.store.set(K,m);apply()},get:function(){return mode},resolved:resolved};
}

/* ---------- v9: shortcuts + a11y ---------- */
function a11y(){
  var main=doc.querySelector('main')||doc.querySelector('.grid');
  if(main&&!main.id)main.id='mz-main';
  if(main&&!doc.querySelector('.mz-skip')){
    var a=doc.createElement('a');a.className='mz-skip';a.href='#'+main.id;a.textContent='تخطَّ إلى المحتوى';
    doc.body.insertBefore(a,doc.body.firstChild);
  }
  var page=curPage();
  var links=doc.querySelectorAll('header nav a');
  for(var i=0;i<links.length;i++){
    var h=(links[i].getAttribute('href')||'').split('/').pop();
    if(h===page)links[i].setAttribute('aria-current','page');
  }
}
var helpBox=null;
function help(){
  if(helpBox){helpBox.hidden=false;return}
  helpBox=doc.createElement('div');helpBox.className='mz-help';helpBox.hidden=true;
  helpBox.innerHTML='<div class="mz-help-bg" data-hx="1"></div><div class="mz-help-box" role="dialog" aria-modal="true" aria-label="اختصارات لوحة المفاتيح">'
   +'<button type="button" class="mz-help-x" aria-label="إغلاق">×</button><h2>اختصارات لوحة المفاتيح</h2><p>بتشتغل في أي صفحة على الموقع</p><ul class="mz-keys">'
   +'<li><span>بحث سريع في كل الموقع</span><kbd>Ctrl</kbd> + <kbd>K</kbd></li>'
   +'<li><span>فتح هذه القائمة</span><kbd>?</kbd></li>'
   +'<li><span>التركيز على مربع البحث</span><kbd>/</kbd></li>'
   +'<li><span>تبديل المظهر (تلقائي ← فاتح ← غامق)</span><kbd>t</kbd></li>'
   +'<li><span>تنقّل في نتائج البحث</span><kbd>↑</kbd> <kbd>↓</kbd></li>'
   +'<li><span>فتح النتيجة المختارة</span><kbd>Enter</kbd></li>'
   +'<li><span>إغلاق أي نافذة</span><kbd>Esc</kbd></li>'
   +'</ul></div>';
  doc.body.appendChild(helpBox);
  helpBox.addEventListener('click',function(e){if(e.target.dataset.hx||e.target.classList.contains('mz-help-x'))helpBox.hidden=true});
  helpBox.hidden=false;
}
function shortcuts(){
  doc.addEventListener('keydown',function(e){
    var t=e.target||{},tag=(t.tagName||'').toLowerCase();
    var typing=tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='?'&&!typing){e.preventDefault();if(helpBox&&!helpBox.hidden){helpBox.hidden=true}else help();return}
    if(e.key==='Escape'&&helpBox&&!helpBox.hidden){helpBox.hidden=true;return}
    if(e.key==='/'&&!typing){
      var q=doc.getElementById('q')||doc.querySelector('input[type=search]');
      if(q){e.preventDefault();q.focus()}
      return;
    }
    if((e.key==='t'||e.key==='T')&&!typing&&MZ.theme){
      var m=MZ.theme.get();
      MZ.theme.set(m==='system'?'light':m==='light'?'dark':'system');
    }
  });
}

/* ---------- v13: performance ---------- */
function perf(){
  var seen={},budget=0;
  function prefetch(h){
    if(!h||seen[h]||budget>24)return;
    seen[h]=1;budget++;
    var l=doc.createElement('link');l.rel='prefetch';l.href=MZ.u(h);l.as='document';
    doc.head.appendChild(l);
  }
  var cards=doc.querySelectorAll('.grid .card');
  for(var i=0;i<cards.length;i++){
    (function(c){
      c.addEventListener('mouseenter',function(){prefetch(c.getAttribute('href'))},{once:true,passive:true});
      c.addEventListener('touchstart',function(){prefetch(c.getAttribute('href'))},{once:true,passive:true});
    })(cards[i]);
  }
  var imgs=doc.querySelectorAll('img');
  for(var j=0;j<imgs.length;j++){
    if(!imgs[j].hasAttribute('loading'))imgs[j].setAttribute('loading','lazy');
    imgs[j].setAttribute('decoding','async');
  }
  var vids=doc.querySelectorAll('video');
  for(var k=0;k<vids.length;k++){if(vids[k].getAttribute('preload')==='metadata')vids[k].setAttribute('preload','none')}
}

/* ---------- v14: version badge + what's new ---------- */
function version(){
  var f=doc.querySelector('footer');
  if(f&&!doc.getElementById('mz-ver')){
    var s=doc.createElement('div');s.id='mz-ver';s.className='mz-ver';
    s.innerHTML='الإصدار <b>'+MZ.esc(MZ.version)+'</b> · <a href="'+MZ.u('changelog.html')+'">الجديد في الموقع</a>';
    f.appendChild(s);
  }
  var K='mz_seen_ver',seen=MZ.store.get(K,'');
  if(seen!==MZ.version&&MZ.version!=='dev'){
    MZ.store.set(K,MZ.version);
    var t=doc.createElement('div');t.className='mz-toast';t.setAttribute('role','status');
    t.innerHTML='<b>الموقع اتحدّث</b> — الإصدار '+MZ.esc(MZ.version)+'. <a href="'+MZ.u('changelog.html')+'">شوف الجديد</a><button type="button" aria-label="إغلاق">×</button>';
    doc.body.appendChild(t);
    t.querySelector('button').addEventListener('click',function(){t.remove()});
    setTimeout(function(){if(t.parentNode)t.remove()},9000);
  }
}

/* ---------- v15: tool of the day + random ---------- */
function daily(){
  var grid=doc.querySelector('.grid');
  if(!grid||doc.querySelector('.mz-daily'))return;
  var d=new Date(),key=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  var h=0;for(var i=0;i<key.length;i++)h=(h*31+key.charCodeAt(i))>>>0;
  data().then(function(dd){
    if(!dd.tools.length)return;
    var idx=h%dd.tools.length,t=dd.tools[idx];
    MZ.daily={key:key,index:idx,tool:t.s};
    var box=doc.createElement('div');box.className='mz-daily';
    box.innerHTML='<div class="mz-daily-h"><b>أداة اليوم</b><span>بتتغير كل يوم</span></div>'
      +'<a class="mz-daily-c" href="'+MZ.u(t.s)+'"><strong>'+MZ.esc(t.n)+'</strong><small>'+MZ.esc(t.c)+' · '+MZ.esc(t.p)+'</small><span>'+MZ.esc(t.d||'')+'</span></a>'
      +'<button type="button" class="mz-daily-b">🎲 أداة عشوائية</button>';
    var stats=doc.querySelector('.stats');
    if(stats&&stats.parentNode)stats.parentNode.insertBefore(box,stats.nextSibling);
    else grid.parentNode.insertBefore(box,grid);
    box.querySelector('.mz-daily-b').addEventListener('click',function(){
      var r=Math.floor(Math.random()*dd.tools.length);
      location.href=MZ.u(dd.tools[r].s);
    });
  });
}

/* ---------- v16: quick facts ---------- */
function toast(msg){
  var t=doc.createElement('div');t.className='mz-toast';t.setAttribute('role','status');t.textContent=msg;
  doc.body.appendChild(t);setTimeout(function(){if(t.parentNode)t.remove()},2600);
}
MZ.toast=toast;
function copyText(txt){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(txt);
  return new Promise(function(res,rej){
    var a=doc.createElement('textarea');a.value=txt;doc.body.appendChild(a);a.select();
    try{doc.execCommand('copy');res()}catch(e){rej(e)}a.remove();
  });
}
MZ.copy=copyText;
function facts(){
  var ctx=toolCtx();if(!ctx||ctx.main.querySelector('.mz-facts'))return;
  var cur=curPage();
  data().then(function(d){
    var me=null;for(var i=0;i<d.tools.length;i++)if(d.tools[i].s===cur){me=d.tools[i];break}
    if(!me)return;
    var same=d.tools.filter(function(t){return t.c===me.c}).length;
    var dom=me.u?me.u.replace(/^https?:\/\//,'').split('/')[0]:'';
    var box=doc.createElement('div');box.className='mz-facts';
    box.innerHTML='<b>بطاقة سريعة</b><dl>'
      +'<div><dt>القسم</dt><dd><a href="'+MZ.u('index.html')+'#q='+encodeURIComponent(me.c)+'">'+MZ.esc(me.c)+'</a> ('+same+' أداة)</dd></div>'
      +'<div><dt>السعر</dt><dd>'+MZ.esc(me.p||'—')+'</dd></div>'
      +'<div><dt>الموقع الرسمي</dt><dd>'+(me.u?'<a href="'+MZ.esc(me.u)+'" target="_blank" rel="noopener">'+MZ.esc(dom)+'</a>':'—')+'</dd></div>'
      +'<div><dt>آخر تحقق</dt><dd>'+MZ.esc(me.cd||'—')+'</dd></div>'
      +'</dl><div class="mz-facts-b"><button type="button" class="mz-fbtn" data-copy="1">نسخ رابط الصفحة</button></div>';
    var toc=ctx.main.querySelector('.mz-toc');
    if(toc)ctx.main.insertBefore(box,toc);else ctx.main.appendChild(box);
    box.querySelector('[data-copy]').addEventListener('click',function(){
      copyText(location.href).then(function(){toast('تم نسخ الرابط')}).catch(function(){toast('المتصفح منع النسخ')});
    });
  });
}

/* ---------- v19: share card ---------- */
function shareCard(name,cat,price,url){
  var W2=1200,H2=630;
  var cv=doc.createElement('canvas');cv.width=W2;cv.height=H2;
  var x=cv.getContext('2d');
  var g=x.createLinearGradient(0,0,W2,H2);
  g.addColorStop(0,'#0a0f1e');g.addColorStop(.55,'#111c3d');g.addColorStop(1,'#0a0f1e');
  x.fillStyle=g;x.fillRect(0,0,W2,H2);
  x.strokeStyle='rgba(94,234,212,.35)';x.lineWidth=3;x.strokeRect(28,28,W2-56,H2-56);
  x.fillStyle='#5eead4';x.font='700 30px Tahoma,Arial,sans-serif';x.textAlign='right';x.direction='rtl';
  x.fillText('أدوات المبرمج · MZEKO',W2-70,110);
  x.fillStyle='#ffffff';x.font='700 76px Tahoma,Arial,sans-serif';
  var nm=name.length>26?name.slice(0,25)+'…':name;
  x.fillText(nm,W2-70,250);
  x.fillStyle='#aab4d4';x.font='400 34px Tahoma,Arial,sans-serif';
  x.fillText(cat+' · '+price,W2-70,310);
  x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;x.beginPath();x.moveTo(70,H2-120);x.lineTo(W2-70,H2-120);x.stroke();
  x.fillStyle='#7aa2ff';x.font='400 24px ui-monospace,Menlo,Consolas,monospace';x.direction='ltr';x.textAlign='left';
  x.fillText(url,70,H2-70);
  x.fillStyle='#5eead4';x.font='700 26px Tahoma,Arial,sans-serif';x.textAlign='right';
  x.fillText('MZEKO',W2-70,H2-70);
  return cv;
}
MZ.shareCard=shareCard;
function shareUI(){
  var ctx=toolCtx();if(!ctx)return;
  var cur=curPage();
  data().then(function(d){
    var me=null;for(var i=0;i<d.tools.length;i++)if(d.tools[i].s===cur){me=d.tools[i];break}
    if(!me)return;
    var bar=ctx.main.querySelector('.mz-facts-b');
    if(!bar||bar.querySelector('[data-card]'))return;
    var b=doc.createElement('button');b.type='button';b.className='mz-fbtn';b.dataset.card='1';
    b.textContent='بطاقة الأداة (صورة)';
    b.addEventListener('click',function(){
      var cv=shareCard(me.n,me.c,me.p,'zeko-apps.onrender.com/programmer-tools/'+me.s);
      cv.toBlob(function(blob){
        if(!blob){toast('المتصفح مش قادر يعمل الصورة');return}
        var a=doc.createElement('a');a.href=URL.createObjectURL(blob);
        a.download='mzeko-'+me.s.replace('.html','')+'.png';a.click();
        setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
        toast('تم تنزيل بطاقة الأداة');
      },'image/png');
    });
    bar.appendChild(b);
  });
}
function init(){headerBtn();data();initTool();homeSearch();mountCmp();pwa();theme();a11y();shortcuts();perf();version();daily();facts();shareUI();}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init);else init();
})();
