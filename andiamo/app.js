(function(){
"use strict";
var LV=window.DATA||[], VER=window.APPV||"1.0", LS="andiamo.v1";
var app=document.getElementById("app");
function q(s,r){return (r||document).querySelector(s)}
function order(n){var a=[];for(var i=0;i<n;i++)a.push(i);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

function mix(s){return String(s==null?"":s).replace(/[\u00AB\u201C"]?[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF0-9\u2019'".,;:!?\u00AB\u00BB()\/\-\u2192+=<>% ]*/g,function(m){var c=m.replace(/\s+$/,""),t=m.slice(c.length);return "\u2066"+c+"\u2069"+t})}var IC={
 home:'<path d="M3.5 11 12 3.5 20.5 11v9.5h-17z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
 book:'<path d="M4 4.5h6v15H4zM14 4.5h6v15h-6z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
 rev:'<path d="M20 12a8 8 0 1 1-2.4-5.7M20.5 4.5v5h-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
 user:'<circle cx="12" cy="8.2" r="3.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.8 20c1.5-3.5 4-5 7.2-5s5.7 1.5 7.2 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
 snd:'<path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.5 9c1.1 1.6 1.1 4.4 0 6M18 6.5c2 2.9 2 8.1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 play:'<path d="M8 5.5 18 12 8 18.5z" fill="currentColor"/>'
};
function ic(n,sz){return '<svg width="'+(sz||20)+'" height="'+(sz||20)+'" viewBox="0 0 24 24" aria-hidden="true" style="display:block;margin:auto">'+(IC[n]||"")+'</svg>'}

/* ---------- state ---------- */
var S;
function load(){try{S=JSON.parse(localStorage.getItem(LS))}catch(e){}
 S=S||{};S.xp=S.xp||0;S.streak=S.streak||0;S.last=S.last||"";
 S.done=S.done||{};S.srs=S.srs||{};S.daily=S.daily||{};S.miss=S.miss||{};S.start=S.start||"A1";
 S.set=S.set||{dark:false,rate:1};}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function dayNum(s){var p=s.split("-");return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function touch(){var t=today();if(S.last!==t){if(S.last&&dayNum(t)-dayNum(S.last)===1)S.streak++;else S.streak=1;S.last=t}save()}
function addXp(n){S.xp+=n;var t=today();S.daily[t]=(S.daily[t]||0)+n;touch()}
load();

(window.EXTRA||[]).forEach(function(e){LV.forEach(function(l){if(l.id===e.lv){(e.lessons||[]).forEach(function(x){l.lessons.push(x)})}})});
var LESSONS=[],WORD={},LMAP={};
LV.forEach(function(l){
  (l.lessons||[]).forEach(function(x){
    x.lv=l.id; LESSONS.push(x); LMAP[x.id]=x;
    (x.v||[]).forEach(function(w){
      if(!WORD[w[0]]) WORD[w[0]]={it:w[0],ar:w[1],lv:l.id,l:x.id};
    });
  });
});
var QMAP={};
LV.forEach(function(l){(l.lessons||[]).forEach(function(x){(x.q||[]).forEach(function(q){
 QMAP[q.q]={q:q,lv:l.id,l:x.id,t:x.t};
})})});
var SENT=[];
LV.forEach(function(l){(l.lessons||[]).forEach(function(x){(x.d||[]).forEach(function(line){
 var t=line[1];if(t&&t.length>8&&t.length<70&&/[a-z]/i.test(t))SENT.push({t:t,ar:line[2],lv:l.id,l:x.id});
})})});
function lvById(id){return LV.filter(function(l){return l.id===id})[0]}
function lvDone(l){return l.lessons.filter(function(x){return S.done[x.id]}).length}
function totalDone(){return LESSONS.filter(function(x){return S.done[x.id]}).length}
function startIdx(){var i=0;LV.forEach(function(l,k){if(l.id===S.start)i=k});return i}
function nextLesson(){
 var st=startIdx();
 for(var k=st;k<LV.length;k++){var l=LV[k];for(var j=0;j<l.lessons.length;j++){if(!S.done[l.lessons[j].id])return l.lessons[j]}}
 for(var i=0;i<LESSONS.length;i++){if(!S.done[LESSONS[i].id])return LESSONS[i]}
 return LESSONS[LESSONS.length-1];
}
var INT=[0,1,3,7,16,35];
function dueWords(){var d=dayNum(today());return Object.keys(S.srs).filter(function(k){return S.srs[k].due<=d&&WORD[k]}).sort(function(a,b){return (S.srs[a].due-S.srs[b].due)||((S.srs[a].box||0)-(S.srs[b].box||0))})}
function srsAdd(w){if(!S.srs[w])S.srs[w]={box:0,due:dayNum(today())+1};}
function srsGrade(w,ok){var s=S.srs[w]||(S.srs[w]={box:0,due:0});s.box=ok?Math.min(s.box+1,INT.length-1):0;s.due=dayNum(today())+Math.max(INT[s.box],1);save()}
function dueCount(){return dueWords().length}
function srsGrade2(w,kind){var s=S.srs[w]||(S.srs[w]={box:0,due:0});var k=+kind;s.box=(k===0)?0:Math.min((s.box||0)+(k===2?2:1),INT.length-1);s.due=dayNum(today())+Math.max(INT[s.box],1);save()}
function savePos(){if(!L)return;if(L.step>=5){if(S.pos&&S.pos.id===L.les.id){S.pos=null;save()}return}S.pos={id:L.les.id,step:L.step,qi:L.qi,qzi:L.qzi||0};save()}
function playWords(ws,i){if(!ws||i>=ws.length)return;speak(ws[i][0],0.9,function(){setTimeout(function(){playWords(ws,i+1)},180)})}
function lesSearchRows(qs){
 var q=dictNorm(qs||"");
 if(q.length<2)return '<div class="muted" style="padding:8px 0">اكتب كلمتين على الأقل — عربي أو إيطالي.</div>';
 var hits=[];
 LESSONS.forEach(function(x){var hay=dictNorm(x.t+" "+(x.it||"")+" "+x.lv);if(hay.indexOf(q)>=0)hits.push(x)});
 if(!hits.length)return '<div class="muted" style="padding:8px 0">مفيش درس فيه «'+esc(qs)+'».</div>';
 return hits.slice(0,12).map(function(x){
  return '<div class="les '+(S.done[x.id]?"done":"")+'" data-act="lesson" data-arg="'+x.id+'"><div class="dot">'+(S.done[x.id]?"✓":"▶")+'</div><div class="grow"><div class="t">'+esc(x.t)+' <span class="muted" style="font-size:11.5px">'+x.lv+'</span></div><div class="e it">'+esc(x.it)+'</div></div></div>';
 }).join("");
}
function backupNow(){
 try{
  var data=JSON.stringify({app:"andiamo",v:VER,at:new Date().toISOString(),state:S});
  var bl=new Blob([data],{type:"application/json"});
  var u=URL.createObjectURL(bl),a=document.createElement("a");
  a.href=u;a.download="andiamo-progress-"+today()+".json";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},5000);
  BK.msg="النسخة اتحفظت في التنزيلات";
 }catch(e){BK.msg="مقدرتش أحفظ النسخة"}
 render();
}
function restoreFile(file){
 if(!file)return;
 var fr=new FileReader();
 fr.onload=function(){
  try{
   var o=JSON.parse(fr.result),st=o&&(o.state||o);
   if(!st||typeof st!=="object"||(!st.done&&!st.srs&&!st.xp)){BK.msg="الملف مش نسخة صالحة من أنديامو";render();return}
   localStorage.setItem(LS,JSON.stringify(st));load();BK.msg="اترجعت نسختك";render();
  }catch(e){BK.msg="الملف مش مقروء";render()}
 };
 fr.readAsText(file);
}
function offSize(){
 if(!("caches" in window))return;
 caches.open(OFFC).then(function(c){return c.keys().then(function(ks){
  return Promise.all(ks.map(function(r){return c.match(r).then(function(res){return res?res.clone().blob().then(function(bb){return bb.size}):0}).catch(function(){return 0})}))
   .then(function(sz){OFF.size=sz.reduce(function(a,b){return a+b},0);if(V.n==="me")render()});
 })}).catch(function(){});
}
function srsGrade2(w,kind){var s=S.srs[w]||(S.srs[w]={box:0,due:0});var k=+kind;s.box=(k===0)?0:Math.min((s.box||0)+(k===2?2:1),INT.length-1);s.due=dayNum(today())+Math.max(INT[s.box],1);save()}
function savePos(){if(!L)return;if(L.step>=5){if(S.pos&&S.pos.id===L.les.id){S.pos=null;save()}return}S.pos={id:L.les.id,step:L.step,qi:L.qi,qzi:L.qzi||0};save()}
function playWords(ws,i){if(!ws||i>=ws.length)return;speak(ws[i][0],0.9,function(){setTimeout(function(){playWords(ws,i+1)},180)})}
function lesSearchRows(qs){
 var q=dictNorm(qs||"");
 if(q.length<2)return '<div class="muted" style="padding:8px 0">اكتب كلمتين على الأقل — عربي أو إيطالي.</div>';
 var hits=[];
 LESSONS.forEach(function(x){var hay=dictNorm(x.t+" "+(x.it||"")+" "+x.lv);if(hay.indexOf(q)>=0)hits.push(x)});
 if(!hits.length)return '<div class="muted" style="padding:8px 0">مفيش درس فيه «'+esc(qs)+'».</div>';
 return hits.slice(0,12).map(function(x){
  return '<div class="les '+(S.done[x.id]?"done":"")+'" data-act="lesson" data-arg="'+x.id+'"><div class="dot">'+(S.done[x.id]?"✓":"▶")+'</div><div class="grow"><div class="t">'+esc(x.t)+' <span class="muted" style="font-size:11.5px">'+x.lv+'</span></div><div class="e it">'+esc(x.it)+'</div></div></div>';
 }).join("");
}
function backupNow(){
 try{
  var data=JSON.stringify({app:"andiamo",v:VER,at:new Date().toISOString(),state:S});
  var bl=new Blob([data],{type:"application/json"});
  var u=URL.createObjectURL(bl),a=document.createElement("a");
  a.href=u;a.download="andiamo-progress-"+today()+".json";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},5000);
  BK.msg="النسخة اتحفظت في التنزيلات";
 }catch(e){BK.msg="مقدرتش أحفظ النسخة"}
 render();
}
function restoreFile(file){
 if(!file)return;
 var fr=new FileReader();
 fr.onload=function(){
  try{
   var o=JSON.parse(fr.result),st=o&&(o.state||o);
   if(!st||typeof st!=="object"||(!st.done&&!st.srs&&!st.xp)){BK.msg="الملف مش نسخة صالحة من أنديامو";render();return}
   localStorage.setItem(LS,JSON.stringify(st));load();BK.msg="اترجعت نسختك";render();
  }catch(e){BK.msg="الملف مش مقروء";render()}
 };
 fr.readAsText(file);
}
function offSize(){
 if(!("caches" in window))return;
 caches.open(OFFC).then(function(c){return c.keys().then(function(ks){
  return Promise.all(ks.map(function(r){return c.match(r).then(function(res){return res?res.clone().blob().then(function(bb){return bb.size}):0}).catch(function(){return 0})}))
   .then(function(sz){OFF.size=sz.reduce(function(a,b){return a+b},0);if(V.n==="me")render()});
 })}).catch(function(){});
}
function srsUpcoming(n){
 var d=dayNum(today()),out=[],later=0,i;
 for(i=0;i<n;i++)out.push(0);
 Object.keys(S.srs).forEach(function(k){
  if(!WORD[k])return;
  var dd=S.srs[k].due-d;
  if(dd<=0)out[0]++;else if(dd<n)out[dd]++;else later++;
 });
 return {days:out,later:later};
}

/* ---------- speech ---------- */
var CB={},cbN=0;
window.__ttsDone=function(id){var f=CB[id];if(f){delete CB[id];f()}};
function itVoice(){try{if(!window.speechSynthesis)return -1;var vs=(speechSynthesis.getVoices()||[]).filter(function(v){return /^it/i.test(v.lang)});return vs.length?1:0}catch(e){return -1}}
function speak(text,rate,done){
 rate=rate||S.set.rate||1;
 try{
  if(window.AndroidTTS){var id=++cbN;if(done)CB[id]=done;window.AndroidTTS.speak(text,rate,id);return}
  if(window.speechSynthesis){speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance(text);u.lang="it-IT";u.rate=Math.max(.5,Math.min(1.3,rate));
   var vs=(speechSynthesis.getVoices()||[]).filter(function(v){return /^it/i.test(v.lang)});
   if(vs[0])u.voice=vs[0];
   if(done){u.onend=done;u.onerror=function(){setTimeout(done,250)}}
   speechSynthesis.speak(u);return}
 }catch(e){}
 if(done)setTimeout(done,350);
}
function playSeq(lines,i){
 if(i>=lines.length)return;
 speak(lines[i][1],1,function(){setTimeout(function(){playSeq(lines,i+1)},200)});
}

/* ---------- views ---------- */
var SAVE_OK=true, RST=null, BK={msg:""}, LSQ="", V={n:"home",a:null}, RV={show:false,n:0,last:null}, CT={k:"all",msg:""}, OFF={st:"idle",n:0,tot:0}, OFFC="andiamo-offline", L=null, PL={i:0,ans:[],correct:0,done:false,ord:null}, DQ="";

function go(n,a){V={n:n,a:a};RV.show=false;render();try{window.scrollTo(0,0)}catch(e){}}

function ring(p){
 var r=32,c=2*Math.PI*r,off=c*(1-p/100);
 return '<div class="ring"><svg width="76" height="76"><circle cx="38" cy="38" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="7"/>'
 +'<circle cx="38" cy="38" r="'+r+'" fill="none" stroke="var(--green)" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'"/></svg><div class="pct">'+p+'%</div></div>';
}
function nav(){
 var items=[["home","home","الرئيسية"],["levels","book","المستويات"],["review","rev","المراجعة"],["me","user","أنا"]];
 return '<nav>'+items.map(function(i){return '<div class="'+(V.n===i[0]?"on":"")+'" data-act="go" data-arg="'+i[0]+'"><b>'+ic(i[1],21)+'</b>'+i[2]+'</div>'}).join("")+'</nav>';
}
function dailyWord(){
 var ks=Object.keys(WORD);if(!ks.length)return null;
 var nd=nextLesson(),pref=ks.filter(function(k){return WORD[k].lv===nd.lv});
 var pool=pref.length>3?pref:ks;
 return pool[dayNum(today())%pool.length];
}
function wordCard(w){
 if(!w)return "";
 var it=WORD[w];
 return '<div class="card"><div class="muted">كلمة اليوم</div><div class="wd"><div class="grow"><div class="big it">'+esc(w)+'</div><div class="muted">'+esc(it.ar)+' · '+it.lv+'</div></div>'
 +'<button class="ib" data-act="play" data-arg="'+esc(w)+'" aria-label="اسمع الكلمة">'+ic("snd",18)+'</button></div></div>';
}
function lvlRow(l){
 var d=lvDone(l),p=l.lessons.length?Math.round(100*d/l.lessons.length):0;
 return '<div class="lvl" data-act="level" data-arg="'+l.id+'"><div class="badge" style="background:'+l.color+'">'+l.id+'</div>'
 +'<div class="grow"><div class="nm">'+esc(l.name)+' <span class="muted it" style="font-size:12px">'+esc(l.it)+'</span></div>'
 +'<div class="sub">'+d+' / '+l.lessons.length+' دروس</div><div class="bar"><i style="width:'+p+'%;background:'+l.color+'"></i></div></div></div>';
}
function home(){
 var nd=nextLesson(),done=totalDone(),p=Math.round(100*done/LESSONS.length);
 var pos=(S.pos&&!S.done[S.pos.id]&&LMAP[S.pos.id])?S.pos:null;
 var pos=(S.pos&&!S.done[S.pos.id]&&LMAP[S.pos.id])?S.pos:null;
 return '<header class="top"><div class="brand"><span class="mark">A</span><div><b>أنديامو</b><small>إيطالي من الصفر للاحتراف</small></div></div>'
 +'<button class="ver" data-act="go" data-arg="changes">v'+VER+'</button></header>'
 +'<div class="card"><div class="row">'+ring(p)+'<div class="grow"><h2 style="margin:0">أهلاً بيك</h2>'
 +'<div class="muted">خلصت '+done+' من '+LESSONS.length+' درس</div>'
 +'<div class="muted">المستوى الحالي: '+nd.lv+'</div></div></div><div class="sep"></div>'
 +'<button class="btn" data-act="lesson" data-arg="'+nd.id+'">'+(done?"كمّل: ":"ابدأ: ")+esc(nd.t)+'</button></div>'
 +(pos?'<div class="card"><div class="row"><div class="grow"><b>كمّل من حيث وقفت</b><div class="muted">'+esc(LMAP[pos.id].t)+' · خطوة '+(Math.min(pos.step,4)+1)+' من 5</div></div><button class="ib" data-act="lesson" data-arg="'+pos.id+'">افتح</button></div></div>':'')
 +(pos?'<div class="card"><div class="row"><div class="grow"><b>كمّل من حيث وقفت</b><div class="muted">'+esc(LMAP[pos.id].t)+' · خطوة '+(Math.min(pos.step,4)+1)+' من 5</div></div><button class="ib" data-act="lesson" data-arg="'+pos.id+'">افتح</button></div></div>':'')
 +'<div class="stats"><div class="stat"><b>'+(S.streak||0)+'</b><span>يوم متتابع</span></div>'
 +'<div class="stat"><b>'+S.xp+'</b><span>نقطة</span></div>'
 +'<div class="stat"><b>'+Object.keys(S.srs).length+'</b><span>كلمة للمراجعة</span></div></div>'
 +wordCard(dailyWord())
 +'<div class="card"><div class="row"><div class="grow"><h3 style="margin:0">مش عارف تبدأ منين؟</h3><div class="muted">12 سؤال يحدّدوا مستواك في دقيقتين</div></div><button class="ib" data-act="go" data-arg="place">اختبر نفسك</button></div></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="dict" style="flex:1">القاموس</button><button class="btn alt" data-act="go" data-arg="listen" style="flex:1">السماع</button><button class="btn alt" data-act="go" data-arg="review" style="flex:1">المراجعة</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="verbs" style="flex:1">تصريف الأفعال</button><button class="btn alt" data-act="go" data-arg="reads" style="flex:1">القراءات</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="phrase" style="flex:1">عبارات السفر</button></div>'
 +'<div class="card"><h2>المستويات</h2>'+LV.map(lvlRow).join("")+'</div>'
 +'<div class="sitefoot"><div class="mm sm">MM</div><div class="owner">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</div><div class="foot" style="padding:0">أنديامو v'+VER+' · تعليم الإيطالية بالعربي</div></div>';
}
function levels(){
 return '<header class="top"><div class="brand"><span class="mark">A</span><div><b>المستويات</b><small>من A1 للإتقان C2</small></div></div></header>'
 +'<div class="card"><p class="muted" style="margin:0">المنهج مبني على الإطار الأوروبي المرجعي (CEFR): كل مستوى فيه دروس مفردات وقاعدة وحوار وتمرين، ومحتوى المستويات الأعلى بيبني على اللي قبله.</p></div>'
 +'<div class="card"><h2>دوّر على درس</h2><input id="lsq" data-input="lsearch" value="'+esc(LSQ)+'" placeholder="مثال: الماضي، ristorante، حروف الجر" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)"><div id="lres" style="margin-top:8px">'+lesSearchRows(LSQ)+'</div></div>'
 +'<div class="card"><h2>دوّر على درس</h2><input id="lsq" data-input="lsearch" value="'+esc(LSQ)+'" placeholder="مثال: الماضي، ristorante، حروف الجر" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)"><div id="lres" style="margin-top:8px">'+lesSearchRows(LSQ)+'</div></div>'
 +'<div class="card">'+LV.map(lvlRow).join("")+'</div>';
}
function level(id){
 var l=lvById(id);if(!l)return home();
 var d=lvDone(l);
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="levels">→</button><div><b>'+l.id+' · '+esc(l.name)+'</b><small class="it">'+esc(l.it)+'</small></div></div></header>'
 +'<div class="card"><p style="margin:0">'+esc(l.desc)+'</p><div class="muted" style="margin-top:8px">'+d+' / '+l.lessons.length+' دروس مكتملة</div></div>'
 +'<div class="card">'+l.lessons.map(function(x){
   var dn=!!S.done[x.id];
   return '<div class="les '+(dn?"done":"")+'" data-act="lesson" data-arg="'+x.id+'"><div class="dot">'+(dn?"✓":"▶")+'</div><div class="grow"><div class="t">'+esc(x.t)+'</div><div class="e it">'+esc(x.it)+'</div></div></div>';
 }).join("")+'</div>';
}

/* ---------- الاختبار السريع بعد الدرس ---------- */
function buildQuiz(les){
 var pool=(les.v||[]).map(function(w){return {it:w[0],ar:w[1]}});
 if(pool.length<3)return [];
 var all=Object.keys(WORD).map(function(k){return {it:k,ar:WORD[k].ar}});
 var picks=order(pool.length).slice(0,Math.min(4,pool.length)),qs=[],seen={};
 picks.forEach(function(pi,pos){
  var w=pool[pi];if(!w||seen[w.it])return;seen[w.it]=1;
  var dir=pos%2===0,correct=dir?w.ar:w.it,opts=[correct],guard=0;
  while(opts.length<3&&guard<400){
   guard++;
   var c=all[Math.floor(Math.random()*all.length)];
   if(!c)continue;
   var v=dir?c.ar:c.it;
   if(!v||opts.indexOf(v)>=0)continue;
   opts.push(v);
  }
  if(opts.length<3)return;
  var ord=order(opts.length),o=ord.map(function(k){return opts[k]}),a=ord.indexOf(0);
  qs.push({q:dir?("إيه معنى «"+w.it+"»؟"):("إزاي تقول «"+w.ar+"» بالإيطالي؟"),o:o,a:a,e:dir?("«"+w.it+"» = "+w.ar):("«"+w.ar+"» = "+w.it),w:w.it});
 });
 return qs;
}
function qzPick(k){
 if(!L||L.qza)return;
 var qz=L.qz||[],cur=qz[L.qzi];if(!cur)return;
 L.qzp=k;L.qza=true;
 var ok=L.qzord[k]===cur.a;rec(ok);
 if(ok){L.qzok++;addXp(2)}
 if(cur.w){if(ok)srsGrade(cur.w,true);else S.srs[cur.w]={box:0,due:dayNum(today())};save()}
 save();render();
}

/* ---------- الشهادة ---------- */
function lvPct(l){var d=lvDone(l);return l.lessons.length?Math.round(100*d/l.lessons.length):0}
function lvExam(id){return (S.exam&&S.exam[id])||0}
function lvCertOk(id){var l=lvById(id);if(!l)return false;return lvDone(l)===l.lessons.length&&lvExam(id)>=70}
function allCertOk(){return LV.every(function(l){return lvCertOk(l.id)})}
function certKeyLabel(k){
 if(k==="all")return "الكورس كامل · من A1 إلى C2";
 var l=lvById(k);return l?(k+" · "+l.name):k;
}
function certPct(k){return k==="all"?Math.round(100*totalDone()/LESSONS.length):lvPct(lvById(k))}
function certIssue(k){
 S.cert=S.cert||{};
 if(!S.cert[k]){S.cert[k]={date:today(),pct:certPct(k)};save()}
 return S.cert[k];
}
function certDateAr(iso){var p=String(iso).split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function certPage(){
 var aok=allCertOk(),ap=Math.round(100*totalDone()/LESSONS.length);
 var rows=LV.map(function(l){
  var ok=lvCertOk(l.id),d=lvDone(l),ex=lvExam(l.id),p=lvPct(l),need=[];
  if(d<l.lessons.length)need.push("فاضل "+(l.lessons.length-d)+" درس");
  if(ex<70)need.push("امتحان المستوى 70% أو أكتر");
  var can=ok&&!!(S.name&&S.name.trim());
  return '<div class="lvl" '+(can?'data-act="certopen" data-arg="'+l.id+'"':'')+'>'
   +'<div class="badge" style="background:'+(ok?l.color:"var(--muted)")+'">'+(ok?"✓":l.id)+'</div>'
   +'<div class="grow"><div class="nm">'+l.id+' · '+esc(l.name)+(ok?' <span class="pill">جاهزة</span>':'')+'</div>'
   +'<div class="sub">'+(ok?(can?"اضغط تفتح الشهادة":"اكتب اسمك الأول"):need.join(" · "))+'</div>'
   +'<div class="bar"><i style="width:'+p+'%;background:'+l.color+'"></i></div></div></div>';
 }).join("");
 return '<header class="top"><div class="brand"><span class="mark" style="background:var(--gold)">'+ic("book",22)+'</span><div><b>الشهادة</b><small>بتتفتح بعد ما تخلص فعلاً</small></div></div></header>'
 +'<div class="card"><h2>اسمك على الشهادة</h2>'
 +'<input id="nm" data-input="name" value="'+esc(S.name||"")+'" placeholder="اكتب اسمك زي ما تحب يظهر على الشهادة" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)">'
 +'<div class="muted" style="margin-top:6px">'+(S.name&&S.name.trim()?"الاسم محفوظ وهيتكتب على الشهادة":"محتاج تكتب اسمك قبل ما الشهادة تتفتح")+'</div></div>'
 +'<div class="card"><div class="row"><div class="grow"><b>شهادة الكورس كامل</b><div class="muted">'+(aok?"جاهزة — كل المستويات خلصت وكل الامتحانات عدّت":"لازم تخلص دروس المستويات الستة وتعدّي امتحان كل مستوى بـ70% أو أكتر")+'</div>'
 +(aok?'<div class="bar" style="margin-top:8px"><i style="width:100%"></i></div>':'<div class="bar" style="margin-top:8px"><i style="width:'+ap+'%"></i></div>')+'</div>'
 +(aok&&S.name&&S.name.trim()?'<button class="ib" data-act="certopen" data-arg="all">افتح</button>':'<b dir="ltr">'+ap+'%</b>')+'</div></div>'
 +'<div class="card"><h2>شهادات المستويات</h2>'+rows+'</div>'
 +'<div class="card"><div class="muted">الشهادة فيها اسمك وتاريخ الإتمام ونسبة إنجازك، وعليها علامة MM واسم صاحب التطبيق. تقدر تحفظها صورة أو PDF أو تشاركها من هنا.</div></div>';
}
function certView(k){
 var ok=(k==="all")?allCertOk():lvCertOk(k);
 if(!ok||!(S.name&&S.name.trim()))return certPage();
 var c=certIssue(k),pct=c.pct;
 return '<header class="top noprint"><div class="brand"><button class="ib" data-act="go" data-arg="cert">→</button><div><b>الشهادة</b><small>'+esc(certKeyLabel(k))+'</small></div></div></header>'
 +'<div class="certwrap"><div class="cert" id="certcard">'
 +'<div class="mm lg" style="margin:0 auto 10px">MM</div>'
 +'<div class="ctitle">شهادة إتمام</div>'
 +'<div class="csub">أنديامو · تعلّم الإيطالية من الصفر للاحتراف</div>'
 +'<div class="cfor">تُمنح هذه الشهادة إلى</div>'
 +'<div class="cname">'+esc(S.name)+'</div>'
 +'<div class="cline"></div>'
 +'<div class="clv">'+esc(certKeyLabel(k))+'</div>'
 +'<div class="cmeta"><div><b dir="ltr">'+pct+'%</b><span>نسبة الإنجاز</span></div><div><b dir="ltr">'+certDateAr(c.date)+'</b><span>تاريخ الإتمام</span></div></div>'
 +'<div class="cown"><b>محمد ماجد · مالك ومطوّر</b><small>ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</small></div>'
 +'</div></div>'
 +'<div class="noprint"><button class="btn" data-act="certsave">حفظ الشهادة كصورة</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="certshare">مشاركة الشهادة</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="certpdf">حفظ PDF (طباعة)</button>'
 +(CT.msg?'<div class="muted" style="margin-top:10px;text-align:center">'+esc(CT.msg)+'</div>':'')+'</div>';
}
function rrect(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.lineTo(px+w-r,py);x.quadraticCurveTo(px+w,py,px+w,py+r);x.lineTo(px+w,py+h-r);x.quadraticCurveTo(px+w,py+h,px+w-r,py+h);x.lineTo(px+r,py+h);x.quadraticCurveTo(px,py+h,px,py+h-r);x.lineTo(px,py+r);x.quadraticCurveTo(px,py,px+r,py);x.closePath()}
function certCanvas(k){
 var c=document.createElement("canvas");c.width=1240;c.height=1754;
 var x=c.getContext("2d"),c2=certIssue(k),pct=c2.pct;
 x.textAlign="center";x.textBaseline="middle";
 x.fillStyle="#FAF4E8";x.fillRect(0,0,1240,1754);
 x.strokeStyle="#0F5A45";x.lineWidth=12;x.strokeRect(46,46,1148,1662);
 x.strokeStyle="#D9A93C";x.lineWidth=3;x.strokeRect(70,70,1100,1614);
 x.fillStyle="#0F5A45";rrect(x,556,150,128,128,30);x.fill();
 x.fillStyle="#FAF4E8";x.font="italic 66px Georgia, 'Times New Roman', serif";x.fillText("MM",620,216);
 x.fillStyle="#0F5A45";x.font="bold 66px 'Segoe UI', Tahoma, sans-serif";x.fillText("شهادة إتمام",620,352);
 x.fillStyle="#7A7264";x.font="28px 'Segoe UI', Tahoma, sans-serif";x.fillText("أنديامو · تعلّم الإيطالية من الصفر للاحتراف",620,404);
 x.strokeStyle="#D9A93C";x.lineWidth=2;x.beginPath();x.moveTo(420,444);x.lineTo(820,444);x.stroke();
 x.fillStyle="#221F1A";x.font="bold 44px 'Segoe UI', Tahoma, sans-serif";x.fillText(certKeyLabel(k),620,510);
 x.fillStyle="#7A7264";x.font="32px 'Segoe UI', Tahoma, sans-serif";x.fillText("تُمنح هذه الشهادة إلى",620,610);
 x.fillStyle="#0F5A45";x.font="bold 74px 'Segoe UI', Tahoma, sans-serif";x.fillText(S.name||"",620,700);
 x.strokeStyle="#E8DFCC";x.lineWidth=2;x.beginPath();x.moveTo(280,762);x.lineTo(960,762);x.stroke();
 x.fillStyle="#221F1A";x.font="bold 40px 'Segoe UI', Tahoma, sans-serif";x.fillText("نسبة الإنجاز "+pct+"%",620,832);
 x.fillStyle="#7A7264";x.font="28px 'Segoe UI', Tahoma, sans-serif";x.fillText("تاريخ الإتمام: "+certDateAr(c2.date),620,884);
 x.fillStyle="#221F1A";x.font="bold 34px 'Segoe UI', Tahoma, sans-serif";x.fillText("محمد ماجد · مالك ومطوّر",620,1500);
 x.fillStyle="#7A7264";x.font="22px Georgia, 'Times New Roman', serif";x.fillText("ENG/ MOHAMED MAGED · OWNER & DEVELOPER",620,1544);
 x.fillStyle="#7A7264";x.font="20px 'Segoe UI', Tahoma, sans-serif";x.fillText("أنديامو · تعليم الإيطالية بالعربي",620,1600);
 return c;
}
function certSave(){
 var c=certCanvas(CT.k);
 c.toBlob(function(b){
  if(!b){CT.msg="مقدرتش أجهّز الصورة";render();return}
  var u=URL.createObjectURL(b),a=document.createElement("a");
  a.href=u;a.download="andiamo-certificate.png";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},5000);
  CT.msg="الصورة اتحفظت في التنزيلات";render();
 },"image/png");
}
function certShare(){
 var c=certCanvas(CT.k);
 c.toBlob(function(b){
  if(!b){CT.msg="مقدرتش أجهّز الصورة";render();return}
  var f=null;
  try{f=new File([b],"andiamo-certificate.png",{type:"image/png"})}catch(e){f=null}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){
   navigator.share({files:[f],title:"شهادة أنديامو"}).then(function(){CT.msg="تمت المشاركة";render()}).catch(function(){CT.msg="المشاركة اتلغت";render()});
  }else{CT.msg="المشاركة مش متاحة هنا — احفظ الصورة وشاركها من معرض الصور";render()}
 },"image/png");
}

/* ---------- الاستخدام من غير نت ---------- */
function offFiles(){
 var out=["./","./index.html","./style.css","./app.js","./manifest.json","./icon-192.png","./icon-512.png"];
 var ss=document.querySelectorAll("script[src]");
 for(var i=0;i<ss.length;i++){var src=ss[i].getAttribute("src");if(src&&src.indexOf("data/")===0)out.push("./"+src)}
 return out;
}
function offDownload(){
 if(!("caches" in window)){OFF={st:"no",n:0,tot:0};render();return}
 var files=offFiles();
 OFF={st:"busy",n:0,tot:files.length};render();
 caches.open(OFFC).then(function(c){
  var done=0;
  return files.reduce(function(pr,f){
   return pr.then(function(){return c.add(f).then(function(){done++}).catch(function(){})});
  },Promise.resolve()).then(function(){
   return c.keys().then(function(ks){
    OFF={st:ks.length>=files.length?"done":"part",n:ks.length,tot:files.length};render();offSize();offSize();
   });
  });
 }).catch(function(){OFF={st:"err",n:0,tot:files.length};render()});
}
function offProbe(){
 if(!("caches" in window)){OFF={st:"no",n:0,tot:0};return}
 var tot=offFiles().length;
 caches.open(OFFC).then(function(c){return c.keys()}).then(function(ks){
  var st=ks.length===0?"idle":(ks.length>=tot?"done":"part");
  if(st!==OFF.st||ks.length!==OFF.n){OFF={st:st,n:ks.length,tot:tot};if(V.n==="me")render();offSize()}
 }).catch(function(){});
}
function offCard(){
 if(OFF.st==="no")return '<div class="muted">المتصفح ده مش بيدعم الحفظ للأوفلاين. النسخة المثبتة (APK) فيها كل الدروس جواها فبتشتغل من غير نت.</div>';
 if(OFF.st==="busy")return '<div class="muted">بيحفظ '+OFF.tot+' ملف… استنى لحظة.</div>';
 if(OFF.st==="done")return '<div class="row"><div class="grow"><b>محفوظ على الجهاز</b><div class="muted">'+OFF.n+' ملف'+(OFF.size?' · '+Math.max(1,Math.round(OFF.size/1024))+' كيلو':'')+' · الدروس والقواعد والحوارات شغالة من غير نت</div></div><button class="ib" data-act="offload">تحديث</button></div>'
 +'<div class="row" style="margin-top:10px"><div class="grow muted" style="font-size:12.5px">مش محتاج المساحة دي؟ امسحها في أي وقت والتطبيق يرجع يشتغل من النت.</div><button class="ib" data-act="offclear">امسح</button></div>';
 if(OFF.st==="part")return '<div class="row"><div class="grow"><b>محفوظ جزء</b><div class="muted">'+OFF.n+' من '+OFF.tot+' ملف · كمّل التحميل عشان كل حاجة تشتغل أوفلاين</div></div><button class="ib" data-act="offload">كمّل</button></div>';
 if(OFF.st==="err")return '<div class="row"><div class="grow"><b>التحميل ما كملش</b><div class="muted">جرّب تاني وانت متصل بالنت</div></div><button class="ib" data-act="offload">جرّب تاني</button></div>';
 return '<div class="row"><div class="grow"><b>نزّل كل الدروس</b><div class="muted">'+offFiles().length+' ملف · بعدها التطبيق يشتغل من غير نت</div></div><button class="ib" data-act="offload">نزّل</button></div>';
}

function startLesson(id,fresh){
 var les=LMAP[id];if(!les)return;
 var st=0,qi=0,qzi=0;
 if(!fresh&&S.pos&&S.pos.id===id&&!S.done[id]){st=Math.max(0,Math.min(S.pos.step||0,4));qi=S.pos.qi||0;qzi=S.pos.qzi||0}
 L={les:les,step:st,qi:qi,correct:0,picked:-1,answered:false,opts:null,qz:buildQuiz(les),qzi:qzi,qzok:0,qzp:-1,qza:false,qzord:null,lesPct:null};
 V={n:"lesson",a:id};render();try{window.scrollTo(0,0)}catch(e){}
}
function lesson(){
 if(!L)return home();
 var l=L.les,s=L.step,steps=["المفردات","القاعدة","الحوار","تمرين","اختبار"],body="";
 var head='<header class="top"><div class="brand"><button class="ib" data-act="back" aria-label="رجوع">→</button><div><b style="font-size:15px">'+esc(l.t)+'</b><small class="it">'+esc(l.it)+'</small></div></div>'
  +'<button class="ver" data-act="go" data-arg="level:'+l.lv+'">إغلاق</button></header>';
 var tabs='<div class="tabs">'+steps.map(function(t,i){return '<span class="'+(i===s?"on":"")+'">'+t+'</span>'}).join("")+'</div>';
 if(s===0){
  body='<div class="card"><h2>'+esc(l.t)+'</h2><div class="muted">'+l.v.length+' كلمة · اضغط زر الصوت تسمع النطق</div><div class="sep"></div>'
   +l.v.map(function(w){return '<div class="vocab"><div class="w it">'+esc(w[0])+'</div><div class="m">'+esc(w[1])+'</div><button class="ib" data-act="wslow" data-arg="'+esc(w[0])+'" title="بطيء" aria-label="اسمع ببطء">0.6×</button><button class="ib" data-act="play" data-arg="'+esc(w[0])+'" aria-label="اسمع الكلمة">'+ic("snd",18)+'</button></div>'}).join("")
   +'</div><button class="btn alt" data-act="wall" style="margin-bottom:8px">اسمع كل الكلمات ورا بعض</button><button class="btn" data-act="next">القاعدة ›</button>';
 }else if(s===1){
  var g=l.g||{t:"",b:"",l:[],n:""};
  body='<div class="card"><h2>'+esc(g.t)+'</h2><p>'+esc(mix(g.b))+'</p><div class="gram"><ul>'
   +(g.l||[]).map(function(x){var z=String(x),k=z.indexOf(" \u2014 ");if(k>0){return '<li><span class="it" dir="ltr" style="display:block;font-size:14px">'+esc(z.slice(0,k))+'</span><span class="muted">'+esc(z.slice(k+3))+'</span></li>'}return '<li dir="auto">'+esc(mix(z))+'</li>'}).join("")+'</ul></div>'
   +(g.n?'<p class="muted" style="margin-top:10px">'+esc(mix(g.n))+'</p>':'')+'</div>'
   +'<button class="btn" data-act="next">الحوار ›</button>';
 }else if(s===2){
  body='<div class="card"><h2>حوار: '+esc(l.it)+'</h2><button class="btn alt" data-act="playall">▶ اسمع الحوار كله</button><div class="sep"></div>'
   +(l.d||[]).map(function(x,i){return '<div class="dlg"><div class="who">'+esc(x[0])+'</div><div class="say"><div class="it">'+esc(mix(x[1]))+'</div><div class="ar">'+esc(x[2])+'</div></div><button class="ib" data-act="play" data-arg="'+esc(x[1])+'" aria-label="اسمع الجملة">'+ic("snd",18)+'</button></div>'}).join("")
   +'</div><button class="btn" data-act="next">التمرين ›</button>';
 }else if(s===3){
  var qs=l.q||[],cur=qs[L.qi];
  if(!cur){body='<div class="card">لا يوجد تمرين.</div>';}
  else{
   if(!L.opts){
    var idx=cur.o.map(function(_,i){return i});
    for(var i=idx.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=idx[i];idx[i]=idx[j];idx[j]=t}
    L.opts=idx;
   }
   body='<div class="card"><div class="muted">سؤال '+(L.qi+1)+' من '+qs.length+' · صح '+L.correct+'</div>'
    +'<h2 style="margin-top:6px">'+esc(mix(cur.q))+'</h2>'
    +L.opts.map(function(oi,k){
      var cls="qopt";
      if(L.answered){ if(oi===cur.a)cls+=" ok"; else if(k===L.picked)cls+=" no"; }
      else if(k===L.picked)cls+=" sel";
      return '<button class="'+cls+'" data-act="pick" data-arg="'+k+'">'+esc(cur.o[oi])+'</button>';
    }).join("")
    +(L.answered?'<div class="exp">'+esc(mix(cur.e))+'</div>':'')
    +'</div>'
    +(L.answered?'<button class="btn" data-act="next">'+(L.qi+1<qs.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
  }
 }else if(s===4){
  var qz=L.qz||[],qc=qz[L.qzi];
  if(!qc){
   body='<div class="card center"><p class="muted">الدرس ده مفيهوش كلمات كفاية لاختبار سريع.</p><button class="btn" data-act="next">شوف النتيجة ›</button></div>';
  }else{
   if(!L.qzord){L.qzord=order(qc.o.length)}
   body='<div class="card"><div class="muted">اختبار سريع · سؤال '+(L.qzi+1)+' من '+qz.length+' · صح '+L.qzok+'</div>'
    +'<h2 style="margin-top:6px">'+esc(mix(qc.q))+'</h2>'
    +L.qzord.map(function(oi,k){
      var cls="qopt";
      if(L.qza){if(oi===qc.a)cls+=" ok";else if(k===L.qzp)cls+=" no";}
      else if(k===L.qzp)cls+=" sel";
      return '<button class="'+cls+'" data-act="pick" data-arg="'+k+'">'+esc(mix(qc.o[oi]))+'</button>';
    }).join("")
    +(L.qza?'<div class="exp">'+esc(mix(qc.e))+'</div>':'')
    +'</div>'
    +(L.qza?'<button class="btn" data-act="next">'+(L.qzi+1<qz.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
  }
 }else{
  var tot=(l.q||[]).length,pctq=(L.lesPct!=null)?L.lesPct:(tot?Math.round(100*L.correct/tot):100);
  var qzt=(L.qz||[]).length,qzp=qzt?Math.round(100*L.qzok/qzt):null;
  body='<div class="card center"><h2 style="font-size:34px;margin:6px 0">'+pctq+'%</h2><div class="muted">نتيجة تمرين الدرس</div>'
   +'<p class="muted">'+L.correct+' من '+tot+' صح</p>'
   +(qzp!==null?'<div class="sep"></div><div class="big" style="font-size:24px">'+qzp+'%</div><div class="muted">الاختبار السريع · '+L.qzok+' من '+qzt+'</div>':'')
   +'<div class="sep"></div>'
   +'<p class="muted">كلمات الدرس دخلت جدول المراجعة، وأول ميعاد ليها بكرة.</p>'
   +'<button class="btn" data-act="go" data-arg="home">رجوع للرئيسية</button>'
   +'<div style="height:8px"></div>'
   +'<button class="btn alt" data-act="restart">أعد الدرس</button></div>';
 }
 return head+tabs+body;
}
function nextStep(){
 if(!L)return;
 setTimeout(function(){savePos()},0);
 setTimeout(function(){savePos()},0);
 if(L.step===3){
  var qs=L.les.q||[];
  if(L.qi+1<qs.length){L.qi++;L.picked=-1;L.answered=false;L.opts=null;}
  else{
   var tot=qs.length;
   L.lesPct=tot?Math.round(100*L.correct/tot):100;
   if(!S.done[L.les.id]){S.done[L.les.id]=1;addXp(10+L.correct*3);(L.les.v||[]).forEach(function(w){srsAdd(w[0])});save()}
   if((L.qz||[]).length){L.step=4;L.qzi=0;L.qzok=0;L.qzp=-1;L.qza=false;L.qzord=null}
   else L.step=5;
  }
 }else if(L.step===4){
  var zs=L.qz||[];
  if(L.qzi+1<zs.length){L.qzi++;L.qzp=-1;L.qza=false;L.qzord=null;}
  else{
   var zt=zs.length,zp=zt?Math.round(100*L.qzok/zt):0;
   S.qz=S.qz||{};S.qz[L.les.id]=zp;save();
   L.step=5;
  }
 }else L.step++;
 render();try{window.scrollTo(0,0)}catch(e){}
}
function pick(k){
 if(!L)return;
 setTimeout(function(){savePos()},0);
 setTimeout(function(){savePos()},0);
 if(L.step===4)return qzPick(k);
 if(L.answered)return;
 var cur=L.les.q[L.qi];
 L.picked=k;L.answered=true;
 if(L.opts[k]===cur.a){L.correct++;addXp(2)}
 else{S.miss[cur.q]=1;save()}
 render();
}
function review(){
 var due=dueWords();
 var head='<header class="top"><div class="brand"><span class="mark" style="background:var(--terra)">'+ic("rev",22)+'</span><div><b>المراجعة</b><small>تكرار متباعد للكلمات</small></div></div></header>';
 if(!due.length){
  return head+'<div class="card center"><div style="color:var(--green)">'+ic("rev",40)+'</div><h2>مفيش كلمات مستحقة</h2>'
  +'<p class="muted">الكلمات اللي بتتعلمها بترجع لك في مواعيد محسوبة: بكرة، بعد 3 أيام، بعد أسبوع…</p>'
  +'<button class="btn" data-act="go" data-arg="levels">اختار مستوى وابدأ</button></div>';
 }
 var w=due[0],it=WORD[w];
 return head+'<div class="card center"><div class="muted">باقي '+due.length+' كلمة</div>'
  +'<div class="it" style="font-size:34px;margin:18px 0">'+esc(w)+'</div>'
  +(RV.show?'<div class="big" style="font-size:20px">'+esc(it.ar)+'</div><div class="muted">'+it.lv+'</div>':'<button class="btn alt" data-act="reveal">اعرض المعنى</button>')
  +'<div class="row" style="justify-content:center;margin-top:14px"><button class="ib" data-act="play" data-arg="'+esc(w)+'">'+ic("snd",18)+' اسمع</button></div></div>'
  +(RV.show?'<div class="row"><button class="btn alt" data-act="grade" data-arg="0">صعبة</button><button class="btn" data-act="grade" data-arg="1">عرفتها</button><button class="btn alt" data-act="grade" data-arg="2">سهلة</button></div>':'')
  +(it&&it.l?'<div class="center" style="margin-top:10px"><button class="ib" data-act="lesson" data-arg="'+it.l+'">افتح درس الكلمة</button></div>':'');
}
function me(){
 var p=Math.round(100*totalDone()/LESSONS.length);
 return '<header class="top"><div class="brand"><span class="mark" style="background:var(--terra)">'+ic("user",22)+'</span><div><b>أنا</b><small>تقدمك وإعداداتك</small></div></div></header>'
 +'<div class="card"><div class="row">'+ring(p)+'<div class="grow"><div class="big" style="font-size:20px">'+S.xp+' نقطة</div><div class="muted">'+totalDone()+' درس مكتمل · '+(S.streak||0)+' يوم متتابع</div></div></div></div>'
 +'<div class="card"><h2>الإعدادات</h2>'
 +'<div class="row"><div class="grow">الوضع الليلي</div><button class="ib" data-act="dark">'+(S.set.dark?"مفعّل":"مقفول")+'</button></div><div class="sep"></div>'
 +'<div class="row"><div class="grow">سرعة النطق</div>'
 +[0.7,1,1.2].map(function(r){return '<button class="ib" data-act="rate" data-arg="'+r+'" style="'+(S.set.rate===r?"border-color:var(--green);font-weight:700":"")+'">'+r+'×</button>'}).join(" ")+'</div>'
 +'<div class="sep"></div>'
 +'<div class="row"><div class="grow">حجم الخط</div>'
 +[[0,"عادي"],[1,"كبير"],[2,"أكبر"]].map(function(f){return '<button class="ib" data-act="fs" data-arg="'+f[0]+'" style="'+((S.set.fs||0)===f[0]?"border-color:var(--green);font-weight:700":"")+'">'+f[1]+'</button>'}).join(" ")+'</div>'
 +(itVoice()===0?'<div class="sep"></div><div class="muted" style="font-size:12.5px">مفيش صوت إيطالي متسطّب على الجهاز. النطق هيطلع بالصوت الافتراضي وممكن ينطق غلط، وتقدر تسطّب صوت إيطالي من إعدادات الجهاز.</div>':'')
 +'</div>'
 +badgesCard()
 +'<div class="card"><div class="row"><div class="mm sm">MM</div><div class="grow"><div class="owner" style="text-align:start">ENG/ MOHAMED MAGED</div><div class="muted" style="font-size:12px">صاحب التطبيق ومصمّمه</div></div><button class="ib" data-act="go" data-arg="about">عن التطبيق</button></div></div>'
 +'<button class="btn alt" data-act="go" data-arg="mist">دفتر أخطائي ('+Object.keys(S.miss).length+')</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="go" data-arg="place">اختبار تحديد المستوى</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="go" data-arg="changes">سجل التحديثات (v'+VER+')</button></div>'
 +'<div class="card"><button class="btn alt" data-act="reset">مسح كل التقدّم</button></div>';
}
function aboutView(){
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="me" aria-label="رجوع">\u2192</button><div><b>عن التطبيق</b><small>v'+VER+'</small></div></div></header>'
 +'<div class="card center"><div class="mm lg" style="margin:0 auto 12px">MM</div>'
 +'<h2 style="margin:0">أنديامو</h2><div class="muted">كورس إيطالي كامل بالعربي من A1 للإتقان C2</div>'
 +'<div class="sep"></div><div class="owner">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</div>'
 +'<div class="muted" style="font-size:12.5px;margin-top:6px">صاحب التطبيق ومصمّمه</div></div>'
 +'<div class="card"><h2>المحتوى</h2><p class="muted">'+LESSONS.length+' درس و'+Object.keys(WORD).length+' كلمة عبر 6 مستويات (A1–C2)، مع حوارات ونطق وتمارين وامتحانات مستوى.</p>'
 +'<p class="muted">يعمل بدون إنترنت بعد أول فتح. النطق بيستخدم صوت الجهاز الإيطالي.</p>'
 +'<div class="sep"></div><div class="row"><div class="grow muted">الإصدار</div><b>v'+VER+'</b></div></div>'
 +'<div class="card"><button class="btn alt" data-act="go" data-arg="changes">سجل التحديثات</button></div>';
}
function placeView(){
 var Q=window.PLACE||[],head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>اختبار تحديد المستوى</b><small>12 سؤال · A1 إلى C2</small></div></div></header>';
 if(PL.done){
  var r=placeResult();
  return head+'<div class="card center"><div class="muted">نتيجتك</div><h2 style="font-size:30px;margin:6px 0">'+PL.correct+' من '+Q.length+'</h2>'
   +'<p>المستوى المناسب للبداية: <b>'+r.start+'</b></p><p class="muted">'+esc(r.why)+'</p>'
   +'<div class="sep"></div><button class="btn" data-act="startlevel" data-arg="'+r.start+'">ابدأ من '+r.start+'</button>'
   +'<div style="height:8px"></div><button class="btn alt" data-act="placereset">أعد الاختبار</button></div>';
 }
 var q=Q[PL.i];
 if(!PL.ord)PL.ord=order(q.o.length);
 return head+'<div class="card"><div class="muted">سؤال '+(PL.i+1)+' من '+Q.length+' · '+q.lv+'</div>'
  +'<h2 style="margin-top:6px">'+esc(mix(q.q))+'</h2>'
  +PL.ord.map(function(oi,k){return '<button class="qopt" data-act="placepick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>'}).join("")
  +'</div>';
}
function placeResult(){
 var Q=window.PLACE||[],per={},order=["A1","A2","B1","B2","C1","C2"];
 Q.forEach(function(q,i){per[q.lv]=(per[q.lv]||0)+(PL.ans[i]===q.a?1:0)});
 var start="A1",why="مفيش إجابات صح كفاية في A1، فالأفضل تبدأ من الأساسيات.";
 for(var i=0;i<order.length;i++){
  var lv=order[i];
  if((per[lv]||0)===2){ if(i+1<order.length){start=order[i+1];why="جاوبت صح على مستوى "+lv+" كامل، فبنبدأ من "+start+".";} else {start="C2";why="جاوبت صح على كل حاجة — ابدأ من C2 وراجع اللي تحبه.";} }
  else { if(i===0){start="A1";why="لسه محتاج الأساسيات: ابدأ من A1.";} break; }
 }
 return {start:start,why:why};
}
var MQ={list:null,i:0,pick:-1,ans:false,ok:0};
function mistList(){return Object.keys(S.miss).filter(function(k){return QMAP[k]}).map(function(k){return QMAP[k]})}
function mistView(){
 var L2=mistList();
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>دفتر أخطائي</b><small>الأسئلة اللي غلطت فيها</small></div></div></header>';
 if(!L2.length)return head+'<div class="card center"><div style="color:var(--green)">'+ic("rev",36)+'</div><h2>الدفتر فاضي</h2><p class="muted">أي سؤال تغلط فيه في التمارين بيتسجّل هنا، وتقدر تراجعه لوحده.</p><button class="btn" data-act="go" data-arg="levels">ابدأ درس</button></div>';
 return head+'<div class="card"><div class="muted">'+L2.length+' سؤال محتاج مراجعة</div><button class="btn" data-act="miststart" style="margin-top:10px">اختبرني في أخطائي</button></div>'
  +'<div class="card">'+L2.map(function(x){
    var q=x.q;
    return '<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div style="font-weight:700">'+esc(q.q)+'</div>'
     +'<div class="muted" style="margin-top:4px">الصح: <b style="color:var(--ok)">'+esc(q.o[q.a])+'</b> · '+x.lv+' · '+esc(x.t)+'</div>'
     +'<div class="exp">'+esc(q.e)+'</div></div>';
   }).join("")+'</div>'
  +'<button class="btn alt" data-act="mistclear">امسح الدفتر</button>';
}
function mistQuizView(){
 if(!MQ.list||!MQ.list.length)return mistView();
 if(MQ.i>=MQ.list.length){
  return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>مراجعة الأخطاء</b></div></div></header>'
   +'<div class="card center"><h2 style="font-size:32px;margin:6px 0">'+MQ.ok+' من '+MQ.list.length+'</h2><div class="muted">خلصت مراجعة الأخطاء</div>'
   +'<div class="sep"></div><button class="btn" data-act="go" data-arg="mist">رجوع للدفتر</button></div>';
 }
 var x=MQ.list[MQ.i],q=x.q;
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="mist">→</button><div><b>مراجعة الأخطاء</b><small>سؤال '+(MQ.i+1)+' من '+MQ.list.length+'</small></div></div></header>'
  +'<div class="card"><h2>'+esc(mix(q.q))+'</h2>'
  +q.o.map(function(o,k){var cls="qopt";if(MQ.ans){if(k===q.a)cls+=" ok";else if(k===MQ.pick)cls+=" no";}else if(k===MQ.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="mistpick" data-arg="'+k+'">'+esc(o)+'</button>'}).join("")
  +(MQ.ans?'<div class="exp">'+esc(mix(q.e))+'</div>':'')+'</div>'
  +(MQ.ans?'<button class="btn" data-act="mistnext">'+(MQ.i+1<MQ.list.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
}
var PH=0;
function phraseView(){
 var P=window.PHRASES||[],c=P[PH]||P[0];
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>عبارات السفر</b><small>'+P.length+' أقسام · '+(P.reduce(function(a,x){return a+x.items.length},0))+' عبارة</small></div></div></header>'
  +'<div class="tabs" style="flex-wrap:wrap">'+P.map(function(x,i){return '<span class="'+(i===PH?"on":"")+'" data-act="phcat" data-arg="'+i+'" style="flex:0 0 auto;padding:8px 12px">'+esc(x.c)+'</span>'}).join("")+'</div>'
  +'<div class="card">'+c.items.map(function(it){
    return '<div class="vocab"><div class="w it">'+esc(it[0])+'</div><div class="m">'+esc(it[1])+'</div>'+'<button class="ib" data-act="play" data-arg="'+esc(it[0])+'">'+ic("snd",16)+'</button></div>';
   }).join("")+'</div>';
}
var RD={tr:false,ans:{}};
function readsView(){
 var R=window.READS||[];
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>القراءات</b><small>نصوص قصيرة بأسئلة فهم</small></div></header>'
  +'<div class="card">'+R.map(function(r){
    return '<div class="lvl" data-act="read" data-arg="'+r.id+'"><div class="badge" style="background:'+((lvById(r.lv)||{}).color||"#0F5A45")+'">'+r.lv+'</div>'
     +'<div class="grow"><div class="nm">'+esc(r.t)+'</div><div class="sub it">'+esc(r.it)+' · '+r.q.length+' أسئلة</div></div></div>';
   }).join("")+'</div>';
}
function readView(){
 var r=(window.READS||[]).filter(function(x){return x.id===V.a})[0];
 if(!r)return readsView();
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="reads">→</button><div><b>'+esc(r.t)+'</b><small class="it">'+esc(r.it)+'</small></div></div>'
  +'<button class="ver" data-act="readtr">'+(RD.tr?"إخفاء الترجمة":"الترجمة")+'</button></header>';
 var body='<div class="card">'+r.p.map(function(x){
   return '<p class="it" style="font-size:17px;line-height:1.7">'+esc(x[0])+'</p>'+(RD.tr?'<p class="muted">'+esc(x[1])+'</p>':'');
  }).join('<div class="sep"></div>')+'</div>';
 body+='<div class="card"><h2>أسئلة الفهم</h2>'+r.q.map(function(q,i){
   var picked=RD.ans[i];
   RD.ord=RD.ord||{};if(!RD.ord[i])RD.ord[i]=order(q.o.length);
   return '<div style="margin-bottom:14px"><div style="font-weight:700;margin-bottom:6px">'+(i+1)+'. '+esc(mix(q.q))+'</div>'
    +RD.ord[i].map(function(oi,k){
      var cls="qopt";
      if(picked!==undefined){if(oi===q.a)cls+=" ok";else if(k===picked)cls+=" no";}
      return '<button class="'+cls+'" data-act="readpick" data-arg="'+i+':'+k+'">'+esc(q.o[oi])+'</button>';
     }).join("")
    +(picked!==undefined?'<div class="exp">'+esc(mix(q.e))+'</div>':'')+'</div>';
  }).join("")+'</div>';
 return head+body;
}
var VB={cur:null,pick:-1,ans:false,ok:0,n:0,tense:"f"};
function newVerb(){
 var V=(window.VERBS||[]).filter(function(x){return x.f&&x.f.length===6});
 var P=window.PRON||[],key=VB.tense||"f";
 var v=V[Math.floor(Math.random()*V.length)],pi=Math.floor(Math.random()*6);
 var arr=v[key]||v.f;
 var correct=arr[pi],opts=[correct];
 while(opts.length<3){
  var w=(Math.random()<.5)?v:V[Math.floor(Math.random()*V.length)];
  var cand=(w[key]||w.f)[Math.floor(Math.random()*6)];
  if(opts.indexOf(cand)<0)opts.push(cand);
 }
 opts.sort(function(){return Math.random()-.5});
 return {v:v.v,t:v.t,pr:P[pi],correct:correct,opts:opts};
}
function verbsView(){
 if(!VB.cur)VB.cur=newVerb();
 var c=VB.cur;
 var TN={f:"المضارع",pp:"الماضي القريب",fut:"المستقبل"};
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تصريف الأفعال</b><small>'+(TN[VB.tense]||TN.f)+' · 6 ضمائر</small></div></div></header>';
 var tabs='<div class="tabs">'+["f","pp","fut"].map(function(t){return '<span class="'+(VB.tense===t?"on":"")+'" data-act="vbtense" data-arg="'+t+'" style="cursor:pointer">'+TN[t]+'</span>'}).join("")+'</div>';
 return head+tabs+'<div class="card center"><div class="muted">الجولة: صح '+VB.ok+' من '+VB.n+'</div>'
  +'<div class="big it" style="font-size:30px">'+esc(c.v)+'</div><div class="muted">'+esc(c.t)+'</div>'
  +'<div class="sep"></div><h2 style="margin:0">'+esc(c.pr)+' + ?</h2></div>'
  +'<div class="card">'+c.opts.map(function(o,k){
    var cls="qopt";
    if(VB.ans){if(o===c.correct)cls+=" ok";else if(k===VB.pick)cls+=" no";}
    else if(k===VB.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="vbpick" data-arg="'+k+'">'+esc(o)+'</button>';
   }).join("")+'</div>'
  +(VB.ans?'<button class="btn" data-act="vbnext">'+(VB.n>=10?"خلص الجولة ›":"كلمة تانية ›")+'</button>':'');
}
var LSN={s:null,done:false,ok:false,typed:""};
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[.,!?;:«»'"’]/g,"").replace(/\s+/g," ").trim()}
function nextSent(){var pool=SENT.filter(function(x){return x.lv===nextLesson().lv});var arr=pool.length>4?pool:SENT;return arr[Math.floor(Math.random()*arr.length)]}
function listenView(){
 if(!SENT.length)return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تمرين السماع</b></div></div></header><div class="card">لا يوجد محتوى.</div>';
 if(!LSN.s)LSN.s=nextSent();
 var s=LSN.s;
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تمرين السماع</b><small>اسمع الجملة واكتبها</small></div></div></header>';
 var body='<div class="card center"><div class="muted">'+s.lv+' · من درس «'+esc((LMAP[s.l]||{}).it||"")+'»</div>'
  +'<button class="btn" data-act="playsent" style="margin:14px 0">'+ic("snd",18)+' اسمع الجملة</button>'
  +'<div class="muted" style="font-size:12px">ينفع تسمعها كذا مرة. الأخطاء في الحروف المشددة والعلامات مش مؤثرة.</div></div>'
  +'<div class="card"><input id="li" data-input="listen" value="'+esc(LSN.typed)+'" placeholder="اكتب اللي سمعته بالإيطالي" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:Georgia,serif;font-style:italic;font-size:16px;background:var(--bg);color:var(--ink)" dir="ltr">'
  +'</div>';
 if(!LSN.done){
  body+='<button class="btn" data-act="checklisten">تحقّق</button>';
 }else{
  body+='<div class="card"><div class="center" style="font-size:20px;font-weight:800;color:'+(LSN.ok?"var(--ok)":"var(--bad)")+'">'+(LSN.ok?"صح ✓":"قريبة")+'</div>'
   +'<div class="sep"></div><div class="muted">الجملة الصح</div><div class="it" style="font-size:18px;margin:4px 0">'+esc(s.t)+'</div>'
   +'<div class="muted">'+esc(s.ar||"")+'</div></div>'
   +'<button class="btn" data-act="nextlisten">جملة تانية ›</button>';
 }
 return head+body;
}
function dictNorm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/[\u064B-\u065F]/g,"").trim()}
function dictRows(qs){
 var needle=dictNorm(qs),fav=S.dictFav||{};
 var ks=Object.keys(WORD).filter(function(k){var w=WORD[k];return (DLV==="all"||w.lv===DLV)&&(!DFAV||fav[k])&&(!needle||dictNorm(k).indexOf(needle)>=0||dictNorm(w.ar).indexOf(needle)>=0)});
 ks.sort(function(a,b){return a.localeCompare(b,"it")});
 var lim=ks.slice(0,80);
 if(!ks.length)return '<div class="center muted" style="padding:18px 0">'+(DFAV?'مفيش كلمات محفوظة بالاختيار ده. اضغط «احفظ» جنب أي كلمة.':'مفيش نتيجة. جرّب مستوى تاني أو جزء من الكلمة.')+'</div>';
 return '<div class="muted" style="margin-bottom:6px">'+ks.length+' كلمة</div>'
 +lim.map(function(k){var w=WORD[k];return '<div class="vocab"><div style="flex:1;min-width:0;cursor:pointer" data-act="lesson" data-arg="'+w.l+'"><div class="w it" dir="ltr">'+esc(k)+'</div><div class="m">'+esc(w.ar)+' <span class="pill" style="font-size:10px">'+w.lv+'</span></div></div><button class="btn alt" style="padding:7px;font-size:12px;width:auto" data-act="dictfav" data-arg="'+esc(k)+'" aria-pressed="'+(fav[k]?'true':'false')+'">'+(fav[k]?'محفوظة':'احفظ')+'</button><button class="ib" data-act="play" data-arg="'+esc(k)+'" aria-label="اسمع النطق">'+ic("snd",16)+'</button></div>'}).join("")
 +(ks.length>lim.length?'<div class="muted center" style="margin-top:8px">فيه '+(ks.length-lim.length)+' كلمة كمان، ضيّق البحث عشان تظهر.</div>':'');
}
function dictView(){
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>القاموس</b><small>'+Object.keys(WORD).length+' كلمة من الكورس</small></div></div></header>'
 +'<div class="card"><div class="muted" style="margin-bottom:10px">فلتر بالمستوى واحفظ الكلمات اللي محتاج تراجعها. البحث يقبل الحروف من غير علامات النطق.</div><div class="row" style="flex-wrap:wrap;margin-bottom:12px">'+['all','A1','A2','B1','B2','C1','C2'].map(function(x){return '<button class="btn '+(DLV===x?'':'alt')+'" style="width:auto;padding:8px 11px" data-act="dictlv" data-arg="'+x+'" aria-pressed="'+(DLV===x?'true':'false')+'">'+(x==='all'?'الكل':x)+'</button>'}).join('')+'</div>'
 +'<button class="btn '+(DFAV?'':'alt')+'" data-act="dictonly" aria-pressed="'+(DFAV?'true':'false')+'" style="margin-bottom:12px">'+(DFAV?'الكلمات المحفوظة فقط':'اعرض الكلمات المحفوظة')+'</button>'
 +'<input id="dq" data-input="dict" value="'+esc(DQ)+'" placeholder="كلمة إيطالي أو معناها بالعربي" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)">'
 +'<div id="dlist" style="margin-top:10px">'+dictRows(DQ)+'</div></div>';
}

function changes(){
 var CH=window.CHANGES||[];
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>سجل التحديثات</b><small>v'+VER+'</small></div></div></header>'
 +'<div class="card">'+CH.map(function(c){return '<div class="chg"><b>v'+esc(c[0])+'</b><div>'+esc(c[1])+'</div></div>'}).join("")+'</div>';
}

var BADGES=[
{id:"first",t:"أول خطوة",d:"خلّصت أول درس",x:10,ck:function(){return totalDone()>=1}},
{id:"five",t:"ماشي بثبات",d:"5 دروس مكتملة",x:20,ck:function(){return totalDone()>=5}},
{id:"ten",t:"نص الطريق",d:"10 دروس مكتملة",x:30,ck:function(){return totalDone()>=10}},
{id:"all",t:"المنهج كامل",d:"كل الدروس الـ"+LESSONS.length,x:100,ck:function(){return totalDone()>=LESSONS.length}},
{id:"lvl",t:"مستوى كامل",d:"خلّصت مستوى كامل",x:40,ck:function(){return LV.some(function(l){return l.lessons.every(function(x){return S.done[x.id]})})}},
{id:"streak7",t:"أسبوع كامل",d:"7 أيام متتابعة",x:50,ck:function(){return (S.streak||0)>=7}},
{id:"words100",t:"مئة كلمة",d:"100 كلمة في المراجعة",x:40,ck:function(){return Object.keys(S.srs).length>=100}},
{id:"xp500",t:"500 نقطة",d:"وصلت 500 نقطة",x:0,ck:function(){return S.xp>=500}},
{id:"place",t:"عارف مستواك",d:"عملت اختبار تحديد المستوى",x:15,ck:function(){return !!S.placed}},
{id:"dict10",t:"باحث",d:"استخدمت القاموس",x:5,ck:function(){return !!S.usedDict}}
];
function checkBadges(){
 S.badges=S.badges||{};var got=[];
 BADGES.forEach(function(b){
  if(!S.badges[b.id]&&b.ck()){S.badges[b.id]=1;S.xp+=b.x;got.push(b)}
 });
 if(got.length)save();
 return got;
}
function badgesCard(){
 S.badges=S.badges||{};
 return '<div class="card"><h2>الأوسمة ('+Object.keys(S.badges).length+' من '+BADGES.length+')</h2>'
  +BADGES.map(function(b){
    var on=!!S.badges[b.id];
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);opacity:'+(on?1:.55)+'">'
     +'<div style="width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:'+(on?"var(--green)":"var(--line)")+';color:'+(on?"#fff":"var(--muted)")+';font-size:14px">'+(on?"✓":"•")+'</div>'
     +'<div class="grow"><div style="font-weight:700;font-size:14px">'+esc(b.t)+'</div><div class="muted" style="font-size:12px">'+esc(b.d)+'</div></div></div>';
   }).join("")+'</div>';
}
function render(){
 checkBadges();
 var h="";
 if(V.n==="home")h=home();
 else if(V.n==="levels")h=levels();
 else if(V.n==="level")h=level(V.a);
 else if(V.n==="lesson")h=lesson();
 else if(V.n==="review")h=review();
 else if(V.n==="me")h=me();
 else if(V.n==="changes")h=changes();
 else if(V.n==="place")h=placeView();
 else if(V.n==="dict")h=dictView();
 else if(V.n==="listen")h=listenView();
 else if(V.n==="verbs")h=verbsView();
 else if(V.n==="reads")h=readsView();
 else if(V.n==="read")h=readView();
 else if(V.n==="phrase")h=phraseView();
 else if(V.n==="mist")h=mistView();
 else if(V.n==="mistquiz")h=mistQuizView();
 else h=home();
 app.innerHTML='<div class="tricolore"></div>'+h+(V.n==="lesson"?"":nav());
 document.body.className=(S.set.dark?"dark ":"")+"fs"+((S.set.fs||0));
}

/* ---------- events ---------- */
app.addEventListener("click",function(e){
 var el=e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act"),a=el.getAttribute("data-arg")||"";
 if(act==="go"){
  if(a.indexOf("level:")===0){go("level",a.slice(6));return}
  if(a==="review")RV.show=false;
  go(a);
 }
 else if(act==="dictlv"){DLV=a;render()}
 else if(act==="dictonly"){DFAV=!DFAV;render()}
 else if(act==="dictfav"){S.dictFav=S.dictFav||{};if(S.dictFav[a])delete S.dictFav[a];else S.dictFav[a]=1;save();var dl=document.getElementById("dlist");if(dl)dl.innerHTML=dictRows(DQ)}
 else if(act==="level")go("level",a);
 else if(act==="lesson")startLesson(a);
 else if(act==="back"){RV.show=false;go("home")}
 else if(act==="play")speak(a,1);
 else if(act==="playall"){if(L&&L.les.d)playSeq(L.les.d,0)}
 else if(act==="next")nextStep();
 else if(act==="pick")pick(+a);
 else if(act==="reveal"){RV.show=true;render()}
 else if(act==="grade"){var w=dueWords()[0];if(w){srsGrade(w,a==="1");addXp(1)}RV.show=false;render()}
 else if(act==="dark"){S.set.dark=!S.set.dark;save();render()}
 else if(act==="rate"){S.set.rate=+a;save();render()}
 else if(act==="restart"){if(L)startLesson(L.les.id,true)}
 else if(act==="phcat"){PH=+a;render()}
 else if(act==="miststart"){MQ={list:mistList(),i:0,pick:-1,ans:false,ok:0,ord:null};go("mistquiz")}
 else if(act==="mistpick"){if(MQ.ans)return;MQ.pick=+a;MQ.ans=true;if(MQ.list[MQ.i].q.a===+a){MQ.ok++;addXp(3);delete S.miss[MQ.list[MQ.i].q.q];save()}render();}
 else if(act==="mistnext"){MQ.i++;MQ.pick=-1;MQ.ans=false;render()}
 else if(act==="mistclear"){S.miss={};save();render()}
 else if(act==="read"){RD={tr:false,ans:{},ord:{}};go("read",a)}
 else if(act==="readtr"){RD.tr=!RD.tr;render()}
 else if(act==="readpick"){var p2=a.split(":"),qi=+p2[0],ki=+p2[1];if(RD.ans[qi]!==undefined)return;RD.ans[qi]=ki;var rr=(window.READS||[]).filter(function(x){return x.id===V.a})[0];if(rr&&rr.q[qi].a===ki)addXp(3);render();}
 else if(act==="vbpick"){if(VB.ans)return;VB.pick=+a;VB.ans=true;VB.n++;if(VB.cur.opts[+a]===VB.cur.correct){VB.ok++;addXp(3)}render();}
 else if(act==="vbtense"){VB.tense=a;VB.cur=null;VB.pick=-1;VB.ans=false;render();}
 else if(act==="vbnext"){if(VB.n>=10){VB={cur:null,pick:-1,ans:false,ok:0,n:0};go("home");return}VB.cur=newVerb();VB.pick=-1;VB.ans=false;render();}
 else if(act==="playsent"){if(LSN.s)speak(LSN.s.t,1)}
 else if(act==="checklisten"){var inp=document.getElementById("li");LSN.typed=inp?inp.value:"";LSN.done=true;LSN.ok=norm(LSN.typed)===norm(LSN.s.t);if(LSN.ok)addXp(4);render();}
 else if(act==="nextlisten"){LSN={s:nextSent(),done:false,ok:false,typed:""};render();}
 else if(act==="placepick"){var Q=window.PLACE||[],qq=Q[PL.i];PL.ans[PL.i]=PL.ord[+a];if(PL.ans[PL.i]===qq.a)PL.correct++;PL.i++;PL.ord=null;if(PL.i>=Q.length)PL.done=true;render();}
 else if(act==="placereset"){PL={i:0,ans:[],correct:0,done:false,ord:null};render()}
 else if(act==="startlevel"){S.start=a;S.placed=1;save();go("level",a)}
 else if(act==="reset"){if(confirm("هتمسح كل تقدمك. متأكد؟")){try{localStorage.removeItem(LS)}catch(e){}load();go("home")}}
});
app.addEventListener("input",function(e){
 var el=e.target;if(!el)return;var k=el.getAttribute("data-input");
 if(k==="dict"&&!S.usedDict){S.usedDict=1;save()}
 if(k==="lsearch"){LSQ=el.value;var lbox=document.getElementById("lres");if(lbox)lbox.innerHTML=lesSearchRows(LSQ)}
 if(k==="lsearch"){LSQ=el.value;var lbox=document.getElementById("lres");if(lbox)lbox.innerHTML=lesSearchRows(LSQ)}
 if(k==="dict"){DQ=el.value;var box=document.getElementById("dlist");if(box)box.innerHTML=dictRows(DQ);}
 else if(k==="listen"){LSN.typed=el.value;}
});
render();
})();
