(function(){
"use strict";
var LV=window.DATA, VID=window.VIDEOS||{};
var LS="khatwa.v1", INT=[0,1,2,4,8,16,32];
var $=function(s,r){return (r||document).querySelector(s)}, app=$("#app");
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function en(s){return '<span class="en">'+esc(s)+'</span>'}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function pick(a,n){return shuffle(a).slice(0,n)}
function accLog(ok,n){var t=today(),a=S.acc[t]||(S.acc[t]={ok:0,n:0});a.ok+=ok;a.n+=n;save()}
function dateFromDay(d){var x=new Date(d*864e5);return x.getUTCFullYear()+"-"+("0"+(x.getUTCMonth()+1)).slice(-2)+"-"+("0"+x.getUTCDate()).slice(-2)}
function arDate(str){var M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];var p=String(str).split("-");return (+p[2])+" "+M[(+p[1])-1]+" "+p[0]}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function dayNum(s){var p=s.split("-");return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
// ---------- state ----------
var S;
function load(){try{S=JSON.parse(localStorage.getItem(LS))}catch(e){}
 S=S||{};S.xp=S.xp||0;S.streak=S.streak||0;S.last=S.last||"";S.done=S.done||{};S.exam=S.exam||{};S.srs=S.srs||{};S.daily=S.daily||{};S.set=S.set||{rate:1,voice:""};S.seen=S.seen||{};S.fav=S.fav||{};S.rd=S.rd||{};S.miss=S.miss||{};S.vocab=S.vocab||{};S.shd=S.shd||0;S.bld=S.bld||0;S.acc=S.acc||{};S.steps=S.steps||{};}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function touch(){var t=today();if(S.last!==t){if(S.last&&dayNum(t)-dayNum(S.last)===1)S.streak++;else S.streak=1;S.last=t}save();}
function addXp(n){S.xp+=n;S.daily[today()]=(S.daily[today()]||0)+n;touch();stat()}
load();
// ---------- data helpers ----------
var LESSONS=[],WORDS={},LMAP={};
LV.forEach(function(l){l.lessons.forEach(function(x){x.lv=l.id;LESSONS.push(x);LMAP[x.id]=x;x.v.forEach(function(w){if(!WORDS[w[0]])WORDS[w[0]]={en:w[0],ar:w[1],lv:l.id,l:x.id}})})});
function lvDone(l){return l.lessons.filter(function(x){return S.done[x.id]}).length}
function pct(l){return Math.round(100*lvDone(l)/l.lessons.length)}
function totalPct(){return Math.round(100*LESSONS.filter(function(x){return S.done[x.id]}).length/LESSONS.length)}
function dueWords(){var d=dayNum(today());return Object.keys(S.srs).filter(function(k){return S.srs[k].due<=d&&WORDS[k]})}
function srsAdd(w){if(!S.srs[w]){S.srs[w]={box:0,due:dayNum(today())+1}}}
function srsGrade(w,ok){var s=S.srs[w]||(S.srs[w]={box:0,due:0});s.box=ok?Math.min(s.box+1,INT.length-1):0;s.due=dayNum(today())+Math.max(INT[s.box],ok?1:0);save()}
function startIdx(){var n=0;for(var i=0;i<LV.length;i++)if(LV[i].id===S.start)n=i;return n}
function nextLesson(){var st=startIdx();for(var i=0;i<LESSONS.length;i++){var x=LESSONS[i];if(LV.map(function(l){return l.id}).indexOf(x.lv)<st)continue;if(!S.done[x.id])return x}return null}
// ---------- speech ----------
var voices=[],vtimer=0,spToken=0;
function loadVoices(){try{voices=(window.speechSynthesis&&speechSynthesis.getVoices()||[]).filter(function(v){return /^en/i.test(v.lang)})}catch(e){}}
if(window.speechSynthesis){loadVoices();try{speechSynthesis.onvoiceschanged=loadVoices}catch(e){}}
function hasTTS(){return true}
window.__speak=function(t,o){speak(t,o)};window.__ttsDone=function(id){var f=cbs[id];if(f){delete cbs[id];f()}};var cbs={},cbN=0;
var AC=null,curSrc=null,bufs={};
function getAC(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")try{AC.resume()}catch(e){}return AC}
function stopSpeech(){spToken++;try{if(curSrc){curSrc.onended=null;curSrc.stop();curSrc=null}}catch(e){}try{if(window.AndroidTTS)AndroidTTS.stop();else if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function fileFor(text,slow){var id=window.AUDIO&&window.AUDIO[text];return id?"audio/n_"+id+".mp3":null}
function playFile(url,rate,my,done,fail){var ac=getAC();if(!ac){fail();return}
 var go=function(buf){if(my!==spToken)return;try{var src=ac.createBufferSource();src.buffer=buf;var r=Math.max(.5,Math.min(1.6,rate));src.playbackRate.value=r;if(src.detune&&r!==1)src.detune.value=-1200*Math.log(r)/Math.LN2;src.connect(ac.destination);curSrc=src;src.onended=function(){if(curSrc===src)curSrc=null;if(my===spToken&&done)done()};src.start(0)}catch(e){fail()}};
 if(bufs[url])return go(bufs[url]);
 fetch(url).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(ab){return new Promise(function(res,rej){var p=ac.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)})}).then(function(buf){bufs[url]=buf;go(buf)}).catch(function(){if(my===spToken)fail()})}
function speak(text,opt){opt=opt||{};var rate=(opt.rate||1),done=opt.done;
 stopSpeech();var my=spToken;var slow=rate<.8;var f=fileFor(text,slow);
 var ttsRate=rate*(S.set.rate||1);
 function tts(){try{
  if(window.AndroidTTS){var id=++cbN;cbs[id]=function(){if(done&&my===spToken)done()};AndroidTTS.speak(text,ttsRate,id);return}
  if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=Math.max(.3,Math.min(1.6,ttsRate*.95));
   var vs=voices.length?voices:(speechSynthesis.getVoices()||[]).filter(function(v){return /^en/i.test(v.lang)});
   var v=vs.filter(function(x){return x.name===S.set.voice})[0]||vs.filter(function(x){return /en-US/i.test(x.lang)})[0]||vs[0];if(v)u.voice=v;
   u.onend=function(){if(done&&my===spToken)done()};u.onerror=function(){if(done&&my===spToken)setTimeout(done,300)};
   speechSynthesis.speak(u);return}
 }catch(e){}
 if(done)setTimeout(done,600)}
 if(f){playFile(f,(S.set.rate||1),my,done,tts);return}
 tts()}
function sp(btn){speak(btn.getAttribute("data-s"),{rate:btn.getAttribute("data-r")?+btn.getAttribute("data-r"):1})}
function spk(t){return '<button class="ib" data-s="'+esc(t)+'" aria-label="نطق">🔊</button><button class="ib sl" data-s="'+esc(t)+'" data-r=".6" aria-label="نطق بطيء">🐢</button>'}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-s]");if(b){e.preventDefault();sp(b)}});
// ---------- top ----------
function langOn(){return S.lang==="en"}
function langApply(){var en=langOn();document.documentElement.setAttribute("dir",en?"ltr":"rtl");document.documentElement.setAttribute("lang",en?"en":"ar")}
function langTrans(root){if(!root||!langOn()||!window.ENMAP)return;var M=window.ENMAP,R=window.ENRULES||[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;
 while((n=w.nextNode())){var raw=n.nodeValue,t=raw.trim();if(!t)continue;var out=M[t];if(!out){for(var i=0;i<R.length;i++){if(R[i][0].test(t)){out=t.replace(R[i][0],R[i][1]);break}}}
  if(out&&out!==t)n.nodeValue=raw.replace(t,out)}}
function dkApply(){var d=localStorage.getItem("khatwa_dk")==="1";document.documentElement.classList.toggle("dk",d);var m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?"#0b1220":"#1e40af"}
function stat(){var z=S.fs||1;if(document.body&&document.body.style.zoom!==String(z))document.body.style.zoom=z;$("#topstat").innerHTML='<span>🔥 '+S.streak+'</span><span>⭐ '+S.xp+'</span><button id="thm" aria-label="الوضع الليلي">'+(document.documentElement.classList.contains("dk")?"☀":"🌙")+'</button><button id="lng" aria-label="Language" style="font-weight:700">'+(langOn()?"ع":"EN")+'</button>';$("#thm").onclick=function(){localStorage.setItem("khatwa_dk",document.documentElement.classList.contains("dk")?"0":"1");dkApply();stat()};$("#lng").onclick=function(){S.lang=langOn()?"ar":"en";save();go()};var d=dueWords().length;$("#dueBadge").textContent=d?d:""}
function nav(k){[].forEach.call(document.querySelectorAll("nav a"),function(a){a.classList.toggle("on",a.getAttribute("data-k")===k)})}
// ---------- router ----------
function go(){stopSpeech();window.scrollTo(0,0);var h=location.hash.replace(/^#\/?/,"").split("/");var r=h[0]||"home";
 try{({home:home,levels:levels,level:level,lesson:lesson,review:review,exam:exam,progress:progress,place:place,news:news,alphabet:alphabet,about:about,verbs:verbs,pairs:pairs,fav:fav,read:read,dict:dict,listen:listen,mistakes:mistakes,standards:standards,vocab:vocabTest,shadow:shadow,search:search,build:build,grammar:grammar,idioms:idioms,phrase:phrase,fix:fix,colloc:colloc,plan:plan,cert:cert,num:num,speed:speed,tr:tr,week:week,bed:bed,fam:fam,role:role,chal:chal,write:write,mix:mix,backup:backup,adv:adv,offline:offline}[r]||home)(h)}catch(e){app.innerHTML='<div class="card">حدث خطأ غير متوقع. <a href="#/">العودة للرئيسية</a></div>';console.error(e)}stat();langApply();langTrans(app);var nv=document.getElementById("nav");if(nv)langTrans(nv)}
window.addEventListener("hashchange",go);
// ---------- screens ----------
function goal(){return S.goal||50}
function setGoal(n){S.goal=n;save();go()}
window.setGoal=setGoal;
function ring(){var t=today(),x=S.daily[t]||0;return Math.min(100,Math.round(x/goal()*100))}
function wotd(){var ks=Object.keys(WORDS).filter(function(k){return k.length>3&&k.indexOf(" ")<0}).sort();if(!ks.length)return"";var d=dayNum(today()),k=ks[(d*37)%ks.length],w=WORDS[k];
 return '<div class="card"><small class="note">☀️ كلمة اليوم • '+w.lv+'</small><div class="vw"><div class="sp"><div class="w">'+en(k)+'</div><div class="a">'+esc(w.ar)+'</div></div>'+favBtn(k)+spk(k)+'</div></div>'}
function home(){nav("home");var nl=nextLesson(),due=dueWords().length,first=!Object.keys(S.done).length;
 var h='<div class="hero"><h1>'+(first?"أهلاً بك في خطوة 👋":"كمّل رحلتك 💪")+'</h1><p>'+(first?"ابدأ من الصفر وتقدّم لمستوى C2 درساً بدرس. كل درس: مفردات، قاعدة، فيديو، نطق وتمرين.":"هدف اليوم: "+goal()+" نقطة. أنجزت "+(S.daily[today()]||0)+" نقطة."+((S.daily[today()]||0)>=goal()?" 🎯 حققت هدفك!":""))+'</p><div class="bar"><i style="width:'+ring()+'%"></i></div></div>';
 h+='<div class="card goalrow"><b>الهدف اليومي</b><span>'+[30,50,100,200].map(function(n){return '<button class="gchip'+(goal()===n?" on":"")+'" onclick="setGoal('+n+')">'+n+'</button>'}).join("")+'</span></div>';
 h+='<div class="card"><b>🎬 فيديو تعريفي عن خطوة</b><video src="video/promo.mp4" controls playsinline preload="metadata" style="width:100%;max-height:70vh;border-radius:12px;margin-top:8px;background:#000"></video></div>';
 h+=wotd();
 if(nl)h+='<a class="card lvl" href="#/lesson/'+nl.id+'"><div class="badge" style="background:'+lvColor(nl.lv)+'">'+nl.lv+'</div><div class="sp"><small>'+(first?"أول درس":"الدرس التالي")+'</small><h3>'+esc(nl.t)+'</h3><small class="en">'+esc(nl.en)+'</small></div><span class="btn sm">'+(first?"ابدأ":"تابع")+'</span></a>';
 else h+='<div class="card center"><h2>🎉 أنهيت كل الدروس!</h2><p>راجع الكلمات واختبر نفسك في اختبارات المستويات.</p></div>';
 h+='<a class="card lvl" href="#/listen"><div class="badge" style="background:#6366f1">👂</div><div class="sp"><h3>فهم المسموع</h3><small>استمع لحوارات واختر المعنى</small></div></a>';
 h+='<a class="card lvl" href="#/shadow"><div class="badge" style="background:#059669">🗣️</div><div class="sp"><h3>تدريب الترديد</h3><small>استمع وردّد الجملة بصوتك بنفس الإيقاع</small></div></a>';
 h+='<a class="card lvl" href="#/colloc"><div class="badge" style="background:#7c3aed">🧩</div><div class="sp"><h3>التركيبات الثابتة</h3><small>45 تركيبة مع make / do / take / have / get وجمل مسموعة</small></div></a>';
h+='<a class="card lvl" href="#/adv"><div class="badge" style="background:#1e293b">🎩</div><div class="sp"><h3>محادثات متقدمة</h3><small>'+(window.ADV||[]).length+' محادثات C1–C2: تفاوض، مقابلة، سيمينار وشكاوى، بجمل أطول وملاحظات لغوية</small></div></a>';
h+='<a class="card lvl" href="#/backup"><div class="badge" style="background:#475569">💾</div><div class="sp"><h3>نسخة احتياطية</h3><small>نزّل تقدمك في ملف وارجعه لو غيّرت الموبايل</small></div></a>';
h+='<a class="card lvl" href="#/mix"><div class="badge" style="background:#0d9488">🧪</div><div class="sp"><h3>اختبار شامل</h3><small>10 أسئلة عشوائية من كل المهارات في جولة واحدة</small></div></a>';
h+='<a class="card lvl" href="#/write"><div class="badge" style="background:#4f46e5">✍️</div><div class="sp"><h3>تدريب الكتابة</h3><small>اكتب 8 جمل بالإنجليزي وشوف الجملة الصح والسبب</small></div></a>';
h+='<a class="card lvl" href="#/chal"><div class="badge" style="background:#ea580c">⏱️</div><div class="sp"><h3>تحدي الاستماع</h3><small>10 جمل مسموعة و12 ثانية لكل واحدة تختار معناها</small></div></a>';
h+='<a class="card lvl" href="#/role"><div class="badge" style="background:#be185d">🎭</div><div class="sp"><h3>لعب الأدوار</h3><small>اختار شخصية في محادثة حقيقية وردّ على دورك بالصوت</small></div></a>';
h+='<a class="card lvl" href="#/fam"><div class="badge" style="background:#15803d">🌳</div><div class="sp"><h3>عائلات الكلمات</h3><small>20 عيلة (decide/decision/decisive) مع تدريب تكملة الجمل</small></div></a>';
h+='<a class="card lvl" href="#/bed"><div class="badge" style="background:#0b1220">🌙</div><div class="sp"><h3>مراجعة قبل النوم</h3><small>20 كلمة بصوت هادي وشاشة غامقة، بتتقدم لوحدها</small></div></a>';
h+='<a class="card lvl" href="#/week"><div class="badge" style="background:#1d4ed8">📊</div><div class="sp"><h3>لوحة الأسبوع</h3><small>نقاطك ودروسك آخر 7 أيام في صورة تنفع تبعتها</small></div></a>';
h+='<a class="card lvl" href="#/tr"><div class="badge" style="background:#7e22ce">🔁</div><div class="sp"><h3>تدريبات الترجمة</h3><small>24 جملة عربية واختار الترجمة الطبيعية، مع سبب كل اختيار</small></div></a>';
h+='<a class="card lvl" href="#/speed"><div class="badge" style="background:#0891b2">⚡</div><div class="sp"><h3>سرعة القراءة</h3><small>اقرأ نص واحسب كلمتك في الدقيقة، وأفضل نتيجة محفوظة</small></div></a>';
h+='<a class="card lvl" href="#/num"><div class="badge" style="background:#be123c">🔢</div><div class="sp"><h3>الأرقام والتواريخ</h3><small>49 عنصر مسموع: أرقام وسنوات وفلوس ووقت وتواريخ، مع اختبار سماع</small></div></a>';
h+='<a class="card lvl" href="#/cert"><div class="badge" style="background:#0f172a">🎓</div><div class="sp"><h3>شهادات الإتمام</h3><small>شهادة صورة لكل مستوى تخلصه، بتتولد على جهازك</small></div></a>';
h+='<a class="card lvl" href="#/plan"><div class="badge" style="background:#1e40af">📅</div><div class="sp"><h3>خطة النهاردة</h3><small>5 مهام قصيرة على مقاس مستواك، من 20 لـ 40 دقيقة</small></div></a>';
h+='<a class="card lvl" href="#/fix"><div class="badge" style="background:#b45309">🔧</div><div class="sp"><h3>تصحيح الأخطاء</h3><small>24 خطأ شائع من العربي في الإنجليزي، مع التصحيح والسبب</small></div></a>';
h+='<a class="card lvl" href="#/phrase"><div class="badge" style="background:#0d9488">🧭</div><div class="sp"><h3>كتاب العبارات</h3><small>50 عبارة جاهزة بالمواقف: مطار، فندق، مطعم، طبيب وأكتر</small></div></a>';
h+='<a class="card lvl" href="#/idioms"><div class="badge" style="background:#7c3aed">💬</div><div class="sp"><h3>التعبيرات الاصطلاحية</h3><small>30 تعبيراً شائعاً بمعناها ومثال مسموع</small></div></a>';
h+='<a class="card lvl" href="#/grammar"><div class="badge" style="background:#0ea5e9">📚</div><div class="sp"><h3>مكتبة القواعد</h3><small>كل القواعد في مكان واحد مع البحث والأمثلة</small></div></a>';
h+='<a class="card lvl" href="#/build"><div class="badge" style="background:#f59e0b">🧩</div><div class="sp"><h3>بناء الجملة</h3><small>رتّب الكلمات وابنِ جملة كاملة من كل مستوى</small></div></a>';
h+='<a class="card lvl" href="#/search"><div class="badge" style="background:#475569">🔎</div><div class="sp"><h3>قاموس خطوة</h3><small>ابحث عن أي كلمة بالإنجليزية أو العربية</small></div></a>';
 h+='<a class="card lvl" href="#/mistakes"><div class="badge" style="background:#e11d48">📝</div><div class="sp"><h3>دفتر أخطائي</h3><small>'+Object.keys(S.miss).length+' سؤال للمراجعة</small></div></a>';
 h+='<a class="card lvl" href="#/dict"><div class="badge" style="background:#0891b2">🎧</div><div class="sp"><h3>الإملاء السمعي</h3><small>استمع واكتب ١٠ كلمات</small></div></a>';
 h+='<a class="card lvl" href="#/read"><div class="badge" style="background:#8b5cf6">📖</div><div class="sp"><h3>القراءة والفهم</h3><small>'+(window.READ||[]).length+' نصوص بأسئلة وصوت</small></div></a>';
 h+='<a class="card lvl" href="#/review"><div class="badge" style="background:#f97316">🔁</div><div class="sp"><h3>مراجعة اليوم</h3><small>'+(due?due+" كلمة مستحقة للمراجعة":"لا توجد كلمات مستحقة الآن. ستظهر بعد إنهاء الدروس.")+'</small></div></a>';
 var _sch=reviewSched();
 if(_sch.over)h+='<a class="card lvl" href="#/review"><div class="badge" style="background:#dc2626">⏰</div><div class="sp"><h3>'+_sch.over+' كلمة فات موعدها</h3><small>راجعها النهاردة قبل ما تتراكم</small></div></a>';
 h+='<a class="card lvl" href="#/review/5"><div class="badge" style="background:#0891b2">⚡</div><div class="sp"><h3>مراجعة سريعة</h3><small>٥ كلمات في دقيقة</small></div></a>';
 h+='<a class="card lvl" href="#/offline"><div class="badge" style="background:#0ea5e9">📥</div><div class="sp"><h3>بدون نت</h3><small>نزّل صوت مستوى كامل مرة واحدة وكمّل من غير إنترنت</small></div></a>';
 h+='<div class="row" style="margin-bottom:14px"><a class="btn sec sp" href="#/verbs">🔁 الأفعال الشاذة</a><a class="btn sec sp" href="#/pairs">👂 تمييز الأصوات</a></div>';
 h+='<a class="card lvl" href="#/alphabet"><div class="badge" style="background:#14b8a6;font-size:20px">Aa</div><div class="sp"><h3>الحروف والأصوات</h3><small>الأبجدية ونطق الأصوات الصعبة على الناطقين بالعربية</small></div></a>';
 if(first&&!S.start)h+='<a class="card lvl" href="#/place"><div class="badge" style="background:#8b5cf6">🎯</div><div class="sp"><h3>اختبار تحديد المستوى</h3><small>عارف شوية إنجليزي؟ ١٥ سؤالاً تحدد منين تبدأ.</small></div></a>';
 if(S.start&&S.start!=="A1")h+='<div class="card note">🎯 ابتدأت من المستوى '+S.start+' حسب اختبار تحديد المستوى. المستويات الأقل متاحة لو حبيت تراجعها.</div>';
 h+='<h2>المستويات</h2>'+LV.map(lvCard).join("")+'<p class="center note"><a href="#/about">عن التطبيق • من تطوير محمد ماجد</a> • <a href="#/news">ما الجديد '+(window.APPV||"")+'</a></p>';h+='<p class="byline"><span class="mm">MM</span> محمد ماجد، مالك ومطوّر</p>';app.innerHTML=h}
function lvColor(id){for(var i=0;i<LV.length;i++)if(LV[i].id===id)return LV[i].color}
function lvCard(l){return '<a class="card lvl" href="#/level/'+l.id+'"><div class="badge" style="background:'+l.color+'">'+l.id+'</div><div class="sp"><h3>'+l.name+' <small class="en">'+l.en+'</small></h3><small>'+l.desc+'</small><div class="bar"><i style="width:'+pct(l)+'%"></i></div><small>'+lvDone(l)+' / '+l.lessons.length+' دروس • '+pct(l)+'%'+(S.exam[l.id]&&S.exam[l.id].passed?" • ✅ اجتزت الاختبار":"")+'</small><small>'+lvLearned(l.id)+' كلمة داخلة مراجعتك من '+lvWords(l.id).length+' • '+lvMastered(l.id)+' متقنة</small></div></a>'}
function levels(){nav("levels");app.innerHTML='<h2>المستويات</h2>'+LV.map(lvCard).join("")}
function level(h){nav("levels");var l=LV.filter(function(x){return x.id===h[1]})[0];if(!l)return levels();
 var all=lvDone(l)===l.lessons.length,ex=S.exam[l.id];
 var o='<div class="row"><a href="#/levels" class="btn sec sm">→ رجوع</a></div><div class="card"><div class="row"><div class="lvl"><div class="badge" style="background:'+l.color+'">'+l.id+'</div></div><div class="sp"><h2>'+(langOn()?l.en:l.name+' <small class="en">'+l.en+'</small>')+'</h2><small class="note">'+l.desc+'</small></div></div><div class="bar" style="margin-top:10px"><i style="width:'+pct(l)+'%"></i></div></div>';
 o+=l.lessons.map(function(x,i){var d=S.done[x.id];return '<a class="les'+(d?" done":"")+'" href="#/lesson/'+x.id+'"><div class="n">'+(d?"✓":i+1)+'</div><div class="sp"><b>'+esc(langOn()?x.en:x.t)+'</b><small class="en">'+esc(langOn()?'':x.en)+'</small></div>'+(d?'<span class="chip">'+d.score+'%</span>':"")+'</a>'}).join("");
 var vb=S.vocab[l.id];
 o+='<div class="card center"><h3>📚 اختبار مفردات المستوى '+l.id+'</h3><p class="note">٢٠ كلمة من مفردات المستوى '+l.id+' فقط: معنى، استماع وكتابة. '+(vb?"أفضل نتيجة: "+vb+"%":"")+'</p><a class="btn big" href="#/vocab/'+l.id+'">ابدأ اختبار المفردات</a></div>';
 o+='<div class="card center"><h3>🏁 اختبار نهاية المستوى '+l.id+'</h3><p class="note">٢٠ سؤالاً من دروس المستوى. النجاح من ٧٠٪. '+(ex?"آخر نتيجة: "+ex.score+"%"+(ex.passed?" ✅":" ❌"):"")+'</p>'+(all?'<a class="btn big" href="#/exam/'+l.id+'">ابدأ الاختبار</a>':'<button class="btn big" disabled>أنهِ كل الدروس أولاً ('+lvDone(l)+'/'+l.lessons.length+')</button>')+'</div>';
 app.innerHTML=o}
// ---------- lesson ----------
var STEPS=[["vocab","📚 مفردات"],["grammar","📖 القاعدة"],["dialogue","💬 حوار"],["video","🎬 فيديو ونطق"],["practice","✏️ تدريب"],["quiz","🏆 اختبار قصير"]];
function lesson(h){nav("levels");var x=LMAP[h[1]];if(!x)return levels();var step=h[2]||"vocab";
 var o='<div class="row"><a href="#/level/'+x.lv+'" class="btn sec sm">→ '+x.lv+'</a><span class="chip">'+(S.done[x.id]?"مكتمل ✓ "+S.done[x.id].score+"%":"درس "+(x.id.split("-")[1])+" من "+LV.filter(function(l){return l.id===x.lv})[0].lessons.length)+'</span></div><h2 style="margin-top:10px">'+esc(x.t)+' <small class="en" style="color:#64748b;font-size:14px">'+esc(x.en)+'</small></h2>';
 S.steps[x.id]=S.steps[x.id]||{};S.steps[x.id][step]=1;save();
 var stN=STEPS.filter(function(s){return S.steps[x.id][s[0]]}).length;
 o+='<div class="bar" style="margin:2px 0 8px"><i style="width:'+Math.round(100*stN/STEPS.length)+'%"></i></div>';
 o+='<div class="tabs">'+STEPS.map(function(s){return '<button data-st="'+s[0]+'" class="'+(s[0]===step?"on":"")+'">'+s[1]+'</button>'}).join("")+'</div><div id="step"></div>';app.innerHTML=o;
 [].forEach.call(app.querySelectorAll(".tabs button"),function(b){b.onclick=function(){location.hash="#/lesson/"+x.id+"/"+b.getAttribute("data-st")}});
 var el=$("#step");
 if(step==="vocab")stepVocab(x,el);else if(step==="grammar")stepGrammar(x,el);else if(step==="video")stepVideo(x,el);else if(step==="dialogue")stepDialogue(x,el);else if(step==="practice")stepPractice(x,el);else stepQuiz(x,el)}
function nextBtn(x,to,label){return '<a class="btn big" style="margin-top:6px" href="#/lesson/'+x.id+'/'+to+'">'+label+' ←</a>'}
function favBtn(t){return '<button class="ib fv'+(S.fav[t]?" on":"")+'" data-f="'+esc(t)+'" aria-label="مفضلة">'+(S.fav[t]?"★":"☆")+'</button>'}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-f]");if(!b)return;var t=b.getAttribute("data-f");if(S.fav[t])delete S.fav[t];else S.fav[t]=1;save();if(b.classList.contains("rm")){go();return}b.classList.toggle("on",!!S.fav[t]);b.textContent=S.fav[t]?"★":"☆"});
function read(h){nav("home");var id=h[1];var R=window.READ||[];
 if(!id){var o='<h2>📖 القراءة والفهم</h2><p class="note">اقرأ النص، استمع له، ثم أجب عن أسئلة الفهم.</p>';R.forEach(function(r){var d=S.rd[r[0]];o+='<a class="card lvl" href="#/read/'+r[0]+'"><div class="badge" style="background:'+lvColor(r[1])+'">'+r[1]+'</div><div class="sp"><h3 class="en">'+esc(r[2])+'</h3><small>'+esc(r[3])+(d!=null?" • أفضل نتيجة "+d+"/"+r[5].length:"")+'</small></div></a>'});app.innerHTML=o;return}
 var r=R.filter(function(x){return x[0]===id})[0];if(!r){app.innerHTML='<div class="card">النص غير موجود. <a href="#/read">رجوع</a></div>';return}
 var o='<h2 class="en">'+esc(r[2])+'</h2><div class="card"><p class="en" style="display:block;line-height:2;font-size:18px;direction:ltr;text-align:left">'+esc(r[4])+'</p><div class="row"><button class="btn sec" data-s="'+esc(r[4])+'">🔊 استمع</button><button class="btn sec" data-s="'+esc(r[4])+'" data-r=".6">🐢 ببطء</button></div></div><div id="qs">';
 r[5].forEach(function(q,i){o+='<div class="card" data-i="'+i+'"><b>'+(i+1)+'. '+esc(q[0])+'</b>'+q[1].map(function(t,j){return '<button class="opt rq en" style="display:block;width:100%;margin-top:8px;direction:ltr" data-q="'+i+'" data-j="'+j+'">'+esc(t)+'</button>'}).join("")+'</div>'});
 o+='</div><div class="card center" id="rres" style="display:none"></div><a class="btn sec" href="#/read">رجوع للنصوص</a>';app.innerHTML=o;
 var ans={},n=0,ok=0;
 [].forEach.call(document.querySelectorAll(".rq"),function(b){b.onclick=function(){var i=+b.getAttribute("data-q"),j=+b.getAttribute("data-j");if(ans[i]!=null)return;ans[i]=j;n++;var good=r[5][i][2]===j;if(good)ok++;b.style.borderColor=good?"#16a34a":"#dc2626";b.style.background=good?"#dcfce7":"#fee2e2";if(!good){var c=document.querySelector('.rq[data-q="'+i+'"][data-j="'+r[5][i][2]+'"]');c.style.borderColor="#16a34a";c.style.background="#dcfce7"}
  if(n===r[5].length){var prev=S.rd[id];if(prev==null||ok>prev)S.rd[id]=ok;addXp(ok*5);var e=$("#rres");e.style.display="block";e.innerHTML='<h3>'+ok+' / '+r[5].length+(ok===r[5].length?" 🎉 ممتاز!":"")+'</h3><p class="note">+'+ok*5+' نقطة</p>'}}})
}
function dict(){nav("review");var pool=Object.keys(S.srs).filter(function(k){return WORDS[k]});if(pool.length<10)pool=Object.keys(WORDS).filter(function(k){return k.length>2&&k.indexOf(" ")<0});
 pool=pool.sort(function(){return Math.random()-.5}).slice(0,10);var i=0,ok=0;
 function step(){if(i>=pool.length){addXp(ok*3);app.innerHTML='<div class="card center"><h2>الإملاء السمعي</h2><h3>'+ok+' / '+pool.length+(ok>=8?" 🎉":"")+'</h3><p class="note">+'+ok*3+' نقطة</p><a class="btn" href="#/dict">مرة أخرى</a> <a class="btn sec" href="#/">الرئيسية</a></div>';return}
  var w=pool[i];app.innerHTML='<h2>🎧 إملاء سمعي</h2><div class="card center"><p class="note">كلمة '+(i+1)+' من '+pool.length+'. استمع واكتب الكلمة بالإنجليزية.</p><div class="row" style="justify-content:center"><button class="btn" id="dp">🔊 استمع</button><button class="btn sec" id="ds">🐢 ببطء</button></div><input id="di" class="en" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;margin-top:14px;padding:12px;font-size:20px;border:2px solid #cbd5e1;border-radius:12px;text-align:center"><div id="dr" style="min-height:48px;margin-top:10px"></div><button class="btn big" id="dk">تحقق</button></div>';
  $("#dp").onclick=function(){speak(w)};$("#ds").onclick=function(){speak(w,{rate:.6})};setTimeout(function(){speak(w)},300);
  var done=false;$("#dk").onclick=function(){if(done){i++;step();return}var v=$("#di").value.trim().toLowerCase(),good=v===w.toLowerCase();done=true;if(good)ok++;$("#dr").innerHTML=good?'<b style="color:#16a34a">✔ صح</b>':'<b style="color:#dc2626">✘ الصحيح: <span class="en">'+esc(w)+'</span></b><div class="a">'+esc(WORDS[w].ar)+'</div>';$("#dk").textContent=i+1>=pool.length?"النتيجة":"التالي"};
  $("#di").onkeydown=function(e){if(e.key==="Enter")$("#dk").click()};}
 step()}
function lvLabel(id){var st=(window.STD||[]).filter(function(x){return x.id===id})[0];return st}
function standards(){nav("progress");var o='<h2>🌍 مستواي والمعايير الدولية</h2><p class="note">خطوة مبنيّ على الإطار الأوروبي المرجعي (CEFR) المعتمد دولياً. كل مستوى مرتبط بدرجات تقريبية في IELTS وTOEFL iBT وDuolingo English Test. والتقدّم هنا بالقدرات: ماذا تستطيع أن تفعل الآن.</p>';
 var cur=null;(window.STD||[]).forEach(function(l){var tot=0,got=0;l.can.forEach(function(c){tot++;if(c[1].every(function(i){return S.done[i]}))got++});l._t=tot;l._g=got;if(tot&&got===tot)cur=l.id});
 var nextL=(window.STD||[]).filter(function(l){return l._t&&l._g<l._t})[0];
 o+='<div class="card center"><small class="note">مستواك الحالي (بإنهاء كل دروس المستوى)</small><h2 style="margin:.2em 0">'+(cur?cur:"قبل A1")+'</h2>'+(nextL?'<p class="note">الخطوة القادمة: '+nextL.id+' ('+nextL._g+'/'+nextL._t+' قدرات)</p>':"")+'</div>';
 (window.STD||[]).forEach(function(l){var pc=l._t?Math.round(100*l._g/l._t):0;o+='<div class="card"><div class="row"><b class="en" style="font-size:18px">'+esc(l.cefr)+'</b><span class="sp"></span><b>'+(l._t?l._g+"/"+l._t:"قريباً")+'</b></div><p class="note" style="margin:.3em 0">'+esc(l.who)+'</p><div class="bar"><i style="width:'+pc+'%;background:'+lvColor(l.id)+'"></i></div><table class="xt"><tr><td>IELTS</td><td class="en">'+esc(l.ielts)+'</td></tr><tr><td>TOEFL iBT</td><td class="en">'+esc(l.toefl)+'</td></tr><tr><td>Duolingo</td><td class="en">'+esc(l.det)+'</td></tr></table>'+l.can.map(function(c){var ok=c[1].every(function(i){return S.done[i]});return '<div class="cd'+(ok?" ok":"")+'">'+(ok?"✅":"⬜")+' أستطيع أن: '+esc(c[0])+'</div>'}).join("")+'</div>'});
 o+='<p class="note">المقارنة تقريبية وليست تكافؤاً رسمياً. المصادر: دليل درجات Duolingo English Test، ومقياس TOEFL iBT الجديد (1 إلى 6) من ETS. تأكد من الدرجة التي تطلبها الجهة التي تتقدم إليها.</p><a class="btn sec" href="#/progress">رجوع</a>';app.innerHTML=o}
function fav(){nav("progress");var ks=Object.keys(S.fav);var o='<h2>⭐ كلماتي المفضلة ('+ks.length+')</h2>';if(!ks.length)o+='<div class="card center"><p>لسه مفيش كلمات. اضغط ☆ جنب أي كلمة في المفردات لإضافتها هنا.</p></div>';else o+='<div class="card">'+ks.map(function(k){var w=WORDS[k];return '<div class="vw"><div class="sp"><div class="w">'+en(k)+'</div><div class="a">'+esc(w?w.ar:"")+'</div></div><button class="ib fv on rm" data-f="'+esc(k)+'" aria-label="إزالة">★</button>'+spk(k)+'</div>'}).join("")+'</div>';o+='<a class="btn sec" href="#/progress">رجوع</a>';app.innerHTML=o}
function stepVocab(x,el){var o='<div class="card"><h3>كلمات الدرس ('+x.v.length+')</h3><p class="note">اضغط 🔊 للنطق الطبيعي و🐢 للنطق البطيء. كررها بصوت عالٍ.</p>'+x.v.map(function(w){return '<div class="vw"><div class="sp"><div class="w">'+en(w[0])+'</div><div class="a">'+esc(w[1])+'</div></div>'+favBtn(w[0])+spk(w[0])+'</div>'}).join("")+'</div>';
 o+='<button class="btn sec big" id="all">▶️ استمع لكل الكلمات</button><div style="height:10px"></div>'+nextBtn(x,"grammar","القاعدة");el.innerHTML=o;
 $("#all").onclick=function(){var i=0;function n(){if(i>=x.v.length||!$("#all"))return;speak(x.v[i++][0],{done:function(){setTimeout(n,500)}})}n()}}
function stepGrammar(x,el){var o='<div class="card g"><h3>'+esc(x.g.t)+'</h3>'+x.g.b+'</div><div class="card exs"><h3>أمثلة</h3>'+x.g.ex.map(function(e){return '<div class="e"><div class="sp">'+en(e[0])+'<div class="note">'+esc(e[1])+'</div></div>'+spk(e[0])+'</div>'}).join("")+'</div>'+nextBtn(x,"dialogue","حوار");el.innerHTML=o}
function stepDialogue(x,el){var d=(window.DLG||{})[x.id]||[];if(!d.length){el.innerHTML='<div class="card">لا يوجد حوار.</div>'+nextBtn(x,"video","فيديو ونطق");return}
 var names=[];d.forEach(function(l){if(names.indexOf(l[0])<0)names.push(l[0])});var role=-1,hide=false;
 function draw(){var o='<div class="card"><h3>💬 حوار الدرس</h3><p class="note">اضغط على أي سطر للاستماع. ثم جرّب لعب الدور: اختر شخصية وانطق سطورها أنت، وبعدها اضغط على السطر لتسمع الإجابة النموذجية.</p><div class="row" style="margin-bottom:10px"><button class="btn sec sm" id="dall">▶️ استمع للحوار</button>'+names.map(function(n,i){return '<button class="btn sm '+(role===i?"":"sec")+'" data-role="'+i+'">أنا '+esc(n)+'</button>'}).join("")+(role>=0?'<button class="btn sec sm" data-role="-1">إيقاف لعب الدور</button>':"")+'</div>';
  o+=d.map(function(l,i){var mine=role>=0&&names.indexOf(l[0])===role;return '<div class="vw" data-l="'+i+'" style="cursor:pointer"><div class="ib sl" style="width:34px;height:34px;font-size:13px;display:flex;align-items:center;justify-content:center">'+esc(l[0].slice(0,2))+'</div><div class="sp"><div class="en" style="font-weight:700;font-size:17px;'+(mine?'filter:blur(6px)':'')+'" data-t="'+i+'">'+esc(l[1])+'</div><div class="a">'+esc(l[2])+'</div></div><button class="ib" data-s="'+esc(l[1])+'">🔊</button></div>'}).join("")+'</div>'+nextBtn(x,"video","فيديو ونطق");el.innerHTML=o;
  [].forEach.call(el.querySelectorAll("[data-role]"),function(b){b.onclick=function(){role=+b.getAttribute("data-role");draw()}});
  [].forEach.call(el.querySelectorAll(".vw"),function(r){r.onclick=function(e){if(e.target.closest("[data-s]"))return;var i=+r.getAttribute("data-l");var t=el.querySelector('[data-t="'+i+'"]');if(t)t.style.filter="none";speak(d[i][1],{rate:1})}});
  $("#dall").onclick=function(){var i=0;function n(){if(i>=d.length||!$("#dall"))return;var k=i++;var t=el.querySelector('[data-t="'+k+'"]');if(t)t.style.filter="none";speak(d[k][1],{done:function(){setTimeout(n,450)}})}n()}}
 draw()}
// generated "Khatwa" video
function slidesFor(x){var s=[{lab:"درس خطوة",big:x.en,ar:x.t,say:x.en,rate:.9}];
 x.v.forEach(function(w){s.push({lab:"كلمة",big:w[0],ar:w[1],say:w[0],rate:.6,again:1})});
 x.g.ex.forEach(function(e){s.push({lab:"جملة",big:e[0],ar:e[1],say:e[0],rate:.65,again:1,small:1})});
 s.push({lab:"أحسنت!",big:"Well done!",ar:"كرر الدرس بصوت عالٍ ثم انتقل للتدريب",say:"Well done! See you in the next lesson.",rate:.9});return s}
function stepVideo(x,el){var sl=slidesFor(x),i=0,playing=false,tk=0;
 var o='<div class="card"><h3>🎞️ فيديو خطوة: نطق الدرس</h3><div id="sld"></div><div class="bar" style="margin:10px 0"><i id="sp" style="width:0"></i></div><div class="row"><button class="btn" id="pl">▶️ تشغيل</button><button class="btn sec sm" id="pv">⏮</button><button class="btn sec sm" id="nx">⏭</button><span class="sp"></span><span class="note" id="cn"></span></div><p class="note">كل كلمة وجملة تُنطق ببطء ثم بسرعة طبيعية. '+(hasTTS()?"":"⚠️ جهازك لا يدعم النطق الصوتي، ستظهر الشرائح فقط.")+'</p></div>';
 var vids=(x.vid||[]).filter(function(id){return VID[id]});
 o+='<div class="card"><h3>📺 فيديوهات تعليمية موثوقة</h3>'+(vids.length?vids.map(function(id){var m=VID[id];return '<div class="vid" data-v="'+id+'"><img src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt="" onerror="this.style.display=\'none\'"><button class="play" aria-label="تشغيل">▶</button></div><div class="vmeta"><b class="en">'+esc(m.t)+'</b><br>القناة: <span class="en">'+esc(m.c)+'</span> • <a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">افتح على يوتيوب</a></div>'}).join("")+'<p class="note">لو الفيديو لم يفتح (إنترنت ضعيف أو غير متاح)، أكمل بالدرس المكتوب وفيديو خطوة بالأعلى.</p>':'<p class="note">لا يوجد فيديو خارجي لهذا الدرس. فيديو خطوة بالأعلى يغطي النطق كاملاً.</p>')+'</div>'+nextBtn(x,"practice","ابدأ التدريب");el.innerHTML=o;
 [].forEach.call(el.querySelectorAll(".vid"),function(v){v.onclick=function(){var id=v.getAttribute("data-v");v.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1" allow="accelerometer;autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';v.onclick=null}});
 function draw(){var s=sl[i];$("#sld").innerHTML='<div class="slide"><div class="lab">'+s.lab+'</div><div class="big en" style="'+(s.small?"font-size:clamp(22px,6vw,38px)":"")+'">'+esc(s.big)+'</div><div class="ar">'+esc(s.ar)+'</div></div>';$("#sp").style.width=Math.round(100*(i+1)/sl.length)+"%";$("#cn").innerHTML='<span class="en">'+(i+1)+" / "+sl.length+"</span>"}
 function play(my){if(my!==tk||!playing)return;var s=sl[i];draw();speak(s.say,{rate:s.rate,done:function(){if(my!==tk||!playing)return;var nx=function(){if(my!==tk||!playing)return;if(i<sl.length-1){i++;play(my)}else{playing=false;$("#pl").textContent="🔁 إعادة"}};
  if(s.again)setTimeout(function(){if(my!==tk||!playing)return;speak(s.say,{rate:1,done:function(){setTimeout(nx,500)}})},500);else setTimeout(nx,600)}})}
 function start(){playing=true;tk++;$("#pl").textContent="⏸ إيقاف";play(tk)}
 function stop(){playing=false;tk++;stopSpeech();$("#pl").textContent="▶️ تشغيل"}
 $("#pl").onclick=function(){if(playing)stop();else{if(i>=sl.length-1&&$("#pl").textContent.indexOf("إعادة")>-1)i=0;start()}};
 $("#nx").onclick=function(){stop();if(i<sl.length-1)i++;draw()};$("#pv").onclick=function(){stop();if(i>0)i--;draw()};draw()}
// ---------- quiz engine ----------
function mkMcq(w,pool){var d=pick(pool.filter(function(p){return p.ar!==w.ar}),2).map(function(p){return p.ar});var o=shuffle([w.ar].concat(d));return{k:"mcq",p:'ما معنى '+en(w.en)+'؟',o:o,a:o.indexOf(w.ar),sp:w.en,w:w.en}}
function mkListen(w,pool){var d=pick(pool.filter(function(p){return p.en!==w.en}),2).map(function(p){return p.en});var o=shuffle([w.en].concat(d));return{k:"mcq",p:'استمع واختر الكلمة التي سمعتها:',o:o,a:o.indexOf(w.en),listen:w.en,en:1,w:w.en}}
function mkType(w){return{k:"type",p:'اكتب بالإنجليزية: <b>'+esc(w.ar)+'</b>',ans:w.en,w:w.en,sp:w.en}}
function mkOrder(e){return{k:"order",p:'رتّب الجملة: <b>'+esc(e[1])+'</b>',ans:e[0],toks:shuffle(e[0].split(" "))}}
function mkHand(q){var o=q[1],c=o[q[2]],sh=shuffle(o);return{k:"mcq",p:q[0].indexOf("___")>-1||/[A-Za-z]/.test(q[0])&&!/[\u0600-\u06FF]/.test(q[0])?'<span class="en">'+esc(q[0])+'</span>':esc(q[0]),o:sh,a:sh.indexOf(c),why:q[3],en:/[A-Za-z]/.test(c)}}
function lessonQs(x,n,hand){var pool=x.v.map(function(w){return{en:w[0],ar:w[1]}}),qs=[];
 if(hand!==false)x.q.forEach(function(q){qs.push(mkHand(q))});
 pick(pool,5).forEach(function(w,i){qs.push(i%2?mkListen(w,pool):mkMcq(w,pool))});
 pick(pool,3).forEach(function(w){qs.push(mkType(w))});
 pick(x.g.ex,2).forEach(function(e){qs.push(mkOrder(e))});
 return shuffle(qs).slice(0,n||qs.length)}
function missKey(q){return String(q.p).replace(/<[^>]*>/g,"").slice(0,80)+"|"+(q.k==="mcq"?q.o[q.a]:(q.ans||""))}
function missLog(q,good,correct,why){try{var k=missKey(q);if(good){if(S.miss[k]){S.miss[k].ok=(S.miss[k].ok||0)+1;if(S.miss[k].ok>=2)delete S.miss[k];save()}return}
 var m=S.miss[k]||{n:0,ok:0};m.n++;m.ok=0;m.k=q.k;m.p=q.p;m.c=correct;m.why=why||"";if(q.k==="mcq"){m.o=q.o;m.a=q.a;m.en=q.en?1:0}S.miss[k]=m;save()}catch(e){}}
function mistakes(){nav("review");var ks=Object.keys(S.miss);var o='<h2>📝 دفتر أخطائي ('+ks.length+')</h2>';
 if(!ks.length){app.innerHTML=o+'<div class="card center"><p>لا توجد أخطاء مسجّلة. الأسئلة التي تخطئ فيها في الاختبارات ستظهر هنا لتتدرّب عليها، وتخرج من الدفتر بعد إجابتين صحيحتين.</p></div>';return}
 o+='<button class="btn big" id="mp">🔁 تدرّب على أخطائي</button><div style="height:12px"></div><div id="mq"></div>';
 o+=ks.slice(0,30).map(function(k){var m=S.miss[k];return '<div class="card"><div class="q">'+m.p+'</div><div class="fb ok">'+'✔ <span class="en">'+esc(m.c)+'</span>'+(m.why?'<div style="font-weight:400">'+esc(m.why)+'</div>':"")+'</div><small class="note">أخطأت '+m.n+' مرة</small></div>'}).join("");
 app.innerHTML=o;
 $("#mp").onclick=function(){var qs=ks.filter(function(k){return S.miss[k].k==="mcq"}).map(function(k){var m=S.miss[k];return{k:"mcq",p:m.p,o:m.o,a:m.a,why:m.why,en:m.en}});if(!qs.length){alert("لا توجد أسئلة اختيار للتدرّب عليها.");return}qs=shuffle(qs).slice(0,10);$("#mp").style.display="none";runQuiz($("#mq"),qs,{srs:false,onEnd:function(sc,ok,n){addXp(ok*2);$("#mq").innerHTML='<div class="card center"><h3>'+ok+' / '+n+'</h3><a class="btn" href="#/mistakes">رجوع للدفتر</a></div>'}})}}
function listen(h){nav("review");var lv=h[1];
 if(!lv){var o='<h2>👂 فهم المسموع</h2><p class="note">استمع لجملة من حوارات الدروس بالصوت الأمريكي، ثم اختر معناها الصحيح. ١٠ جمل في كل جولة.</p>';LV.forEach(function(l){var n=0;l.lessons.forEach(function(x){n+=(window.DLG&&window.DLG[x.id]||[]).length});o+='<a class="card lvl" href="#/listen/'+l.id+'"><div class="badge" style="background:'+l.color+'">'+l.id+'</div><div class="sp"><h3>'+l.name+'</h3><small>'+n+' جملة مسموعة</small></div></a>'});app.innerHTML=o;return}
 var L=LV.filter(function(l){return l.id===lv})[0];if(!L){go();return}
 var pool=[];L.lessons.forEach(function(x){(window.DLG&&window.DLG[x.id]||[]).forEach(function(d){if(window.AUDIO&&window.AUDIO[d[1]])pool.push(d)})});
 var picks=shuffle(pool).slice(0,10);
 var qs=picks.map(function(d){var wrong=shuffle(pool.filter(function(x){return x[2]!==d[2]})).slice(0,2).map(function(x){return x[2]});var opts=shuffle([d[2]].concat(wrong));return{k:"mcq",p:"استمع ثم اختر المعنى الصحيح",listen:d[1],o:opts,a:opts.indexOf(d[2]),why:d[1]+"  =  "+d[2]}});
 app.innerHTML='<h2>👂 فهم المسموع • '+L.id+'</h2><div id="lq"></div>';
 runQuiz($("#lq"),qs,{srs:false,onEnd:function(sc,ok,n){addXp(ok*2);$("#lq").innerHTML='<div class="card center"><h3>'+ok+' / '+n+(ok>=8?" 🎉":"")+'</h3><p class="note">+'+ok*2+' نقطة</p><a class="btn" href="#/listen/'+L.id+'">جولة جديدة</a> <a class="btn sec" href="#/listen">المستويات</a></div>'}})}
function runQuiz(el,qs,opt){var i=0,ok=0,n0=qs.length;
 function show(){if(i>=qs.length){return end()}var q=qs[i],o='<div class="card"><div class="row"><span class="chip">'+(i+1)+' / '+qs.length+'</span><span class="sp"></span><span class="note">✓ '+ok+'</span></div><div class="bar" style="margin:8px 0 14px"><i style="width:'+Math.round(100*i/qs.length)+'%"></i></div><div class="q">'+q.p+'</div>';
  if(q.listen)o+='<div class="row" style="margin-bottom:10px"><button class="btn sec" data-s="'+esc(q.listen)+'">🔊 استمع</button><button class="btn sec" data-s="'+esc(q.listen)+'" data-r=".6">🐢 ببطء</button></div>';
  if(q.k==="mcq")o+='<div class="opts">'+q.o.map(function(t,j){return '<button class="opt" data-j="'+j+'">'+(q.en?en(t):esc(t))+'</button>'}).join("")+'</div>';
  else if(q.k==="type")o+=(q.sp?'<div class="row" style="margin-bottom:10px">'+'<span class="note">تلميح صوتي:</span>'+'<button class="ib" data-s="'+esc(q.sp)+'">🔊</button></div>':"")+'<input class="inp" id="in" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="type here"><div style="height:10px"></div><button class="btn" id="chk">تحقق</button>';
  else o+='<div class="toks" id="ans"></div><div class="toks pool" id="pool">'+q.toks.map(function(t,j){return '<button class="tok" data-t="'+j+'">'+esc(t)+'</button>'}).join("")+'</div><button class="btn" id="chk">تحقق</button>';
  o+='<div id="fb"></div></div>';el.innerHTML=o;if(q.listen)setTimeout(function(){speak(q.listen)},250);
  if(q.k==="mcq")[].forEach.call(el.querySelectorAll(".opt"),function(b){b.onclick=function(){fin(+b.getAttribute("data-j")===q.a,q.o[q.a],q.why,b)}});
  else if(q.k==="type"){var inp=$("#in");inp.focus();var f=function(){var v=inp.value.trim().toLowerCase().replace(/[.!?,]/g,""),t=q.ans.toLowerCase().replace(/[.!?,]/g,"");fin(v===t,q.ans)};$("#chk").onclick=f;inp.onkeydown=function(e){if(e.key==="Enter")f()}}
  else{var chosen=[];[].forEach.call(el.querySelectorAll("#pool .tok"),function(b){b.onclick=function(){if(b.disabled)return;b.disabled=true;b.style.opacity=.3;var a=document.createElement("button");a.className="tok";a.textContent=b.textContent;a.onclick=function(){a.remove();b.disabled=false;b.style.opacity=1;chosen.splice(chosen.indexOf(b),1)};$("#ans").appendChild(a);chosen.push(b)}});
   $("#chk").onclick=function(){var v=[].map.call(el.querySelectorAll("#ans .tok"),function(t){return t.textContent}).join(" ");fin(v===q.ans,q.ans)}}
  function fin(good,correct,why,btn){if(q.done)return;q.done=1;
   if(good&&!q.retried)ok++;
   if(!good&&!q.retried&&qs.length<40){q.retried=1;q.done=0;qs.push(q)}
   missLog(q,good,correct,why);if(opt.track)opt.track(i,good);if(q.w&&opt.srs)srsGrade(q.w,good);if(!good&&q.w&&opt.onWrong)opt.onWrong(q.w);
   if(q.k==="mcq"){[].forEach.call(el.querySelectorAll(".opt"),function(b,j){b.disabled=true;if(j===q.a)b.classList.add("ok");else if(b===btn)b.classList.add("bad")})}
   var fb=$("#fb");fb.innerHTML='<div class="fb '+(good?"ok":"bad")+'">'+(good?"✅ ممتاز!":"❌ الإجابة الصحيحة: ")+(good?"":'<span class="en">'+esc(correct)+'</span>')+(why?'<div style="font-weight:400;margin-top:4px">'+esc(why)+'</div>':"")+'</div><div style="height:10px"></div><button class="btn big" id="nq">'+(i+1>=qs.length?"النتيجة":"التالي")+'</button>';
   if(q.k!=="mcq"){var c=$("#chk");if(c)c.disabled=true;var ii=$("#in");if(ii)ii.disabled=true}
   $("#nq").onclick=function(){i++;show()};$("#nq").focus();if(q.sp&&good)speak(q.sp);else if(q.k==="order"&&good)speak(q.ans)}}
 function end(){accLog(ok,n0);var sc=Math.round(100*ok/n0);opt.onEnd(sc,ok,n0)}
 show()}
function stepPractice(x,el){var o='<div class="card center"><h3>✏️ تدريب حر</h3><p class="note">أسئلة متنوعة: معنى، استماع، كتابة، ترتيب جمل. بدون ضغط، كرر كما تشاء.</p><button class="btn big" id="go">ابدأ التدريب</button></div>'+nextBtn(x,"quiz","الاختبار القصير");el.innerHTML=o;
 $("#go").onclick=function(){var qs=lessonQs(x,10);runQuiz(el,qs,{srs:false,onEnd:function(sc,ok,n){addXp(ok*2);el.innerHTML='<div class="card center"><div class="big-score">'+sc+'%</div><p>'+ok+' من '+n+' صحيحة (+'+ok*2+' نقطة)</p><button class="btn" id="again">تدريب جديد</button></div>'+nextBtn(x,"quiz","الاختبار القصير");$("#again").onclick=function(){stepPractice(x,el);$("#go").click()}}})}}
function stepQuiz(x,el){el.innerHTML='<div class="card center"><h3>🏆 الاختبار القصير</h3><p class="note">٨ أسئلة. تحتاج ٧٠٪ لإكمال الدرس وإضافة كلماته لمراجعتك اليومية.</p><button class="btn big" id="go">ابدأ</button></div>';
 $("#go").onclick=function(){var wrongW=[];runQuiz(el,lessonQs(x,8),{srs:false,onWrong:function(w){if(wrongW.indexOf(w)<0)wrongW.push(w)},onEnd:function(sc,ok,n){var pass=sc>=70,nl;
  wrongW.forEach(function(w){srsAdd(w);var r=S.srs[w]||(S.srs[w]={box:0,due:0});r.box=0;r.due=dayNum(today());save()});
  if(pass){var first=!S.done[x.id];var prev=S.done[x.id];S.done[x.id]={score:Math.max(sc,prev?prev.score:0),date:today()};x.v.forEach(function(w){srsAdd(w[0])});if(first)addXp(30+ok*3);else addXp(ok);save();nl=nextLesson()}
  el.innerHTML='<div class="card center"><div class="big-score" style="color:'+(pass?"var(--ok)":"var(--bad)")+'">'+sc+'%</div><h3>'+(pass?"🎉 أكملت الدرس!":"قريب! جرّب مرة أخرى")+'</h3><p class="note">'+ok+' من '+n+(pass?" • تمت إضافة كلمات الدرس إلى المراجعة اليومية":" • راجع القاعدة والمفردات ثم أعد المحاولة")+(wrongW.length?'<br><span style="font-size:13px">'+wrongW.length+' كلمة غلط فيها دخلت مراجعتك النهاردة.</span>':'')+'</p></div>'+(pass&&nl?'<a class="btn big" href="#/lesson/'+nl.id+'">الدرس التالي: '+esc(nl.t)+'</a>':'')+(pass&&!nl?'<a class="btn big" href="#/levels">أنهيت كل الدروس 🎉</a>':'')+'<div style="height:10px"></div><button class="btn sec big" id="re">إعادة الاختبار</button>';$("#re").onclick=function(){stepQuiz(x,el);$("#go").click()};stat()}})}}
// ---------- review ----------
// ---------- review schedule (from the learner's own data) ----------
function reviewSched(){var d=dayNum(today()),o={over:0,today:0,tom:0,week:0,later:0};for(var k in S.srs){if(!WORDS[k])continue;var dd=S.srs[k].due-d;if(dd<0)o.over++;else if(dd===0)o.today++;else if(dd===1)o.tom++;else if(dd<=7)o.week++;else o.later++}return o}
function schedCard(){var s=reviewSched(),tot=Object.keys(S.srs).length;
 if(!tot)return'';
 return '<div class="card"><h3>📅 مواعيد المراجعة</h3><div class="stats"><div class="stat"><b>'+(s.over+s.today)+'</b>مستحقة النهاردة</div><div class="stat"><b>'+s.tom+'</b>بكرة</div><div class="stat"><b>'+s.week+'</b>خلال الأسبوع</div><div class="stat"><b>'+s.later+'</b>بعد كده</div></div>'+(s.over?'<p class="note">فيه '+s.over+' كلمة فات موعدها. راجعها النهاردة قبل ما تتراكم.</p>':'<p class="note">كل كلمة بترجعلك في موعدها: ١، ٢، ٤، ٨، ١٦، ٣٢ يوم. الإجابة الغلط بترجّعها لأول الدورة.</p>')+'</div>'}
// ---------- words per level ----------
function lvWords(lvId){var a=[];for(var k in WORDS)if(WORDS[k].lv===lvId)a.push(k);return a}
function lvLearned(lvId){return lvWords(lvId).filter(function(k){return S.srs[k]}).length}
function lvMastered(lvId){return lvWords(lvId).filter(function(k){return S.srs[k]&&S.srs[k].box>=4}).length}
function forecastCard(){var ks=Object.keys(S.srs);if(!ks.length)return'';
 var d=dayNum(today()),days=[],max=1,lbl=["النهاردة","بكرة","+٢","+٣","+٤","+٥","+٦"];
 for(var k=0;k<7;k++){var c=0;for(var j=0;j<ks.length;j++){var w=ks[j];if(!WORDS[w])continue;var dd=S.srs[w].due-d;if(k===0?dd<=0:dd===k)c++}days.push(c);if(c>max)max=c}
 return '<div class="card"><h3>📈 المراجعة الجاية ٧ أيام</h3><div class="fc">'+days.map(function(c,i){return '<div class="fcb"><i style="height:'+Math.round(100*c/max)+'%"></i><b>'+c+'</b><small>'+lbl[i]+'</small></div>'}).join("")+'</div><p class="note">العدد ده جاي من مواعيد كلماتك نفسها، مش تقدير.</p></div>'}
function accCard(){var rows=[],tot=0,totok=0;
 for(var k=6;k>=0;k--){var s=dateFromDay(dayNum(today())-k),a=S.acc[s];if(a&&a.n){rows.push([s,a.ok,a.n,Math.round(100*a.ok/a.n)]);tot+=a.n;totok+=a.ok}}
 if(!rows.length)return'';
 var p=tot?Math.round(100*totok/tot):0;
 return '<div class="card"><h3>🎯 دقة الإجابة آخر ٧ أيام</h3><div class="row"><b>'+p+'%</b><span class="sp"></span><small class="note">'+totok+' صح من '+tot+' سؤال</small></div><div class="bar" style="margin-top:8px"><i style="width:'+p+'%;background:#0ea5e9"></i></div><div class="fc" style="margin-top:10px">'+rows.map(function(r){return '<div class="fcb"><i style="height:'+Math.max(4,r[3])+'%;background:#0ea5e9"></i><b>'+r[3]+'%</b><small>'+r[0].slice(5)+'</small></div>'}).join("")+'</div></div>'}
// ---------- offline pack ----------
function audioFilesFor(lvId){var set={};
 var l=LV.filter(function(x){return x.id===lvId})[0];if(!l)return[];
 function addT(t){if(!t)return;var id=window.AUDIO&&window.AUDIO[t];if(id)set["audio/n_"+id+".mp3"]=1}
 l.lessons.forEach(function(x){
  (x.v||[]).forEach(function(w){addT(w[0])});
  (x.g&&x.g.ex||[]).forEach(function(e){addT(e[0])});
  (x.dlg||[]).forEach(function(d){addT(d[1])});
  if(x.read){if(x.read.en)addT(x.read.en);if(typeof x.read==="string")addT(x.read)}
 });
 return Object.keys(set)}
function khCacheName(){return caches.keys().then(function(ks){var m=ks.filter(function(x){return x.indexOf("khatwa-v")===0});return m.sort().pop()})}
function cachedAudio(){return khCacheName().then(function(n){if(!n)return{};return caches.open(n).then(function(c){return c.keys()}).then(function(rs){var m={};rs.forEach(function(r){var u=r.url,i=u.indexOf("/audio/");if(i>=0)m[u.slice(i+1)]=1});return m})})}
function offline(){nav("progress");
 var allFiles=Object.keys(window.AUDIO||{}).map(function(t){return "audio/n_"+window.AUDIO[t]+".mp3"});
 var supported=("caches" in window);
 app.innerHTML='<h2>📥 بدون نت</h2>'
  +'<p class="note">التطبيق بيفتح من غير نت بعد أول زيارة، والدروس محفوظة على جهازك. الصوت بيتحمّل أول مرة تشغّل الكلمة؛ من هنا تنزّل صوت مستوى كامل مرة واحدة فيشتغل من غير نت.</p>'
  +'<div class="card"><div class="row"><b>الصوت المحفوظ</b><span class="sp"></span><b id="ofc">…</b></div><div class="bar" style="margin-top:8px"><i id="ofb" style="width:0%"></i></div><small class="note" id="ofn">بنجهّز الحالة…</small></div>'
  +LV.map(function(l){return '<div class="card"><div class="row"><b>'+l.id+' • '+esc(l.name)+'</b><span class="sp"></span><small class="note" id="ofc-'+l.id+'">…</small></div><button class="btn sec sm ofdl" data-lv="'+l.id+'" style="margin-top:8px">تحميل صوت '+l.id+'</button></div>'}).join("")
  +'<button class="btn" id="ofall" style="display:block;width:100%;margin-bottom:10px">تحميل صوت كل المستويات</button>'
  +'<p class="note" id="ofmsg"></p>';
 function refresh(){
  if(!supported){$("#ofn").textContent="المتصفح ده مش بيدعم الحفظ للاستخدام بدون نت.";return}
  cachedAudio().then(function(m){
   var hit=allFiles.filter(function(f){return m[f]}).length;
   $("#ofc").textContent=hit+" / "+allFiles.length;
   $("#ofb").style.width=Math.round(100*hit/allFiles.length)+"%";
   $("#ofn").textContent=hit>=allFiles.length?"كل الصوت محفوظ: التطبيق شغال بالكامل من غير نت.":"كل ما تشغّل كلمة أو تحمّل مستوى، الصوت بيتحفظ ويتزاد الرقم.";
   LV.forEach(function(l){var f=audioFilesFor(l.id),h=f.filter(function(x){return m[x]}).length;$("#ofc-"+l.id).textContent=h+" / "+f.length+" ملف صوت";});
  }).catch(function(){$("#ofn").textContent="مش قادرين نقرأ حالة الحفظ في المتصفح ده."})}
 function run(list,btn){
  if(!supported){$("#ofmsg").textContent="الحفظ بدون نت مش متاح في المتصفح ده.";return}
  if(!list.length){$("#ofmsg").textContent="مفيش ملفات صوت للمستوى ده.";return}
  if(btn)btn.disabled=true;
  var i=0,ok=0,err=0;
  function step(){
   if(i>=list.length){$("#ofmsg").textContent="خلصنا: "+ok+" ملف اتحفظ"+(err?"، و"+err+" ملف فشل تحميله":"")+".";if(btn)btn.disabled=false;refresh();return}
   var b=list.slice(i,i+8);i+=8;
   Promise.all(b.map(function(f){return fetch(f).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()}).then(function(){ok++}).catch(function(){err++})}))
    .then(function(){$("#ofmsg").textContent="بنحمّل… "+Math.min(i,list.length)+" من "+list.length;step()})
  }
  step()}
 $("#ofall").onclick=function(){run(allFiles,this)};
 [].forEach.call(document.querySelectorAll(".ofdl"),function(b){b.onclick=function(){run(audioFilesFor(b.getAttribute("data-lv")),b)}});
 refresh()}

function review(h){nav("review");var due=dueWords();
 if(!due.length){var n=Object.keys(S.srs).length;app.innerHTML='<div class="card center"><h2>🎉 لا مراجعة الآن</h2><p>'+(n?"كل كلماتك ("+n+") في موعدها. عد غداً.":"أنهِ أول درس ليبدأ نظام المراجعة (التكرار المتباعد).")+'</p><a class="btn" href="#/">الرئيسية</a></div><div class="card note">كيف يعمل؟ كل كلمة تعود إليك بعد ١، ٢، ٤، ٨، ١٦، ٣٢ يوماً كلما أجبت صح. الخطأ يعيدها لأول الدورة.</div>'+schedCard();return}
 var size=(h&&h[1])||"15",lim=size==="all"?0:(+size||15);
 var ws=lim?pick(due,lim):shuffle(due),pool=Object.keys(WORDS).map(function(k){return WORDS[k]});
 var qs=ws.map(function(k,i){var w=WORDS[k];return i%3===2?mkType(w):(i%3?mkListen(w,pool):mkMcq(w,pool))});
 app.innerHTML='<h2>🔁 مراجعة اليوم</h2><p class="note">'+due.length+' كلمة مستحقة. جلسة من '+qs.length+' سؤالاً.</p>'
  +(due.length>15?'<div class="row" style="gap:6px;margin-bottom:10px"><a class="btn sec sm" href="#/review/15">جلسة ١٥</a><a class="btn sec sm" href="#/review/30">جلسة ٣٠</a><a class="btn sec sm" href="#/review/all">المستحق كله ('+due.length+')</a></div>':'')
  +schedCard()+forecastCard()+'<div id="rv"></div>';
 runQuiz($("#rv"),qs,{srs:true,onEnd:function(sc,ok,n){addXp(ok*2);$("#rv").innerHTML='<div class="card center"><div class="big-score">'+sc+'%</div><p>'+ok+' من '+n+' • +'+ok*2+' نقطة</p></div>'+(dueWords().length?'<a class="btn big" href="#/review/'+size+'" onclick="setTimeout(function(){location.reload()},0)">جلسة أخرى ('+dueWords().length+' متبقية)</a>':'<a class="btn big" href="#/">تم! الرئيسية</a>');stat()}})}
// ---------- advanced conversations ----------
function adv(h){nav("review");var L=window.ADV||[];
 if(!L.length){app.innerHTML='<p class="note">مفيش محتوى.</p>';return}
 if(h[1]!==undefined&&L[+h[1]]){
  var d=L[+h[1]];
  app.innerHTML='<div class="row"><a href="#/adv" class="btn sec sm">→ كل المحادثات</a><span class="chip">'+esc(d.lv)+'</span></div>'
   +'<h2>'+esc(d.t)+'</h2><p class="note">'+esc(d.ta)+' • '+d.l.length+' جملة</p>'
   +'<div class="card" style="background:#f1f5f9"><b>💡 ملاحظة لغوية</b><p class="note" style="margin:.4em 0 0">'+esc(d.tip)+'</p></div>'
   +'<button class="btn" id="aplay" style="display:block;width:100%;margin-bottom:10px">▶️ اسمع الحوار كله</button>'
   +d.l.map(function(x){return '<div class="card" style="margin:8px 0"><div class="row"><b>'+esc(x[0])+'</b><span class="sp"></span>'+spk(x[1])+'</div><div class="en" style="direction:ltr;text-align:left;font-weight:600;font-size:16px">'+esc(x[1])+'</div><div class="a" style="font-size:14px">'+esc(x[2])+'</div></div>'}).join("");
  $("#aplay").onclick=function(){var i=0;(function step(){if(i>=d.l.length)return;var t=d.l[i][1];speak(t,{rate:1});var wait=1200+t.length*70;i++;setTimeout(step,wait)})()};
  return}
 app.innerHTML='<h2>🎩 محادثات متقدمة</h2><p class="note">'+L.length+' محادثات واقعية بمستوى C1–C2: مقابلات، تفاوض، مراجعات شغل، تشخيص طبي، سيمينار، وشكاوى. جمل أطول وتراكيب أدق، وكل محادثة معاها ملاحظة لغوية.</p>'
  +L.map(function(d,i){return '<a class="card lvl" href="#/adv/'+i+'"><div class="badge" style="background:#1e293b">'+esc(d.lv)+'</div><div class="sp"><h3>'+esc(d.t)+'</h3><small>'+esc(d.ta)+' • '+d.l.length+' جملة</small></div></a>'}).join("");
}
// ---------- backup and restore ----------
function backup(){nav("progress");
 var done=Object.keys(S.done).length,words=Object.keys(S.srs).length;
 app.innerHTML='<h2>💾 نسخة احتياطية</h2><p class="note">تقدمك محفوظ على تليفونك بس. لو مسحت التطبيق أو غيّرت الموبايل، التقدم بيروح. نزّل نسخة من وقت للتاني وارجعها في أي وقت.</p>'
  +'<div class="card"><div class="row"><span>النقاط</span><span class="sp"></span><b>'+S.xp+'</b></div><div class="row"><span>الدروس المكتملة</span><span class="sp"></span><b>'+done+'</b></div><div class="row"><span>الكلمات في المراجعة</span><span class="sp"></span><b>'+words+'</b></div><div class="row"><span>النهاردة</span><span class="sp"></span><b>'+arDate(today())+'</b></div></div>'
  +'<button class="btn" id="bexp" style="display:block;width:100%;margin-top:10px">⬇️ نزّل نسخة من تقدمك</button>'
  +'<label class="btn sec" style="display:block;width:100%;margin-top:8px;text-align:center;cursor:pointer">⬆️ استرجع من ملف<input id="bimp" type="file" accept="application/json,.json" style="display:none"></label>'
  +'<div id="bmsg"></div>'
  +'<p class="note">الملف فيه تقدمك بس (نقاط، دروس، كلمات، أخطاء). مفيش أي بيانات شخصية، ومفيش حاجة بتطلع على أي سيرفر.</p>';
 $("#bexp").onclick=function(){
  var data={app:"khatwa",date:new Date().toISOString(),state:S};
  var blob=new Blob([JSON.stringify(data)],{type:"application/json"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="khatwa-backup-"+today()+".json";
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
  $("#bmsg").innerHTML='<div class="card" style="background:#ecfdf5"><p>✅ نزّلت النسخة. خليها في مكان آمن.</p></div>'};
 $("#bimp").onchange=function(e){
  var f=e.target.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){
   var d=null;try{d=JSON.parse(r.result)}catch(err){}
   if(!d||!d.state||typeof d.state!=="object"||!d.state.done){
    $("#bmsg").innerHTML='<div class="card" style="background:#fff1f2"><p>الملف ده مش نسخة صالحة من خطوة.</p></div>';return}
   var st=d.state,ld=Object.keys(st.done||{}).length;
   $("#bmsg").innerHTML='<div class="card"><p><b>الملف ده فيه:</b></p><p class="note">'+ld+' درس • '+(st.xp||0)+' نقطة • '+Object.keys(st.srs||{}).length+' كلمة'+(d.date?' • بتاريخ '+String(d.date).slice(0,10):'')+'</p><p class="note">الاسترجاع هيمسح تقدمك الحالي ويحط تقدم الملف.</p><button class="btn" id="bok" style="width:100%">أكّد الاسترجاع</button></div>';
   $("#bok").onclick=function(){S=st;save();location.hash="#/";location.reload()}};
  r.readAsText(f)};
}
// ---------- mixed test ----------
function mixBank(){
 var bank=[];
 (window.FIXES||[]).forEach(function(x){bank.push({ar:"تصحيح الأخطاء",q:'<span class="en" style="direction:ltr;font-weight:700">'+esc(x.w)+'</span>',lead:"اختار الجملة الصحيحة:",opts:x.o,ok:x.o[0],note:x.e})});
 (window.TRANS||[]).forEach(function(x){bank.push({ar:"الترجمة",q:esc(x.a),lead:"اختار الترجمة الطبيعية:",opts:x.o,ok:x.o[0],note:x.e})});
 (window.FAMS||[]).forEach(function(x){bank.push({ar:"عائلات الكلمات",q:'<span class="en" style="direction:ltr;font-weight:700">'+esc(x.q)+'</span>',lead:"كمّل بالكلمة الصح من عيلة "+esc(x.r)+":",opts:x.f.map(function(y){return y[0]}),ok:x.a,note:"عيلة "+x.r})});
 (window.IDIOMS||[]).forEach(function(x){bank.push({ar:"التعبيرات",q:'<span class="en" style="direction:ltr;font-weight:700">'+esc(x[0])+'</span>',lead:"إيه معنى التعبير ده؟",opts:[x[1]].concat(pick((window.IDIOMS||[]).filter(function(y){return y[1]!==x[1]}),2).map(function(y){return y[1]})),ok:x[1],note:x[2]})});
 return bank;
}
function mix(h){nav("review");
 var bank=mixBank();
 if(bank.length<10){app.innerHTML='<p class="note">مفيش محتوى كفاية.</p>';return}
 app.innerHTML='<h2>🧪 اختبار شامل</h2><p class="note">10 أسئلة عشوائية من كل حاجة اتعلمتها: تصحيح أخطاء، ترجمة، عائلات كلمات، وتعبيرات. مش اختبار مستوى رسمي، ده تشيك سريع على اللي في دماغك.</p>'
  +'<div class="card center"><button class="btn" id="ms" style="font-size:18px;padding:12px 26px">▶️ ابدأ الاختبار</button></div>';
 $("#ms").onclick=start;
 function start(){
  var its=pick(bank,10),i=0,ok=0,miss=[];
  function q1(){
   if(i>=its.length){addXp(ok*5);save();
    app.innerHTML='<div class="card center"><h2>🧪 النتيجة</h2><div class="big-score">'+ok+' / 10</div><p class="note">+'+ok*5+' نقطة</p>'
     +'<p class="note">'+(ok>=9?'مستواك ثابت، كمّل على المحتوى الأصعب.':ok>=6?'أساس كويس، راجع النقط اللي غلطت فيها.':'ابدأ من الشاشات اللي تحت وارجع للاختبار بعد كام يوم.')+'</p>'
     +(miss.length?'<p class="note">محتاج مراجعة: '+miss.join(" • ")+'</p>':'')
     +'<a class="btn" href="#/mix">اختبار تاني</a> <a class="btn sec" href="#/">الرئيسية</a></div>';stat();return}
   var it=its[i],opts=shuffle(it.opts.slice());
   app.innerHTML='<div class="row"><a href="#/" class="btn sec sm">→ خروج</a><span class="chip">'+(i+1)+' / 10</span><span class="chip">'+esc(it.ar)+'</span></div>'
    +'<div class="card"><p class="note">'+it.lead+'</p><p style="font-size:19px;margin:6px 0 14px">'+it.q+'</p><div id="mo"></div><div id="mf"></div></div>';
   var box=$("#mo");
   opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.fontSize="16px";b.textContent=o;
    b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});var good=(o===it.ok);
     if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";if(miss.indexOf(it.ar)<0)miss.push(it.ar);[].forEach.call(box.children,function(x){if(x.textContent===it.ok){x.style.background="#059669";x.style.color="#fff"}})}
     $("#mf").innerHTML='<div class="card" style="margin-top:12px;background:'+(good?"#ecfdf5":"#fff1f2")+'"><p><b>'+(good?"✅ صح":"❌ الصح:")+'</b> <span class="en" style="direction:ltr;font-weight:700">'+esc(it.ok)+'</span></p><p class="note">'+esc(it.note)+'</p></div>';
     setTimeout(function(){i++;q1()},good?1000:1800)};
    box.appendChild(b)})}
  q1();
 }
}
// ---------- short writing drills ----------
function write(h){nav("review");
 var L=window.TRANS||[];
 if(!L.length){app.innerHTML='<p class="note">مفيش محتوى.</p>';return}
 var its=pick(L,Math.min(8,L.length)),i=0,good=0;
 function norm(t){return String(t||"").toLowerCase().replace(/[^a-z0-9' ]/g," ").replace(/\s+/g," ").trim()}
 function q1(){
  if(i>=its.length){addXp(good*5);save();app.innerHTML='<div class="card center"><h2>✍️ خلصت التمرين</h2><div class="big-score">'+good+' / '+its.length+'</div><p class="note">+'+good*5+' نقطة • الجمل اللي كتبتها قريبة من الصح</p><a class="btn" href="#/write">تمرين جديد</a> <a class="btn sec" href="#/">الرئيسية</a></div>';stat();return}
  var it=its[i];
  app.innerHTML='<div class="row"><a href="#/" class="btn sec sm">→ خروج</a><span class="chip">'+(i+1)+' / '+its.length+'</span></div>'
   +'<div class="card"><p class="note">اكتب الجملة دي بالإنجليزي بأسلوبك:</p><p style="font-size:20px;font-weight:800;margin:6px 0 12px">'+esc(it.a)+'</p>'
   +'<textarea id="wi" class="en" style="width:100%;min-height:90px;padding:10px;border-radius:12px;border:1px solid #cbd5e1;direction:ltr;text-align:left;font-size:16px" placeholder="Write in English..."></textarea>'
   +'<button class="btn" id="wk" style="display:block;width:100%;margin-top:10px">تحقق</button></div><div id="wr"></div>';
  $("#wk").onclick=function(){
   var mine=norm($("#wi").value),model=norm(it.o[0]);
   if(!mine){$("#wr").innerHTML='<div class="card"><p class="note">اكتب حاجة الأول.</p></div>';return}
   var mw=model.split(" "),hit=mw.filter(function(w){return mine.split(" ").indexOf(w)>=0}).length;
   var pct=Math.round(100*hit/mw.length);
   $("#wk").disabled=true;
   $("#wr").innerHTML='<div class="card" style="background:'+(pct>=70?"#ecfdf5":pct>=40?"#fefce8":"#fff1f2")+'">'
    +'<div class="row"><b>'+(pct>=70?"✅ قريب جداً":pct>=40?"🟡 نص الطريق":"🔴 محتاج مراجعة")+'</b><span class="sp"></span><span class="chip">'+pct+'%</span></div>'
    +'<p class="note" style="margin:.4em 0">الجملة الصح:</p><div class="en" style="direction:ltr;text-align:left;font-weight:700;font-size:17px">'+esc(it.o[0])+'</div><div style="margin-top:6px">'+spk(it.o[0])+'</div>'
    +'<p class="note" style="margin-top:.6em">'+esc(it.e)+'</p></div>'
    +'<button class="btn" id="wn" style="display:block;width:100%;margin-top:8px">التالي</button>';
   if(pct>=70)good++;
   speak(it.o[0],{rate:1});
   $("#wn").onclick=function(){i++;q1()};
  };
 }
 q1();
}
// ---------- timed listening challenge ----------
function chal(){nav("review");
 var D=window.DLG||{},pool=[];
 Object.keys(D).forEach(function(k){D[k].forEach(function(l){if(l[1].split(" ").length>=4)pool.push({en:l[1],ar:l[2]})})});
 if(pool.length<10){app.innerHTML='<p class="note">مفيش محتوى كفاية.</p>';return}
 app.innerHTML='<h2>⏱️ تحدي الاستماع</h2><p class="note">10 جمل مسموعة، كل واحدة عندك 12 ثانية تختار معناها العربي. التحدي في السرعة، مش في الصعوبة.</p>'
  +'<div class="card center"><p class="note">'+pool.length+' جملة متاحة من محادثات التطبيق.</p><button class="btn" id="cs" style="font-size:18px;padding:12px 26px">▶️ ابدأ التحدي</button></div>';
 $("#cs").onclick=start;
 function start(){
  var its=pick(pool,10),i=0,ok=0,left=0,tick=null,locked=false;
  function stop(){if(tick)clearInterval(tick);tick=null}
  function q1(){
   stop();locked=false;
   if(i>=its.length){addXp(ok*4);save();app.innerHTML='<div class="card center"><h2>⏱️ خلص التحدي</h2><div class="big-score">'+ok+' / 10</div><p>+'+ok*4+' نقطة</p><p class="note">'+(ok*10>=80?'سماعك قوي.':ok*10>=50?'كويس، بس السرعة محتاجة تمرين.':'ابدأ بالجمل القصيرة وارجع للتحدي.')+'</p><a class="btn" href="#/chal">تحدي تاني</a> <a class="btn sec" href="#/">الرئيسية</a></div>';stat();return}
   var it=its[i],wrongs=pick(pool.filter(function(x){return x.ar!==it.ar}),2).map(function(x){return x.ar}),opts=shuffle([it.ar].concat(wrongs));
   app.innerHTML='<div class="row"><a href="#/" class="btn sec sm">→ خروج</a><span class="chip">'+(i+1)+' / 10</span><span class="chip" id="cl">⏱ 12</span></div>'
    +'<div class="card center"><p class="note">اسمع واختار المعنى الصح</p><button class="btn" id="cp" style="font-size:22px;padding:14px 28px">🔊 اسمع</button><div id="co" style="margin-top:16px"></div><div id="cf"></div></div>';
   speak(it.en,{rate:1});
   $("#cp").onclick=function(){speak(it.en,{rate:1})};
   left=12;
   tick=setInterval(function(){left--;var e=$("#cl");if(e)e.textContent="⏱ "+Math.max(0,left);if(left<=0){stop();timeout()}},1000);
   var box=$("#co");
   opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.fontSize="16px";b.textContent=o;
    b.onclick=function(){if(locked)return;locked=true;stop();[].forEach.call(box.children,function(x){x.disabled=true});var good=(o===it.ar);
     if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===it.ar){x.style.background="#059669";x.style.color="#fff"}})}
     $("#cf").innerHTML='<div class="card" style="margin-top:12px;background:'+(good?"#ecfdf5":"#fff1f2")+'"><div class="en" style="direction:ltr;text-align:left;font-weight:700">'+esc(it.en)+'</div><div class="a">'+esc(it.ar)+'</div></div>';
     setTimeout(function(){i++;q1()},good?900:1600)};
    box.appendChild(b)})}
  function timeout(){if(locked)return;locked=true;var it=its[i];
   $("#cf").innerHTML='<div class="card" style="margin-top:12px;background:#fff7ed"><p><b>⏱ الوقت خلص</b></p><div class="en" style="direction:ltr;text-align:left;font-weight:700">'+esc(it.en)+'</div><div class="a">'+esc(it.ar)+'</div></div>';
   setTimeout(function(){i++;q1()},1800)}
  q1();
 }
}
// ---------- role play ----------
function role(h){nav("review");var D=window.DLG||{},keys=Object.keys(D);
 if(!keys.length){app.innerHTML='<p class="note">مفيش محادثات.</p>';return}
 function title(id){var x=LESSONS.filter(function(l){return l.id===id})[0];return x?x.t:id}
 if(!h[1]){
  app.innerHTML='<h2>🎭 لعب الأدوار</h2><p class="note">اختار محادثة واختار مين تبقى فيها. دورك هيتحول لاختيارات، والباقي بيتكلم معاك بالصوت.</p>'
   +keys.map(function(k){var n=D[k].length;return '<a class="card lvl" href="#/role/'+k+'"><div class="badge" style="background:#be185d">🎭</div><div class="sp"><h3>'+esc(title(k))+'</h3><small>'+n+' جملة • '+esc(D[k][0][0])+' و '+esc(D[k][1][0])+'</small></div></a>'}).join("");
  return}
 var id=h[1],lines=D[id]||[];
 if(!lines.length){app.innerHTML='<p class="note">المحادثة دي مش موجودة. <a href="#/role">رجوع</a></p>';return}
 var names=[];lines.forEach(function(l){if(names.indexOf(l[0])<0)names.push(l[0])});
 var me=h[2]!==undefined?names[+h[2]]:null;
 if(!me){app.innerHTML='<div class="row"><a href="#/role" class="btn sec sm">→ رجوع</a></div><h2>'+esc(title(id))+'</h2><p class="note">تبقى مين في المحادثة؟</p>'
  +names.map(function(n,i){return '<a class="btn" href="#/role/'+id+'/'+i+'" style="display:block;margin:8px 0;text-align:center">'+esc(n)+'</a>'}).join("");return}
 var others=[];keys.forEach(function(k){if(k!==id)D[k].forEach(function(l){if(l[1].split(" ").length>3)others.push(l[1])})});
 var idx=0,ok=0,asked=0,done=false;
 function bubble(l,mine){return '<div class="card" style="background:'+(mine?"#eff6ff":"#f8fafc")+';margin:6px 0"><div class="row"><b>'+esc(l[0])+'</b><span class="sp"></span>'+spk(l[1])+'</div><div class="en" style="direction:ltr;text-align:left;font-weight:600">'+esc(l[1])+'</div><div class="a" style="font-size:13px">'+esc(l[2])+'</div></div>'}
 function draw(){
  var shown=lines.slice(0,idx).map(function(l){return bubble(l,l[0]===me)}).join("");
  if(done||idx>=lines.length){
   app.innerHTML='<div class="row"><a href="#/role" class="btn sec sm">→ محادثات تانية</a><span class="chip">'+ok+' / '+asked+'</span></div><h2>'+esc(title(id))+'</h2>'+shown
    +'<div class="card center"><h3>خلصت المحادثة</h3><p class="note">'+ok+' من '+asked+' رد صح • +'+(ok*5)+' نقطة</p><a class="btn" href="#/role/'+id+'/'+names.indexOf(me)+'">جرّب تاني</a></div>';
   if(!done){done=true;addXp(ok*5);save();stat()}
   return}
  var l=lines[idx];
  app.innerHTML='<div class="row"><a href="#/role" class="btn sec sm">→ رجوع</a><span class="chip">'+(idx+1)+' / '+lines.length+'</span></div><h2>'+esc(title(id))+'</h2>'+shown
   +(l[0]===me?'<div class="card"><p class="note">دورك إنت ('+esc(me)+'). اختار الرد الصح:</p><div id="ro"></div><div id="rf"></div></div>'
    :'<div class="card center"><p class="note">'+esc(l[0])+' بيتكلم</p><div class="en" style="direction:ltr;font-size:18px;font-weight:700">'+esc(l[1])+'</div><div class="a">'+esc(l[2])+'</div><div style="margin-top:10px">'+spk(l[1])+'</div><button class="btn" id="rn" style="margin-top:10px">التالي</button></div>');
  if(l[0]===me){
   var wrong=pick(others.filter(function(x){return x!==l[1]}),2),opts=shuffle([l[1]].concat(wrong)),box=$("#ro");
   opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.direction="ltr";b.style.textAlign="left";b.textContent=o;
    b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});asked++;var good=(o===l[1]);if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===l[1]){x.style.background="#059669";x.style.color="#fff"}})}
     $("#rf").innerHTML='<div class="card" style="background:'+(good?"#ecfdf5":"#fff1f2")+'"><p><b>'+(good?"✅ رد طبيعي":"❌ الرد الصح:")+'</b></p><div class="en" style="direction:ltr;text-align:left;font-weight:600">'+esc(l[1])+'</div><div class="a">'+esc(l[2])+'</div>'+spk(l[1])+'</div>';
     speak(l[1],{rate:1});setTimeout(function(){idx++;draw()},good?1400:2400)};
    box.appendChild(b)})}
  else{speak(l[1],{rate:1});$("#rn").onclick=function(){idx++;draw()}}
 }
 draw();
}
// ---------- word families ----------
function fam(h){nav("review");var L=window.FAMS||[];
 if(h[1]==="quiz"){
  var its=pick(L,Math.min(8,L.length)),i=0,ok=0;
  function q1(){
   if(i>=its.length){var sc=Math.round(ok/its.length*100);addXp(ok*4);save();app.innerHTML='<div class="card center"><h2>🌳 انتهت الجولة</h2><div class="big-score">'+sc+'%</div><p>'+ok+' من '+its.length+' • +'+ok*4+' نقطة</p><a class="btn" href="#/fam/quiz">جولة جديدة</a> <a class="btn sec" href="#/fam">القائمة</a></div>';stat();return}
   var it=its[i],opts=shuffle(it.f.map(function(x){return x[0]}));
   app.innerHTML='<div class="row"><a href="#/fam" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+its.length+'</span></div>'
    +'<div class="card"><p class="note">كمّل الجملة بالكلمة الصح من عيلة <b class="en">'+esc(it.r)+'</b>:</p><p class="en" style="direction:ltr;text-align:left;font-size:19px;font-weight:700;margin:8px 0 14px">'+esc(it.q)+'</p><div id="fo"></div><div id="ff"></div></div>';
   var box=$("#fo");
   opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.direction="ltr";b.style.fontSize="17px";b.textContent=o;
    b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});var good=(o===it.a);
     if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===it.a){x.style.background="#059669";x.style.color="#fff"}})}
     $("#ff").innerHTML='<div class="card" style="margin-top:12px;background:'+(good?"#ecfdf5":"#fff1f2")+'"><p><b>'+(good?"✅ صح":"❌ الصح:")+'</b> <span class="en" style="direction:ltr;font-weight:700">'+esc(it.a)+'</span></p><p class="note" style="direction:ltr;text-align:left">'+esc(it.q.replace("___",it.a))+'</p></div>'+it.f.map(function(x){return '<div class="vw" style="border-bottom:1px solid #e2e8f0;padding:6px 0"><div class="sp"><div class="w" style="direction:ltr;font-size:15px;font-weight:700">'+esc(x[0])+'</div><div class="a" style="font-size:13px">'+esc(x[1])+'</div></div>'+spk(x[0])+'</div>'}).join("");
     setTimeout(function(){i++;q1()},good?1400:2400)};
    box.appendChild(b)})}
  q1();return}
 app.innerHTML='<h2>🌳 عائلات الكلمات</h2><p class="note">'+L.length+' عيلة: الفعل والاسم والصفة والحال من نفس الجذر. لو عرفت العيلة، كلامك بيتحول من كلمة لكلام كامل.</p>'
  +'<a class="btn" href="#/fam/quiz" style="display:block;text-align:center;margin-bottom:10px">🎯 اختبر نفسك (٨ أسئلة)</a>'
  +L.map(function(x){return '<div class="card"><h3 style="margin:0 0 8px;direction:ltr">'+esc(x.r)+'</h3>'+x.f.map(function(y){return '<div class="vw" style="border-bottom:1px solid #e2e8f0;padding:6px 0"><div class="sp"><div class="w" style="direction:ltr;font-size:15px;font-weight:700">'+esc(y[0])+'</div><div class="a" style="font-size:13px">'+esc(y[1])+'</div></div>'+spk(y[0])+'</div>'}).join("")+'</div>'}).join("");
}
// ---------- bedtime review ----------
function bed(){nav("review");
 var pool=dueWords().filter(function(w){return WORDS[w]&&WORDS[w].ar});if(pool.length<5)pool=Object.keys(WORDS).filter(function(w){return WORDS[w]&&WORDS[w].ar});
 var list=pick(pool,Math.min(20,pool.length)),i=0,paused=false,timer=null;
 app.innerHTML='<div style="background:#0b1220;color:#e2e8f0;border-radius:18px;padding:26px 16px;min-height:430px;text-align:center">'
  +'<div style="font-size:13px;opacity:.7">مراجعة هادية قبل النوم</div>'
  +'<div id="bw" style="font-size:34px;font-weight:800;direction:ltr;margin:40px 0 10px"></div>'
  +'<div id="ba" style="font-size:19px;color:#93c5fd;min-height:26px"></div>'
  +'<div id="bc" style="font-size:12px;opacity:.6;margin-top:24px"></div>'
  +'<div style="margin-top:30px"><button class="btn sec" id="bpause">⏸ وقف</button> <button class="btn sec" id="bnext">التالي ⏭</button></div>'
  +'<div style="margin-top:16px"><a href="#/" style="color:#93c5fd;font-size:13px">خروج</a></div></div>';
 function show(){
  clearTimeout(timer);
  if(!$("#bw")){return}
  if(i>=list.length){$("#bw").textContent="خلّصنا";$("#ba").textContent="نوم هادي";$("#bc").textContent="راجعت "+list.length+" كلمة";return}
  var w=list[i];
  $("#bw").textContent=w;$("#ba").textContent=(WORDS[w]&&WORDS[w].ar)||"";$("#bc").textContent=(i+1)+" / "+list.length;
  speak(w,{rate:.85});
  if(!paused)timer=setTimeout(function(){i++;show()},2300+55*w.length);
 }
 $("#bpause").onclick=function(){paused=!paused;this.textContent=paused?"▶ كمل":"⏸ وقف";if(paused)clearTimeout(timer);else show()};
 $("#bnext").onclick=function(){i++;show()};
 show();
}
// ---------- weekly board ----------
function weekDays(){var out=[],d=new Date();for(var i=6;i>=0;i--){var x=new Date(d.getTime()-i*86400000);out.push(x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2))}return out}
function weekStats(){var days=weekDays(),xp=days.map(function(d){return S.daily[d]||0});
 var lessons=Object.keys(S.done).filter(function(k){var dt=S.done[k].date;return days.indexOf(dt)>=0}).length;
 var reads=Object.keys(S.rd||{}).length;
 return {days:days,xp:xp,total:xp.reduce(function(a,b){return a+b},0),lessons:lessons,words:Object.keys(S.srs||{}).length,reads:reads,best:Math.max.apply(null,xp),streak:S.streak||0}}
function weekCanvas(W){var c=document.createElement("canvas");c.width=1000;c.height=700;var x=c.getContext("2d");
 var g=x.createLinearGradient(0,0,1000,700);g.addColorStop(0,"#0f172a");g.addColorStop(1,"#1d4ed8");x.fillStyle=g;x.fillRect(0,0,1000,700);
 x.strokeStyle="#38bdf8";x.lineWidth=4;x.strokeRect(30,30,940,640);
 x.textAlign="center";x.fillStyle="#fff";x.font="800 44px sans-serif";x.fillText("أسبوعي مع خطوة",500,110);
 x.fillStyle="#bae6fd";x.font="500 22px sans-serif";x.fillText(W.total+" نقطة • "+W.lessons+" درس مكتمل • "+W.streak+" أيام متواصلة",500,160);
 var max=Math.max(10,W.best),bw=90,gap=30,x0=130,base=560;
 for(var i=0;i<7;i++){var h=Math.round((W.xp[i]/max)*300),bx=x0+i*(bw+gap);
  x.fillStyle="#1e293b";x.fillRect(bx,base-300,bw,300);
  x.fillStyle="#38bdf8";x.fillRect(bx,base-h,bw,h);
  x.fillStyle="#e2e8f0";x.font="600 18px sans-serif";x.fillText(String(W.xp[i]),bx+bw/2,base-h-12);
  var dt=W.days[i].split("-");x.fillStyle="#94a3b8";x.font="400 16px sans-serif";x.fillText(dt[2]+"/"+dt[1],bx+bw/2,base+26)}
 x.fillStyle="#93c5fd";x.font="400 18px sans-serif";x.fillText("خطوة • كل يوم خطوة",500,650);
 return c}
function week(){nav("progress");var W=weekStats();
 var max=Math.max(10,W.best);
 app.innerHTML='<h2>📊 لوحة الأسبوع</h2><p class="note">آخر 7 أيام: '+W.total+' نقطة • '+W.lessons+' درس مكتمل • '+W.words+' كلمة في المراجعة • '+W.streak+' يوم متواصل.</p>'
  +'<div class="card"><div style="display:flex;align-items:flex-end;gap:8px;height:150px;direction:ltr">'
  +W.xp.map(function(v,i){var h=Math.max(4,Math.round(v/max*140));return '<div style="flex:1;text-align:center"><div style="font-size:11px;color:#64748b">'+v+'</div><div style="height:'+h+'px;background:'+(v?"#1e40af":"#e2e8f0")+';border-radius:6px 6px 0 0"></div><div style="font-size:10px;color:#64748b">'+W.days[i].slice(8)+'/'+W.days[i].slice(5,7)+'</div></div>'}).join("")
  +'</div></div>'
  +'<div class="card"><div class="row"><span>الدروس المكتملة</span><span class="sp"></span><b>'+W.lessons+'</b></div><div class="row"><span>الكلمات في المراجعة</span><span class="sp"></span><b>'+W.words+'</b></div><div class="row"><span>نصوص قرأتها</span><span class="sp"></span><b>'+W.reads+'</b></div><div class="row"><span>أعلى يوم</span><span class="sp"></span><b>'+W.best+' نقطة</b></div></div>'
  +'<button class="btn" id="wdl" style="display:block;width:100%;margin-top:10px">⬇️ حمّل صورة الأسبوع</button>'
  +'<p class="note">الصورة بتتولد على جهازك وبتنفع تبعتها لأي حد أو تحطها في جروب المذاكرة.</p>';
 $("#wdl").onclick=function(){var c=weekCanvas(W);var a=document.createElement("a");a.href=c.toDataURL("image/png");a.download="Khatwa-week.png";document.body.appendChild(a);a.click();a.remove()};
}
// ---------- translation drills ----------
function tr(h){nav("review");var L=window.TRANS||[];
 var its=pick(L,Math.min(8,L.length)),i=0,ok=0;
 function q1(){
  if(i>=its.length){var sc=Math.round(ok/its.length*100);addXp(ok*4);save();app.innerHTML='<div class="card center"><h2>🔁 انتهت الجولة</h2><div class="big-score">'+sc+'%</div><p>'+ok+' من '+its.length+' • +'+ok*4+' نقطة</p><a class="btn" href="#/tr">جولة جديدة</a> <a class="btn sec" href="#/">الرئيسية</a></div>';stat();return}
  var it=its[i],opts=shuffle(it.o.slice());
  app.innerHTML='<div class="row"><a href="#/" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+its.length+'</span></div>'
   +'<div class="card"><p class="note">إزاي تقول الجملة دي بالإنجليزي بأسلوب طبيعي؟</p><p style="font-size:21px;font-weight:800;margin:6px 0 14px">'+esc(it.a)+'</p><div id="to"></div><div id="tf"></div></div>';
  var box=$("#to");
  opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.direction="ltr";b.style.textAlign="left";b.style.fontSize="16px";b.textContent=o;
   b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});var good=(o===it.o[0]);
    if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===it.o[0]){x.style.background="#059669";x.style.color="#fff"}})}
    $("#tf").innerHTML='<div class="card" style="margin-top:12px;background:'+(good?"#ecfdf5":"#fff1f2")+'"><p><b>'+(good?"✅ صح":"❌ الصح:")+'</b> <span class="en" style="direction:ltr;font-weight:700">'+esc(it.o[0])+'</span></p><p class="note">'+esc(it.e)+'</p></div>'+spk(it.o[0]);
    setTimeout(function(){i++;q1()},good?1200:2200)};
   box.appendChild(b)})}
 q1()}
// ---------- reading speed ----------
function speed(){nav("progress");
 var R=(window.READ||[]).slice();
 if(!R.length){app.innerHTML='<p class="note">مفيش نصوص.</p>';return}
 var S2=S.spd=S.spd||{best:0,n:0};
 var r=pick(R,1)[0];
 var words=r[4].trim().split(/\s+/).length;
 var t0=0,timer=null,finished=false;
 function done(){
  if(finished)return;finished=true;clearInterval(timer);
  var e=Math.max(1,Math.round((Date.now()-t0)/1000)),w=Math.round(words/(e/60));
  S2.n=(S2.n||0)+1;if(w>S2.best)S2.best=w;addXp(8);save();stat();
  app.innerHTML='<h2>⚡ سرعة القراءة</h2><div class="card center"><div class="big-score">'+w+'</div><p>كلمة في الدقيقة</p><p class="note">'+words+' كلمة في '+e+' ثانية • +8 نقاط</p>'
   +'<p class="note">'+(w<100?'تحت 100: لسه بطيء، غالباً بتترجم كل كلمة في دماغك. جرّب تقرأ العبارة كوحدة.':w<160?'100–160: متوسط، ده الطبيعي في أول الطريق.':w<220?'160–220: كويس، قريب من سرعة أهل اللغة في القراءة العادية.':'فوق 220: سريع جداً، ممتاز.')+'</p>'
   +'<p class="note">أفضل نتيجة: '+S2.best+' كلمة/دقيقة • المحاولات: '+S2.n+'</p>'
   +'<a class="btn" href="#/read/'+r[0]+'">جاوب أسئلة الفهم على النص ده</a> <a class="btn sec" href="#/speed">نص تاني</a></div>'}
 function tick(){var el=$("#sptime");if(el){var e=Math.floor((Date.now()-t0)/1000);el.textContent=Math.floor(e/60)+":"+("0"+(e%60)).slice(-2)}}
 app.innerHTML='<h2>⚡ سرعة القراءة</h2><p class="note">اقرأ النص في سرعتك الطبيعية، واضغط "خلصت" لما توصل لآخره. بنحسب كلمة في الدقيقة. النص من مستوى '+r[1]+'.</p>'
  +'<div class="card"><div class="row"><b class="en" style="font-size:17px">'+esc(r[2])+'</b><span class="sp"></span><span class="chip">'+words+' كلمة</span></div>'
  +'<p class="en" style="direction:ltr;text-align:left;line-height:1.9;font-size:17px">'+esc(r[4])+'</p></div>'
  +'<div class="card center" id="spb"><button class="btn" id="spstart" style="font-size:18px;padding:12px 26px">▶️ ابدأ القراءة</button></div>'
  +'<p class="note">أفضل نتيجة عندك: '+(S2.best?S2.best+' كلمة/دقيقة':'لسه مفيش')+' • عدد المحاولات: '+S2.n+'</p>'
  +'<a class="btn sec" href="#/speed" style="display:block;text-align:center;margin-top:8px">🔄 نص تاني</a>';
 $("#spstart").onclick=function(){
  t0=Date.now();timer=setInterval(tick,250);
  $("#spb").innerHTML='<div style="font-size:32px;font-weight:800" id="sptime">0:00</div><button class="btn" id="spdone" style="margin-top:10px">✅ خلصت القراءة</button>';
  $("#spdone").onclick=done};
}
// ---------- numbers and dates ----------
function num(h){nav("review");var L=window.NUMS||[];
 var TY={n:"أرقام",y:"سنوات",p:"فلوس",t:"الوقت",d:"تواريخ",f:"تليفونات"};
 if(h[1]==="quiz"){
  var its=pick(L,Math.min(10,L.length)),i=0,ok=0;
  function q1(){
   if(i>=its.length){var sc=Math.round(ok/its.length*100);addXp(ok*3);save();app.innerHTML='<div class="card center"><h2>🔢 انتهت الجولة</h2><div class="big-score">'+sc+'%</div><p>'+ok+' من '+its.length+' • +'+ok*3+' نقطة</p><a class="btn" href="#/num/quiz">جولة جديدة</a> <a class="btn sec" href="#/num">القائمة</a></div>';stat();return}
   var it=its[i],pool=L.filter(function(x){return x[0]===it[0]&&x[2]!==it[2]}).map(function(x){return x[2]});
   var wrong=pick(pool,Math.min(3,pool.length));
   while(wrong.length<3){var r=L[Math.floor(Math.random()*L.length)];if(r[2]!==it[2]&&wrong.indexOf(r[2])<0)wrong.push(r[2])}
   var opts=shuffle([it[2]].concat(wrong));
   app.innerHTML='<div class="row"><a href="#/num" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+its.length+'</span></div>'
    +'<div class="card center"><p class="note">اسمع واختار اللي سمعته ('+TY[it[0]]+')</p><button id="np" class="btn" style="font-size:22px;padding:14px 28px">🔊 اسمع</button><div id="no" style="margin-top:16px"></div><div id="nf"></div></div>';
   var box=$("#no");
   $("#np").onclick=function(){speak(it[1],{rate:1})};
   speak(it[1],{rate:1});
   opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.direction="ltr";b.style.fontSize="18px";b.textContent=o;
    b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});var good=(o===it[2]);
     if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===it[2]){x.style.background="#059669";x.style.color="#fff"}})}
     $("#nf").innerHTML='<div class="card" style="margin-top:12px;background:'+(good?"#ecfdf5":"#fff1f2")+'"><p><b>'+(good?"✅ صح":"❌ الصح:")+'</b> <span style="direction:ltr;font-weight:700">'+esc(it[2])+'</span></p><p class="note" style="direction:ltr;text-align:center">'+esc(it[1])+'</p></div>';
     setTimeout(function(){i++;q1()},good?1100:1900)};
    box.appendChild(b)})}
  q1();return}
 var g={};
 L.forEach(function(x){(g[x[0]]=g[x[0]]||[]).push(x)});
 app.innerHTML='<h2>🔢 الأرقام والتواريخ</h2><p class="note">'+L.length+' عنصر مسموع: أرقام، سنوات، فلوس، وقت، تواريخ، وأرقام تليفون. دي أكتر حاجة بتتلخبط في السماع.</p>'
  +'<a class="btn" href="#/num/quiz" style="display:block;text-align:center;margin-bottom:10px">🎧 اختبر نفسك (١٠ أسئلة)</a>'
  +Object.keys(g).map(function(k){return '<div class="card"><h3 style="margin:0 0 8px">'+TY[k]+'</h3>'+g[k].map(function(x){return '<div class="vw" style="border-bottom:1px solid #e2e8f0;padding:8px 0"><div class="sp"><div class="w" style="direction:ltr;font-size:18px;font-weight:700">'+esc(x[2])+'</div><div class="a" style="direction:ltr;font-size:14px">'+esc(x[1])+'</div></div>'+spk(x[1])+'</div>'}).join("")+'</div>'}).join("");
}
// ---------- certificates ----------
function certCode(lv){var s="khatwa|"+lv+"|"+today()+"|"+S.xp,h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0}return "KH-"+lv+"-"+h.toString(36).toUpperCase()}
function studentName(){return (S.name||"").trim()}
function certCanvas(L,code){
 var course=!L;
 var c=document.createElement("canvas");c.width=1000;c.height=700;var x=c.getContext("2d");
 var g=x.createLinearGradient(0,0,1000,700);g.addColorStop(0,"#0f172a");g.addColorStop(1,"#1e40af");x.fillStyle=g;x.fillRect(0,0,1000,700);
 x.strokeStyle="#fbbf24";x.lineWidth=6;x.strokeRect(28,28,944,644);
 x.textAlign="center";x.direction="rtl";
 x.fillStyle="#fff";x.font="600 26px sans-serif";x.fillText("خطوة • كل يوم خطوة",500,105);
 x.font="800 52px sans-serif";x.fillText("شهادة إتمام",500,180);
 x.fillStyle="#c7d2fe";x.font="500 23px sans-serif";x.fillText("تشهد أن",500,240);
 x.fillStyle="#fff";x.font="800 46px sans-serif";x.fillText(studentName()||"طالب خطوة",500,300);
 x.fillStyle="#c7d2fe";x.font="500 23px sans-serif";x.fillText(course?"أتمّ كورس خطوة كامل — من A1 إلى C2":"أتمّ مستوى "+L.id,500,355);
 if(!course){x.fillStyle="#fbbf24";x.font="800 34px sans-serif";x.fillText(L.name,500,405)}
 var tot=course?LESSONS.length:L.lessons.length;
 var p=course?totalPct():pct(L);
 x.fillStyle="#e0e7ff";x.font="500 21px sans-serif";
 x.fillText(tot+" درساً • نسبة الإنجاز "+p+"% • تاريخ الإتمام "+arDate(today()),500,course?465:465);
 // owner block
 x.beginPath();x.arc(215,585,30,0,Math.PI*2);var g2=x.createLinearGradient(185,555,245,615);g2.addColorStop(0,"#1e40af");g2.addColorStop(1,"#0ea5e9");x.fillStyle=g2;x.fill();
 x.strokeStyle="#fbbf24";x.lineWidth=2;x.stroke();
 x.fillStyle="#fff";x.font="800 20px system-ui,sans-serif";x.direction="ltr";x.fillText("MM",215,593);
 x.direction="rtl";x.textAlign="right";
 x.fillStyle="#fff";x.font="600 20px sans-serif";x.fillText("محمد ماجد، مالك ومطوّر",960,578);
 x.direction="ltr";x.fillStyle="#93c5fd";x.font="500 14px system-ui,sans-serif";x.fillText("ENG/ MOHAMED MAGED · OWNER & DEVELOPER",960,606);
 x.direction="rtl";x.textAlign="center";x.fillStyle="#93c5fd";x.font="400 15px sans-serif";x.fillText(code,500,650);
 return c}
function certPDF(c,file){
 var jpg=c.toDataURL("image/jpeg",0.92).split(",")[1],bin=atob(jpg),w=c.width,h=c.height;
 var pw=595.28,ph=Math.round(595.28*h/w*100)/100;
 var img="<< /Type /XObject /Subtype /Image /Width "+w+" /Height "+h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+bin.length+" >>\nstream\n"+bin+"\nendstream";
 var cs="q "+pw+" 0 0 "+ph+" 0 0 cm /Im0 Do Q";
 var objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pw+" "+ph+"] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",img,"<< /Length "+cs.length+" >>\nstream\n"+cs+"\nendstream"];
 var out="%PDF-1.4\n",off=[];
 for(var i=0;i<objs.length;i++){off.push(out.length);out+=(i+1)+" 0 obj\n"+objs[i]+"\nendobj\n"}
 var xr=out.length;
 out+="xref\n0 "+(objs.length+1)+"\n0000000000 65535 f \n";
 for(var j=0;j<off.length;j++)out+=("0000000000"+off[j]).slice(-10)+" 00000 n \n";
 out+="trailer\n<< /Size "+(objs.length+1)+" /Root 1 0 R >>\nstartxref\n"+xr+"\n%%EOF";
 var u=new Uint8Array(out.length);for(var k=0;k<out.length;k++)u[k]=out.charCodeAt(k)&255;
 var blob=new Blob([u],{type:"application/pdf"});
 saveBlob(blob,file)}
function flash(msg,file){var d=document.getElementById("khflash");if(!d){d=document.createElement("div");d.id="khflash";d.style.cssText="position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#0f172a;color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;line-height:1.5;z-index:9999;max-width:94%;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.28)";document.body.appendChild(d)}d.textContent="";var sp=document.createElement("span");sp.textContent=msg;d.appendChild(sp);if(file){var bd=document.createElement("div");bd.setAttribute("dir","ltr");bd.style.cssText="direction:ltr;unicode-bidi:isolate;margin-top:3px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";bd.textContent=file;d.appendChild(bd)}clearTimeout(flash._t);flash._t=setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},3500)}
function saveBlob(blob,file){
 if(window.AndroidSave){
  try{
   var rd=new FileReader();
   rd.onload=function(){var s=String(rd.result||""),i=s.indexOf(",");try{window.AndroidSave.save(file,s.slice(i+1),blob.type||"application/octet-stream")}catch(e){flash("مش قادر أحفظ الملف على الجهاز")}};
   rd.onerror=function(){flash("مش قادر أقرأ الملف عشان أحفظه")};
   rd.readAsDataURL(blob);return
  }catch(e){}
 }
 var u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);flash("اتحفظ الملف:",file)}
function cert(h){nav("progress");
 var doneAll=LESSONS.filter(function(x){return S.done[x.id]}).length===LESSONS.length;
 if(!h[1]){
  app.innerHTML='<h2>🎓 شهادات الإتمام</h2><p class="note">الشهادة بتفتح لما تخلّص المستوى كله أو الكورس كله. بتتولد على جهازك وتنفع تحفظها صورة أو PDF.</p>'
   +'<a class="card lvl" href="#/cert/all"><div class="badge" style="background:'+(doneAll?"#0f766e":"#94a3b8")+'">🎓</div><div class="sp"><h3>شهادة الكورس كامل</h3><small>'+(doneAll?"✅ جاهزة — خلصت كل الدروس":"مقفولة — بتفتح لما تخلّص كل الدروس ("+totalPct()+"%)")+'</small><div class="bar" style="margin-top:6px"><i style="width:'+totalPct()+'%"></i></div></div></a>'
   +LV.map(function(l){var done=l.lessons.filter(function(x){return S.done[x.id]}).length,tot=l.lessons.length,pc=Math.round(100*done/tot),ok=(done===tot);
    return '<a class="card lvl" href="#/cert/'+l.id+'"><div class="badge" style="background:'+(ok?l.color:"#94a3b8")+'">'+l.id+'</div><div class="sp"><h3>'+esc(l.name)+'</h3><small>'+(ok?"✅ الشهادة جاهزة":"فاضل "+(tot-done)+" درس من "+tot)+'</small><div class="bar" style="margin-top:6px"><i style="width:'+pc+'%;background:'+l.color+'"></i></div></div></a>'}).join("");
  return}
 var course=(h[1]==="all");
 var L=course?null:LV.filter(function(x){return x.id===h[1]})[0];
 if(!course&&!L){location.hash="#/cert";return}
 if(course&&!doneAll){app.innerHTML='<div class="row"><a href="#/cert" class="btn sec sm">→ كل الشهادات</a></div><div class="card center"><h2>شهادة الكورس</h2><p class="note">الشهادة دي بتفتح لما تخلّص كل دروس الكورس. إنجازك الحالي '+totalPct()+'%.</p><div class="bar"><i style="width:'+totalPct()+'%"></i></div><a class="btn" href="#/" style="margin-top:12px">كمّل من حيث وقفت</a></div>';return}
 if(!course){var done=L.lessons.filter(function(x){return S.done[x.id]}).length,tot=L.lessons.length;
  if(done<tot){app.innerHTML='<div class="row"><a href="#/cert" class="btn sec sm">→ كل الشهادات</a></div><div class="card center"><h2>'+L.id+' — '+esc(L.name)+'</h2><p class="note">خلصت '+done+' من '+tot+' درس. الشهادة بتفتح لما تخلص المستوى كله.</p><div class="bar"><i style="width:'+Math.round(100*done/tot)+'%;background:'+L.color+'"></i></div><a class="btn" href="#/level/'+L.id+'" style="margin-top:12px">كمّل المستوى</a></div>';return}}
 var code=certCode(course?"ALL":L.id);
 var p=course?totalPct():pct(L),tot2=course?LESSONS.length:L.lessons.length;
 app.innerHTML='<div class="row"><a href="#/cert" class="btn sec sm">→ كل الشهادات</a><span class="chip">'+(course?"الكورس كامل":L.id)+'</span></div>'
  +'<div class="card"><h3>اسمك على الشهادة</h3><input id="cn" value="'+esc(studentName())+'" placeholder="اكتب اسمك" style="width:100%"><p class="note" id="cnm" style="margin:6px 0 0">الاسم ده هو اللي هيظهر على الشهادة.</p></div>'
  +'<div class="card center" style="background:linear-gradient(160deg,#0f172a,#1e40af);color:#fff;border-radius:18px;padding:22px 16px">'
  +'<div style="font-size:14px;opacity:.85">خطوة • كل يوم خطوة</div>'
  +'<div style="font-size:26px;font-weight:800;margin:8px 0">شهادة إتمام</div>'
  +'<div style="font-size:14px;opacity:.85">تشهد أن</div>'
  +'<div style="font-size:24px;font-weight:800;margin:6px 0" id="cnv">'+(esc(studentName())||"طالب خطوة")+'</div>'
  +'<div style="font-size:14px;opacity:.85">'+(course?"أتمّ كورس خطوة كامل — من A1 إلى C2":"أتمّ مستوى "+L.id+" — "+esc(L.name))+'</div>'
  +'<div style="font-size:12px;opacity:.8;margin-top:10px">'+tot2+' درساً • نسبة الإنجاز '+p+'% • '+arDate(today())+'</div>'
  +'<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #ffffff33"><span class="mm">MM</span><span style="font-size:13px">محمد ماجد، مالك ومطوّر</span></div>'
  +'<div style="font-size:11px;opacity:.7;margin-top:6px;direction:ltr">'+code+'</div></div>'
  +'<button class="btn" id="cpng" style="display:block;width:100%;margin-top:10px">⬇️ حفظ الشهادة صورة (PNG)</button>'
  +'<button class="btn sec" id="cpdf" style="display:block;width:100%;margin-top:8px">📄 حفظ الشهادة PDF</button>'
  +'<button class="btn sec" id="cshr" style="display:block;width:100%;margin-top:8px">📤 مشاركة الشهادة</button>'
  +'<p class="note" id="cmsg">الشهادة بتتولد على جهازك، مفيش أي بيانات بتطلع برة.</p>';
 var inp=$("#cn");
 inp.oninput=function(){S.name=this.value;save();$("#cnv").textContent=this.value.trim()||"طالب خطوة"};
 function mk(){if(!studentName()){$("#cmsg").textContent="اكتب اسمك الأول عشان يظهر على الشهادة.";$("#cn").focus();return null}return certCanvas(L,code)}
 var base="Khatwa-Certificate-"+(course?"All":L.id);
 $("#cpng").onclick=function(){var c=mk();if(c)c.toBlob(function(b){saveBlob(b,base+".png")},"image/png")};
 $("#cpdf").onclick=function(){var c=mk();if(c)certPDF(c,base+".pdf")};
 $("#cshr").onclick=function(){var c=mk();if(!c)return;c.toBlob(function(b){var f=new File([b],base+".png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"شهادة خطوة"}).catch(function(){saveBlob(b,base+".png")})}else saveBlob(b,base+".png")},"image/png")};
}
// ---------- daily plan ----------
function plan(){nav("home");
 var d=today(),P=S.plan=S.plan||{},done=(P[d]||[]).slice();
 var due=dueWords().length,nl=nextLesson();
 var lvl=nl?nl.lv:(LV[LV.length-1].id);
 var rd=(window.READ||[]).filter(function(r){return r[1]===lvl&&S.rd[r[0]]==null})[0]||(window.READ||[]).filter(function(r){return S.rd[r[0]]==null})[0];
 var miss=Object.keys(S.miss||{}).length;
 var T=[
  {k:"rev",ic:"🔁",t:"راجع الكلمات المستحقة",s:due?due+" كلمة مستحقة النهاردة":"مفيش كلمات مستحقة، كرر 10 كلمات عشوائية",h:"#/review",min:8},
  {k:"les",ic:"📘",t:"درس جديد: "+(nl?esc(nl.t):"راجع درس قديم"),s:nl?("مستوى "+nl.lv+" • "+esc(nl.en)):"خلصت كل الدروس، راجع اللي فات",h:nl?"#/lesson/"+nl.id:"#/levels",min:10},
  {k:"rd",ic:"📖",t:"نص قراءة"+(rd?" في مستوى "+rd[1]:""),s:rd?esc(rd[2]):"راجع نص قديم",h:rd?"#/read/"+rd[0]:"#/read",min:6},
  {k:"lis",ic:"🎧",t:"تمارين سماع",s:"اسمع وافهم من غير ترجمة",h:"#/listen",min:5},
  {k:"spr",ic:"🗣️",t:"نطق وظلّ (shadowing)",s:"كرر ورا الصوت بصوت عالي",h:"#/shadow",min:5}
 ];
 if(miss)T.push({k:"err",ic:"📝",t:"دفتر أخطائي",s:miss+" خطأ مسجل عندك",h:"#/mistakes",min:4});
 var tot=T.reduce(function(a,x){return a+x.min},0);
 var got=T.filter(function(x){return done.indexOf(x.k)>=0}).length;
 var pc=Math.round(100*got/T.length),all=(got===T.length);
 app.innerHTML='<h2>📅 خطة النهاردة</h2><p class="note">'+T.length+' مهام • حوالي '+tot+' دقيقة • '+got+' من '+T.length+' خلصت. علّم على المهمة لما تخلصها.</p>'
  +'<div class="card"><div class="row"><b>'+pc+'%</b><span class="sp"></span><small class="note">'+got+'/'+T.length+'</small></div><div class="bar"><i style="width:'+pc+'%;background:'+(all?"#059669":"#1e40af")+'"></i></div>'
  +(all?'<p class="note" style="color:#059669;margin:.6em 0 0">🎉 خلصت خطة النهاردة. شوفك بكرة.</p>':'')+'</div>'
  +T.map(function(x){var on=done.indexOf(x.k)>=0;
    return '<div class="card" style="display:flex;gap:10px;align-items:flex-start"><button class="ib pchk" data-k="'+x.k+'" style="font-size:22px;background:'+(on?"#059669":"#e2e8f0")+';color:'+(on?"#fff":"#64748b")+';border-radius:10px;min-width:38px">'+(on?"✓":"○")+'</button>'
    +'<div class="sp"><b'+(on?' style="text-decoration:line-through;color:#64748b"':'')+'>'+x.ic+' '+x.t+'</b><small class="note" style="display:block">'+x.s+' • ~'+x.min+' د</small>'
    +'<a class="btn sec sm" href="'+x.h+'" style="margin-top:6px">افتح</a></div></div>'}).join("");
 [].forEach.call(app.querySelectorAll(".pchk"),function(b){b.onclick=function(){
  var k=b.getAttribute("data-k"),arr=(P[d]||[]).slice(),was=arr.length;
  if(arr.indexOf(k)>=0)arr.splice(arr.indexOf(k),1);else arr.push(k);
  P[d]=arr;
  if(arr.length>was&&arr.length<T.length)addXp(5);
  if(arr.length===T.length&&was<T.length){addXp(15);P[d+"_b"]=1}
  if(Object.keys(P).length>60){var ks=Object.keys(P).sort().slice(-20);var Q={};ks.forEach(function(x){Q[x]=P[x]});S.plan=Q}
  save();plan()}})
}
// ---------- collocations ----------
function colloc(h){nav("review");var G=window.COLLOC||[];
 if(h[1]!==undefined&&G[+h[1]]){var g=G[+h[1]];
  app.innerHTML='<div class="row"><a href="#/colloc" class="btn sec sm">→ كل الأفعال</a><span class="chip">'+g.items.length+' تركيبة</span></div>'
  +'<h2>'+g.ic+' '+esc(g.v)+' <small class="note">'+esc(g.ar)+'</small></h2><p class="note">التركيبات الثابتة مع '+esc(g.v)+'، كل واحدة بجملة مسموعة.</p><div class="card">'
  +g.items.map(function(x){return '<div class="vw" style="border-bottom:1px solid #e2e8f0;padding:10px 0"><div class="sp"><div class="w" style="direction:ltr;font-size:17px;font-weight:700">'+esc(x[0])+'</div><div class="a" style="font-weight:600;color:#1e40af">'+esc(x[1])+'</div><div class="note" style="direction:ltr;text-align:left;font-size:13px;margin-top:4px">'+esc(x[2])+'</div></div>'+spk(x[2])+'</div>'}).join("")+'</div>';
  return}
 app.innerHTML='<h2>🧩 التركيبات الثابتة</h2><p class="note">'+G.length+' أفعال و'+G.reduce(function(a,g){return a+g.items.length},0)+' تركيبة شائعة. الإنجليزي مش كلمات منفصلة: make a decision مش take a decision.</p>'
  +'<input id="cq" class="en" style="width:100%;padding:12px;font-size:16px;border-radius:12px;border:1px solid #cbd5e1;direction:ltr" placeholder="Search collocations... / ابحث" autocomplete="off"><div id="cl" style="margin-top:10px"></div>';
 function norm(t){return String(t||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}
 function run(){var q=norm($("#cq").value.trim());
  if(!q){$("#cl").innerHTML=G.map(function(g,i){return '<a class="card lvl" href="#/colloc/'+i+'"><div class="badge" style="background:#7c3aed">'+g.ic+'</div><div class="sp"><h3>'+esc(g.v)+'</h3><small>'+g.items.length+' تركيبة • '+esc(g.ar)+'</small></div></a>'}).join("");return}
  var hits=[];G.forEach(function(g){g.items.forEach(function(x){if(norm(x[0]).indexOf(q)>=0||norm(x[1]).indexOf(q)>=0||norm(x[2]).indexOf(q)>=0)hits.push([g,x])})});
  $("#cl").innerHTML=hits.length?'<div class="card"><p class="note">'+hits.length+' نتيجة</p>'+hits.map(function(p){return '<div class="vw" style="border-bottom:1px solid #e2e8f0;padding:8px 0"><div class="sp"><div class="w" style="direction:ltr;font-size:16px;font-weight:700">'+esc(p[1][0])+'</div><div class="a">'+esc(p[1][1])+'</div><div class="note" style="direction:ltr;text-align:left;font-size:13px">'+esc(p[1][2])+'</div><small class="note">'+p[0].ic+' '+esc(p[0].v)+'</small></div>'+spk(p[1][2])+'</div>'}).join("")+'</div>':'<p class="note">لا توجد نتائج.</p>'}
 $("#cq").oninput=run;run()}
// ---------- error correction ----------
function fix(h){nav("review");var L=window.FIXES||[];
 var its=pick(L,Math.min(10,L.length)),i=0,ok=0;
 function q1(){
  if(i>=its.length){var sc=Math.round(ok/its.length*100);addXp(ok*3);save();
   app.innerHTML='<div class="card center"><h2>🔧 انتهت الجولة</h2><div class="big-score">'+sc+'%</div><p>'+ok+' من '+its.length+' • +'+ok*3+' نقطة</p><a class="btn" href="#/fix">جولة جديدة</a> <a class="btn sec" href="#/">الرئيسية</a></div>';stat();return}
  var it=its[i],correct=it.o[0],opts=shuffle(it.o.slice());
  app.innerHTML='<div class="row"><a href="#/" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+its.length+'</span></div>'
   +'<div class="card"><p class="note">فيه خطأ في الجملة دي. اختر التصحيح:</p><p class="en" id="fw" style="font-size:20px;font-weight:700;direction:ltr">'+esc(it.w)+'</p><div id="fo" style="margin-top:12px"></div><div id="fe"></div></div>';
  var box=$("#fo");
  opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.style.direction="ltr";b.textContent=o;
   b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});
    var good=(o===correct);
    if(good){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===correct){x.style.background="#059669";x.style.color="#fff"}})}
    $("#fe").innerHTML='<div class="card" style="margin-top:10px;background:'+(good?"#ecfdf5":"#fff1f2")+'"><p><b>'+(good?"✅ صح":"❌ الصح:")+'</b> <span class="en" style="direction:ltr">'+esc(correct)+'</span></p><p class="note">'+esc(it.e)+'</p></div>'+spk(correct);
    setTimeout(function(){i++;q1()},good?1000:1800)};
   box.appendChild(b)})}
 q1()}
// ---------- phrasebook ----------
function phrase(h){nav("review");var G=window.PHRASES||[];
 if(h[1]!==undefined&&G[+h[1]]){
  var g=G[+h[1]];
  app.innerHTML='<div class="row"><a href="#/phrase" class="btn sec sm">→ كل المواقف</a><span class="chip">'+esc(g.ge)+'</span></div>'
   +'<h2>'+g.ic+' '+esc(g.g)+'</h2><p class="note">'+g.items.length+' عبارات جاهزة للموقف. اسمعها بصوت واضح وكررها.</p><div class="card">'
   +g.items.map(function(x){return '<div class="vw"><div class="sp"><div class="w" style="direction:ltr;font-size:16px">'+esc(x[0])+'</div><div class="a">'+esc(x[1])+'</div></div>'+spk(x[0])+'</div>'}).join("")+'</div>';
  return}
 app.innerHTML='<h2>🧭 كتاب العبارات</h2><p class="note">'+G.length+' موقفاً و'+G.reduce(function(a,g){return a+g.items.length},0)+' عبارة جاهزة بالصوت، مرتبة بالمواقف اليومية.</p>'
  +'<input id="pq" class="en" style="width:100%;padding:12px;font-size:16px;border-radius:12px;border:1px solid #cbd5e1;direction:ltr" placeholder="Search phrases... / ابحث" autocomplete="off"><div id="pl"></div>';
 function norm(t){return String(t||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}
 function run(){var q=norm($("#pq").value.trim());
  if(!q){$("#pl").innerHTML=G.map(function(g,i){return '<a class="card lvl" href="#/phrase/'+i+'"><div class="badge" style="background:#0d9488">'+g.ic+'</div><div class="sp"><h3>'+esc(g.g)+'</h3><small>'+g.items.length+' عبارات • '+esc(g.ge)+'</small></div></a>'}).join("");return}
  var hits=[];G.forEach(function(g){g.items.forEach(function(x){if(norm(x[0]).indexOf(q)>=0||norm(x[1]).indexOf(q)>=0)hits.push([g,x])})});
  $("#pl").innerHTML=hits.length?'<div class="card"><p class="note">'+hits.length+' نتيجة</p>'+hits.map(function(p){return '<div class="vw"><div class="sp"><div class="w" style="direction:ltr;font-size:16px">'+esc(p[1][0])+'</div><div class="a">'+esc(p[1][1])+'</div><small class="note">'+p[0].ic+' '+esc(p[0].g)+'</small></div>'+spk(p[1][0])+'</div>'}).join("")+'</div>':'<p class="note">لا توجد نتائج.</p>'}
 $("#pq").oninput=run;run()}
// ---------- idioms ----------
function idioms(h){nav("review");var list=window.IDIOMS||[];
 if(h[1]==="quiz"){
  var its=pick(list,Math.min(10,list.length)),i=0,ok=0;
  function q1(){if(i>=its.length){var sc=Math.round(ok/its.length*100);addXp(ok*3);save();app.innerHTML='<div class="card center"><h2>💬 انتهت الجولة</h2><div class="big-score">'+sc+'%</div><p>'+ok+' من '+its.length+' • +'+ok*3+' نقطة</p><a class="btn" href="#/idioms/quiz">جولة جديدة</a> <a class="btn sec" href="#/idioms">القائمة</a></div>';stat();return}
   var it=its[i],wrong=pick(list.filter(function(x){return x[1]!==it[1]}),2).map(function(x){return x[1]}),opts=shuffle([it[1]].concat(wrong));
   app.innerHTML='<div class="row"><a href="#/idioms" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+its.length+'</span></div><div class="card center"><p class="note">ما معنى هذه العبارة؟</p><p class="en" style="font-size:22px;font-weight:700;direction:ltr">'+esc(it[0])+'</p><div id="io" style="margin-top:12px"></div></div>';
   var box=$("#io");opts.forEach(function(o){var b=document.createElement("button");b.className="btn sec";b.style.display="block";b.style.width="100%";b.style.margin="6px 0";b.textContent=o;b.onclick=function(){[].forEach.call(box.children,function(x){x.disabled=true});if(o===it[1]){ok++;b.style.background="#059669";b.style.color="#fff"}else{b.style.background="#e11d48";b.style.color="#fff";[].forEach.call(box.children,function(x){if(x.textContent===it[1]){x.style.background="#059669";x.style.color="#fff"}})}setTimeout(function(){i++;q1()},800)};box.appendChild(b)})}
  q1();return}
 app.innerHTML='<h2>💬 التعبيرات الاصطلاحية</h2><p class="note">'+list.length+' تعبيراً شائعاً بمعناها العربي ومثال مسموع. استخدمها في كلامك بدل الترجمة الحرفية.</p>'
  +'<a class="btn" href="#/idioms/quiz" style="display:block;text-align:center;margin-bottom:10px">🎯 اختبر نفسك (١٠ أسئلة)</a>'
  +'<input id="iq" class="en" style="width:100%;padding:12px;font-size:16px;border-radius:12px;border:1px solid #cbd5e1;direction:ltr" placeholder="Search idioms... / ابحث" autocomplete="off"><div id="il" class="card" style="margin-top:10px"></div>';
 function norm(t){return String(t||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}
 function run(){var q=norm($("#iq").value.trim());
  var r=list.filter(function(x){return !q||norm(x[0]).indexOf(q)>=0||norm(x[1]).indexOf(q)>=0||norm(x[3]).indexOf(q)>=0});
  $("#il").innerHTML=r.length?r.map(function(x){return '<div style="border-bottom:1px solid #e2e8f0;padding:10px 0"><div style="font-size:17px;font-weight:700;direction:ltr">'+esc(x[0])+'</div><div style="color:#1e40af;font-weight:600">'+esc(x[1])+'</div><div class="vw"><div class="sp"><div class="w" style="direction:ltr;font-size:15px">'+esc(x[2])+'</div><div class="a">'+esc(x[3])+'</div></div>'+spk(x[2])+'</div></div>'}).join(""):'<p class="note">لا توجد نتائج.</p>'}
 $("#iq").oninput=run;run()}
// ---------- grammar library ----------
function grammar(h){nav("review");
 var all=[];LV.forEach(function(l){l.lessons.forEach(function(x){if(x.g&&x.g.t)all.push({lv:l.id,name:l.name,color:l.color,lid:x.id,lt:x.t,en:x.en,g:x.g})})});
 var cur="";
 function norm(t){return String(t||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}
 app.innerHTML='<h2>📚 مكتبة القواعد</h2><p class="note">كل نقاط القواعد في التطبيق ('+all.length+' نقطة) مع الأمثلة والصوت، وكل نقطة مفتوحة من درسها.</p>'
  +'<input id="gq" class="en" style="width:100%;padding:12px;font-size:16px;border-radius:12px;border:1px solid #cbd5e1;direction:ltr" placeholder="Search grammar... / ابحث في القواعد" autocomplete="off">'
  +'<div id="gchips" class="row" style="margin:10px 0;flex-wrap:wrap"></div><div id="gl" class="card"></div>';
 var lvs=[""].concat(LV.map(function(l){return l.id}));
 function chips(){var c=$("#gchips");c.innerHTML=lvs.map(function(v){return '<button data-v="'+v+'" style="font-family:inherit;padding:6px 12px;border-radius:999px;border:1px solid #cbd5e1;background:'+(cur===v?"#1e40af":"#f1f5f9")+';color:'+(cur===v?"#fff":"#0f172a")+'">'+(v||"الكل")+'</button>'}).join("");
  [].forEach.call(c.querySelectorAll("button"),function(b){b.onclick=function(){cur=b.getAttribute("data-v");chips();run()}})}
 function run(){var q=norm($("#gq").value.trim());
  var r=all.filter(function(x){if(cur&&x.lv!==cur)return false;if(!q)return true;return norm(x.g.t).indexOf(q)>=0||norm(x.g.b.replace(/<[^>]+>/g," ")).indexOf(q)>=0||norm(x.lt).indexOf(q)>=0||norm(x.en).indexOf(q)>=0});
  $("#gl").innerHTML=r.length?('<p class="note">'+r.length+' نتيجة</p>'+r.slice(0,40).map(function(x){
   return '<div style="border-bottom:1px solid #e2e8f0;padding:10px 0"><div class="row" style="justify-content:space-between;align-items:center"><b style="font-size:17px">'+esc(x.g.t)+'</b><span class="chip" style="background:'+x.color+';color:#fff">'+x.lv+'</span></div>'
    +'<div style="margin:6px 0;line-height:1.8">'+x.g.b+'</div>'
    +(x.g.ex||[]).map(function(e){return '<div class="vw"><div class="sp"><div class="w" style="direction:ltr">'+esc(e[0])+'</div><div class="a">'+esc(e[1])+'</div></div>'+spk(e[0])+'</div>'}).join("")
    +'<a class="note" href="#/lesson/'+x.lid+'/grammar">الدرس: '+esc(x.lt)+' →</a></div>'}).join("")):'<p class="note">لا توجد نتائج.</p>'}
 $("#gq").oninput=run;chips();run()}
// ---------- sentence builder ----------
function build(h){nav("review");var lv=h[1];
 if(!lv){var o='<h2>🧩 بناء الجملة</h2><p class="note">رتّب الكلمات الإنجليزية لتكوين الجملة الصحيحة. بنيت حتى الآن '+S.bld+' جملة.</p>';
  LV.forEach(function(l){o+='<a class="card lvl" href="#/build/'+l.id+'"><div class="badge" style="background:'+l.color+'">'+l.id+'</div><div class="sp"><h3>'+l.name+'</h3><small>'+l.lessons.length+' درس</small></div></a>'});
  app.innerHTML=o;return}
 var L=LV.filter(function(l){return l.id===lv})[0];if(!L){go();return}
 var pool=[];L.lessons.forEach(function(x){(x.g&&x.g.ex||[]).forEach(function(e){if(e[0].split(" ").length>2)pool.push(e)})});
 if(pool.length<4){app.innerHTML='<div class="card center"><p>لا توجد جمل كافية في هذا المستوى.</p><a class="btn" href="#/build">رجوع</a></div>';return}
 var items=pick(pool,Math.min(10,pool.length)),i=0,ok=0;
 function chip(w,k){return '<button data-k="'+k+'" style="font-family:inherit;font-size:16px;padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;margin:4px;direction:ltr">'+esc(w)+'</button>'}
 function show(){
  if(i>=items.length){S.bld+=items.length;addXp(ok*3);save();app.innerHTML='<div class="card center"><h2>🧩 انتهت الجولة</h2><div class="big-score">'+ok+' / '+items.length+'</div><p>+'+ok*3+' نقطة • إجمالي الجمل المبنية: '+S.bld+'</p><a class="btn" href="#/build/'+L.id+'">جولة جديدة</a> <a class="btn sec" href="#/build">المستويات</a></div>';stat();return}
  var e=items[i],words=e[0].split(" "),chips=shuffle(words.map(function(w,k){return{w:w,k:k}})),ord=[];
  app.innerHTML='<div class="row"><a href="#/build" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+items.length+'</span></div>'
   +'<div class="card"><p class="note">رتّب الكلمات لتكوين هذه الجملة:</p><p style="font-size:18px;font-weight:600">'+esc(e[1])+'</p>'
   +'<div id="bslot" style="min-height:52px;border:1px dashed #94a3b8;border-radius:12px;padding:8px;margin:10px 0;display:flex;flex-wrap:wrap;direction:ltr;align-items:center"></div>'
   +'<div id="bchips">'+chips.map(function(c){return chip(c.w,c.k)}).join("")+'</div>'
   +'<div class="row" style="margin-top:12px"><button class="btn sec" id="bundo">↩︎ حذف</button><button class="btn" id="bcheck">تحقق</button></div><div id="bfb"></div></div>';
  var slot=$("#bslot");
  function paint(){slot.innerHTML=ord.map(function(x){return '<span style="padding:6px 10px;margin:3px;border-radius:8px;background:#dbeafe;direction:ltr">'+esc(words[x])+'</span>'}).join("")}
  [].forEach.call($("#bchips").querySelectorAll("button"),function(b){b.onclick=function(){b.disabled=true;b.style.opacity=".35";ord.push(+b.getAttribute("data-k"));paint()}});
  $("#bundo").onclick=function(){var k=ord.pop();if(k!==undefined){var b=$("#bchips").querySelector('button[data-k="'+k+'"]');if(b){b.disabled=false;b.style.opacity="1"}}paint()};
  $("#bcheck").onclick=function(){
   if(ord.length<words.length){$("#bfb").innerHTML='<p class="note">لسه فيه كلمات ما استخدمتهاش.</p>';return}
   var got=ord.map(function(k){return words[k]}).join(" "),right=got===e[0];
   if(right){ok++;$("#bfb").innerHTML='<p style="color:#059669;font-weight:600">✅ صح! +3 نقاط</p>';addXp(3);stat();setTimeout(function(){i++;show()},700)}
   else{$("#bfb").innerHTML='<p style="color:#e11d48;font-weight:600">الجملة الصحيحة:</p><p class="en">'+esc(e[0])+'</p><button class="btn" id="bnext">التالي</button>';$("#bnext").onclick=function(){i++;show()}}
  };
 }
 show()}
// ---------- word search ----------
function search(){nav("review");app.innerHTML='<h2>🔎 قاموس خطوة</h2><p class="note">ابحث بالإنجليزية أو بالعربية في كل كلمات الدروس ('+Object.keys(WORDS).length+' كلمة وعبارة).</p><input id="qs" class="en" style="width:100%;padding:12px;font-size:18px;border-radius:12px;border:1px solid #cbd5e1;direction:ltr" placeholder="Search... / ابحث" autocomplete="off"><div id="qr" class="card" style="margin-top:10px"></div>';
 var inp=$("#qs"),box=$("#qr");function norm(t){return String(t).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}
 var all=Object.keys(WORDS).map(function(k){return{k:k,w:WORDS[k],n:norm(k),a:norm(WORDS[k].ar)}});
 function run(){var q=norm(inp.value.trim());if(!q){box.innerHTML='<p class="note">اكتب كلمة لتظهر النتائج.</p>';return}
  var r=all.filter(function(x){return x.n.indexOf(q)>=0||x.a.indexOf(q)>=0});r.sort(function(x,y){return (x.n.indexOf(q)===0?0:1)-(y.n.indexOf(q)===0?0:1)||x.k.length-y.k.length});
  var tot=r.length;r=r.slice(0,40);
  box.innerHTML=tot?'<p class="note">'+tot+' نتيجة'+(tot>40?" (أول ٤٠)":"")+'</p>'+r.map(function(x){return '<div class="vw"><div class="sp"><div class="w">'+en(x.k)+' <small style="color:#64748b">'+x.w.lv+'</small></div><div class="a">'+esc(x.w.ar)+'</div><a href="#/lesson/'+x.w.l+'" class="note">الدرس: '+esc(LMAP[x.w.l]?LMAP[x.w.l].t:"")+'</a></div>'+favBtn(x.k)+spk(x.k)+'</div>'}).join(""):'<p class="note">لا توجد نتائج.</p>'}
 inp.oninput=run;run()}
// ---------- shadowing drill ----------
function shadow(h){nav("review");var lv=h[1];
 if(!lv){var o='<h2>🗣️ تدريب الترديد</h2><p class="note">استمع للجملة ببطء ثم بسرعتها العادية، وردّدها بصوتك بنفس الإيقاع. بعدها قيّم نفسك بصدق. ١٠ جمل في كل جولة. (إجمالي الجمل المرددة: '+S.shd+')</p>';LV.forEach(function(l){o+='<a class="card lvl" href="#/shadow/'+l.id+'"><div class="badge" style="background:'+l.color+'">'+l.id+'</div><div class="sp"><h3>'+l.name+'</h3><small>ابدأ جولة ترديد</small></div></a>'});app.innerHTML=o;return}
 var L=LV.filter(function(l){return l.id===lv})[0];if(!L){go();return}
 var pool=[];L.lessons.forEach(function(x){(window.DLG&&window.DLG[x.id]||[]).forEach(function(d){if(window.AUDIO&&window.AUDIO[d[1]])pool.push(d)})});
 var picks=shuffle(pool).slice(0,10),i=0,good=0;
 function show(){if(i>=picks.length){addXp(good*3);S.shd+=picks.length;save();app.innerHTML='<div class="card center"><h2>🗣️ انتهت الجولة</h2><h3>'+good+' / '+picks.length+' ردّدتها بثقة</h3><p class="note">+'+good*3+' نقطة. الجمل اللي لسه صعبة، ارجع لها وكرر.</p><a class="btn" href="#/shadow/'+L.id+'">جولة جديدة</a> <a class="btn sec" href="#/shadow">المستويات</a></div>';stat();return}
  var d=picks[i];app.innerHTML='<div class="row"><a href="#/shadow" class="btn sec sm">→ رجوع</a><span class="chip">'+(i+1)+' / '+picks.length+'</span></div><div class="card center"><p class="en" style="font-size:22px;line-height:1.7;direction:ltr">'+esc(d[1])+'</p><p class="note">'+esc(d[2])+'</p><div class="row" style="justify-content:center"><button class="btn sec" id="sh1">🐢 ببطء</button><button class="btn" id="sh2">🔊 عادي</button></div><p class="note">١) استمع ببطء ٢) استمع عادي ٣) ردّد بصوتك ٤) قيّم نفسك</p><div class="row" style="justify-content:center"><button class="btn" id="shy">✅ ردّدتها</button><button class="btn sec" id="shn">🔁 محتاجة تكرار</button></div></div>';
  $("#sh1").onclick=function(){speak(d[1],{rate:.6})};$("#sh2").onclick=function(){speak(d[1])};
  $("#shy").onclick=function(){good++;i++;show()};$("#shn").onclick=function(){i++;show()};setTimeout(function(){speak(d[1],{rate:.6})},300)}
 show()}
// ---------- level vocabulary test ----------
function vocabTest(h){nav("levels");var l=LV.filter(function(x){return x.id===h[1]})[0];if(!l)return levels();
 var pool=Object.keys(WORDS).map(function(k){return WORDS[k]}).filter(function(w){return w.lv===l.id});
 if(pool.length<6){app.innerHTML='<div class="card center"><p>مفردات هذا المستوى لسه قليلة.</p><a class="btn" href="#/level/'+l.id+'">رجوع</a></div>';return}
 var n=Math.min(20,pool.length),res={},best=S.vocab[l.id]||0,words=pick(pool,n);
 var qs=words.map(function(w,i){return i%3===2?mkType(w):(i%3?mkListen(w,pool):mkMcq(w,pool))});
 app.innerHTML='<div class="row"><a href="#/level/'+l.id+'" class="btn sec sm">→ رجوع للمستوى</a></div><h2>📚 اختبار مفردات '+l.id+'</h2><p class="note">'+n+' كلمة من مفردات المستوى '+l.id+' فقط. '+(best?"أفضل نتيجة عندك: "+best+"%.":"")+'</p><div id="vq"></div>';
 runQuiz($("#vq"),qs,{srs:true,track:function(i,good){res[qs[i].w]=good},onEnd:function(sc,ok,nn){
  addXp(ok*2);S.vocab[l.id]=Math.max(S.vocab[l.id]||0,sc);save();
  var bad=Object.keys(res).filter(function(k){return !res[k]});
  var o='<div class="card center"><div class="big-score" style="color:'+(sc>=70?"var(--ok)":"var(--bad)")+'">'+sc+'%</div><h3>'+(sc>=90?"مفردات المستوى ده قوية 💪":sc>=70?"جيد! كمّل تدريب":"محتاج مراجعة كلمات المستوى")+'</h3><p class="note">'+ok+' من '+nn+' • +'+ok*2+' نقطة • أفضل نتيجة: '+S.vocab[l.id]+'%</p></div>';
  if(bad.length)o+='<div class="card"><h3>كلمات تحتاج مراجعة ('+bad.length+')</h3>'+bad.map(function(k){var w=WORDS[k];return '<div class="vw"><div class="sp"><div class="w en">'+esc(k)+'</div><div class="a">'+esc(w?w.ar:"")+'</div></div>'+spk(k)+'</div>'}).join("")+'<p class="note">الكلمات دي رجعت لأول المراجعة اليومية، وهتظهرلك تاني.</p></div>';
  o+='<button class="btn big" id="vagain">اختبار جديد</button> <a class="btn sec big" href="#/level/'+l.id+'">رجوع للمستوى</a>';
  $("#vq").innerHTML=o;$("#vagain").onclick=function(){vocabTest(h)};stat()}})}

// ---------- exam ----------
function exam(h){nav("levels");var l=LV.filter(function(x){return x.id===h[1]})[0];if(!l)return levels();
 var qs=[];l.lessons.forEach(function(x){qs=qs.concat(lessonQs(x,0).filter(function(q){return !q.listen}))});qs=pick(qs,20);
 app.innerHTML='<h2>🏁 اختبار المستوى '+l.id+'</h2><div id="ex"></div>';
 runQuiz($("#ex"),qs,{srs:false,onEnd:function(sc,ok,n){var pass=sc>=70,prev=S.exam[l.id];S.exam[l.id]={score:Math.max(sc,prev?prev.score:0),passed:pass||(prev&&prev.passed)};if(pass)addXp(100);save();var ni=LV.indexOf(l)+1<LV.length?LV[LV.indexOf(l)+1]:null;
  $("#ex").innerHTML='<div class="card center"><div class="big-score" style="color:'+(pass?"var(--ok)":"var(--bad)")+'">'+sc+'%</div><h2>'+(pass?"🎓 اجتزت المستوى "+l.id+"!":"لم تصل لـ ٧٠٪ بعد")+'</h2><p class="note">'+ok+' من '+n+(pass?" • +100 نقطة":" • راجع الدروس وحاول مجدداً")+'</p></div>'+(pass&&ni?'<a class="btn big" href="#/level/'+ni.id+'">ابدأ المستوى '+ni.id+'</a>':'')+'<div style="height:10px"></div><a class="btn sec big" href="#/level/'+l.id+'">رجوع للمستوى</a>';stat()}})}


// ---------- alphabet & sounds ----------
function alphabet(h){nav("levels");var A=window.ALPHA||[],So=window.SOUNDS||[];
 var o='<div class="row"><a href="#/levels" class="btn sec sm">→ المستويات</a></div><h2>🔤 الحروف والأصوات</h2><div class="card"><h3>الحروف الإنجليزية (٢٦)</h3><p class="note">اضغط على أي حرف لتسمع اسمه وكلمة مثال.</p><div id="ag" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;direction:ltr">'+A.map(function(a,i){return '<button class="opt" data-i="'+i+'" style="text-align:center;padding:8px"><b style="font-size:24px;color:var(--b)">'+a[0]+' '+a[0].toLowerCase()+'</b><br><small class="en">'+a[2]+'</small></button>'}).join("")+'</div><div style="height:10px"></div><button class="btn sec" id="aall">▶️ استمع للحروف كلها</button></div>';
 o+='<div class="card"><h3>أصوات صعبة على الناطق بالعربية</h3>'+So.map(function(s){return '<div class="vw"><div class="sp"><div class="w en">'+s[0]+' <small style="color:#64748b">'+s[1]+'</small></div><div class="a en" style="direction:ltr">'+s[2]+'</div><div class="a">'+esc(s[3])+'</div></div>'+spk(s[2].split(",")[0])+'</div>'}).join("")+'</div>';
 o+='<button class="btn big" id="aq">✏️ تدريب الحروف</button><div id="aqw"></div>';app.innerHTML=o;
 [].forEach.call(app.querySelectorAll("#ag .opt"),function(b){b.onclick=function(){var a=A[+b.getAttribute("data-i")];speak(a[1]+". "+a[0]+" for "+a[2],{rate:.8})}});
 $("#aall").onclick=function(){var i=0;function n(){if(i>=A.length||!$("#aall"))return;var a=A[i++];speak(a[1]+". "+a[2],{rate:.75,done:function(){setTimeout(n,300)}})}n()};
 $("#aq").onclick=function(){var qs=[];pick(A,6).forEach(function(a){var d=pick(A.filter(function(x){return x[0]!==a[0]}),3).map(function(x){return x[0]});var op=shuffle([a[0]].concat(d));qs.push({k:"mcq",p:"استمع: ما الحرف؟",o:op,a:op.indexOf(a[0]),listen:a[1],en:1})});
  pick(A,4).forEach(function(a){qs.push({k:"type",p:"استمع واكتب الكلمة (مثال الحرف "+a[0]+")",ans:a[2],sp:a[2]})});
  $("#aq").style.display="none";runQuiz($("#aqw"),shuffle(qs),{srs:false,onEnd:function(sc,ok,n){addXp(ok*2);$("#aqw").innerHTML='<div class="card center"><div class="big-score">'+sc+'%</div><p>'+ok+' من '+n+'</p><a class="btn" href="#/alphabet" onclick="setTimeout(function(){location.reload()},0)">مرة أخرى</a></div>'}})}}

// ---------- irregular verbs ----------
function verbs(){nav("levels");var V=window.VERBS||[];
 var o='<div class="row"><a href="#/levels" class="btn sec sm">→ المستويات</a></div><h2>🔁 الأفعال الشاذة ('+V.length+')</h2><div class="card"><p class="note">الشكل الأول • الماضي • التصريف الثالث. اضغط 🔊 لسماع الأشكال الثلاثة.</p><input class="inp" id="vq" placeholder="ابحث عن فعل..." style="margin-bottom:10px"><div id="vl"></div></div><button class="btn big" id="vgo">✏️ تدريب الأفعال الشاذة</button><div id="vqw"></div>';app.innerHTML=o;
 function list(q){q=(q||"").toLowerCase();$("#vl").innerHTML=V.filter(function(v){return !q||v.join(" ").toLowerCase().indexOf(q)>-1||v[3].indexOf(q)>-1}).map(function(v){return '<div class="vw"><div class="sp"><div class="w en" style="font-size:17px">'+v[0]+' → '+v[1]+' → '+v[2]+'</div><div class="a">'+esc(v[3])+'</div></div><button class="ib" data-s="'+esc(v[0])+'" data-all="'+esc(v[1].split("/")[0]+"|"+v[2])+'">🔊</button></div>'}).join("")}
 list();$("#vq").oninput=function(){list(this.value)};
 $("#vl").onclick=function(e){var b=e.target.closest("[data-all]");if(!b)return;e.stopPropagation();var p=[b.getAttribute("data-s")].concat(b.getAttribute("data-all").split("|"));var i=0;(function n(){if(i<p.length)speak(p[i++],{done:function(){setTimeout(n,250)}})})()};
 $("#vgo").onclick=function(){var qs=[];pick(V,10).forEach(function(v,i){var fm=i%2?2:1,ans=v[fm].split("/")[0];var pool=V.map(function(x){return x[fm].split("/")[0]}).filter(function(x){return x!==ans});var op=shuffle([ans].concat(pick(pool,2)));qs.push({k:"mcq",p:'ما '+(fm===1?"الماضي":"التصريف الثالث (V3)")+' للفعل <b class="en">'+v[0]+'</b> ('+esc(v[3])+')؟',o:op,a:op.indexOf(ans),en:1,w:null,sp:ans})});
  $("#vgo").style.display="none";runQuiz($("#vqw"),qs,{srs:false,onEnd:function(sc,ok,n){addXp(ok*2);$("#vqw").innerHTML='<div class="card center"><div class="big-score">'+sc+'%</div><p>'+ok+' من '+n+'</p><button class="btn" onclick="location.reload()">مرة أخرى</button></div>'}})}}
// ---------- minimal pairs ----------
function pairs(){nav("levels");var P=window.PAIRS||[];
 app.innerHTML='<div class="row"><a href="#/levels" class="btn sec sm">→ المستويات</a></div><h2>👂 أزواج الأصوات المتقاربة</h2><div class="card"><p class="note">كلمتان تختلفان بصوت واحد. استمع للاثنتين بالتبادل وركّز على الفرق.</p>'+P.map(function(p){return '<div class="vw"><div class="sp"><span class="w en">'+p[0]+'</span> <span class="note">/</span> <span class="w en">'+p[1]+'</span></div><button class="ib" data-pr="'+p[0]+'|'+p[1]+'">▶</button></div>'}).join("")+'</div><button class="btn big" id="pgo">🎧 اختبار التمييز</button><div id="pqw"></div>';
 app.onclick=function(e){var b=e.target.closest("[data-pr]");if(!b)return;var w=b.getAttribute("data-pr").split("|");speak(w[0],{done:function(){setTimeout(function(){speak(w[1])},350)}})};
 $("#pgo").onclick=function(){var qs=pick(P,10).map(function(p){var t=Math.random()<.5?0:1,op=[p[0],p[1]];return {k:"mcq",p:"استمع: أي كلمة سمعت؟",o:op,a:t,listen:p[t],en:1}});
  $("#pgo").style.display="none";runQuiz($("#pqw"),qs,{srs:false,onEnd:function(sc,ok,n){addXp(ok*2);$("#pqw").innerHTML='<div class="card center"><div class="big-score">'+sc+'%</div><p>'+ok+' من '+n+'</p><button class="btn" onclick="location.reload()">مرة أخرى</button></div>'}})}}
// ---------- placement ----------
function place(){nav("home");var qs=[],byLv=LV.map(function(l){var all=[];l.lessons.forEach(function(x){x.q.forEach(function(q){all.push(mkHand(q))})});return pick(all,3)});
 byLv.forEach(function(a){qs=qs.concat(a)});
 app.innerHTML='<h2>🎯 اختبار تحديد المستوى</h2><p class="note">١٨ سؤالاً من سهل لصعب. جاوب بأفضل ما عندك ولا تخمّن لو مش عارف: تخطَّ باختيار أي إجابة.</p><div id="pt"></div>';
 var res=[];var i0=0;
 var wrap=qs.map(function(q,i){return q});
 runQuiz($("#pt"),wrap,{srs:false,track:function(i,good){res[i]=good},onEnd:function(sc,ok,n){var lvl=0;for(var l=0;l<LV.length;l++){var c=0;for(var k=0;k<3;k++)if(res[l*3+k])c++;if(c>=2)lvl=l+1;else break}
  var rec=LV[Math.min(lvl,LV.length-1)];if(lvl>=LV.length)rec=LV[LV.length-1];S.start=rec.id;save();
  $("#pt").innerHTML='<div class="card center"><div class="big-score">'+sc+'%</div><h2>مستواك المقترح: '+rec.id+' • '+rec.name+'</h2><p class="note">الاختبار تقديري. تقدر تدخل أي مستوى من صفحة المستويات.</p></div><a class="btn big" href="#/level/'+rec.id+'">ابدأ من '+rec.id+'</a>'}})}
function news(){nav("home");app.innerHTML='<h2>ما الجديد</h2>'+(window.CHANGES||[]).map(function(c){return '<div class="card"><b class="en">v'+c[0]+'</b><p style="margin:.3em 0 0">'+esc(c[1])+'</p></div>'}).join("")}
// ---------- progress ----------
function badges(){var done=Object.keys(S.done).length,words=Object.keys(S.srs).length,mast=Object.keys(S.srs).filter(function(k){return S.srs[k].box>=4}).length,ex=Object.keys(S.exam).filter(function(k){return S.exam[k].passed}).length,rd=Object.keys(S.rd||{}).length,fv=Object.keys(S.fav||{}).length;
 return [["👣","أول خطوة","أنهِ درساً واحداً",done>=1],["📚","١٠ دروس","أنهِ ١٠ دروس",done>=10],["🎓","٣٠ درساً","أنهِ كل الدروس",done>=LESSONS.length],["🔥","٣ أيام","٣ أيام متتالية",S.streak>=3],["🔥","أسبوع","٧ أيام متتالية",S.streak>=7],["⭐","٥٠٠ نقطة","اجمع ٥٠٠ نقطة",S.xp>=500],["🏅","٢٠٠٠ نقطة","اجمع ٢٠٠٠ نقطة",S.xp>=2000],["🧠","٥٠ كلمة","٥٠ كلمة في المراجعة",words>=50],["💎","متقن","١٠ كلمات متقنة",mast>=10],["📖","قارئ","أنهِ نصاً للقراءة",rd>=1],["🏆","ناجح","اجتز اختبار مستوى",ex>=1],["★","جامع","٥ كلمات مفضلة",fv>=5]]}
function weekChart(){var days=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],o="",mx=goal(),arr=[];for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);var v=S.daily[k]||0;arr.push([days[d.getDay()],v]);if(v>mx)mx=v}
 var tot=0;arr.forEach(function(a){tot+=a[1];o+='<div class="wk"><small>'+a[1]+'</small><div class="wb"><i style="height:'+Math.round(100*a[1]/mx)+'%"'+(a[1]>=goal()?' class="g"':'')+'></i></div><small>'+a[0]+'</small></div>'});
 return '<div class="wkc">'+o+'</div><p class="note">المجموع '+tot+' نقطة. الأعمدة الخضراء بلغت هدفك اليومي ('+goal()+').</p>'}
function progress(){nav("progress");var learned=Object.keys(S.srs).length,mast=Object.keys(S.srs).filter(function(k){return S.srs[k].box>=4}).length,vs=hasTTS()?"":"";
 var o='<h2>📊 تقدمي</h2><div class="card"><div class="row"><b>التقدم الكلي</b><span class="sp"></span><b>'+totalPct()+'%</b></div><div class="bar" style="margin-top:8px"><i style="width:'+totalPct()+'%"></i></div></div><div class="stats"><div class="stat"><b>'+S.streak+'</b>أيام متتالية 🔥</div><div class="stat"><b>'+S.xp+'</b>نقاط ⭐</div><div class="stat"><b>'+learned+'</b>كلمة في المراجعة</div><div class="stat"><b>'+mast+'</b>كلمة متقنة</div></div><div class="card"><h3>🏅 الإنجازات ('+badges().filter(function(b){return b[3]}).length+'/'+badges().length+')</h3><div class="bgs">'+badges().map(function(b){return '<div class="bg'+(b[3]?" on":"")+'"><i>'+b[0]+'</i><b>'+b[1]+'</b><small>'+b[2]+'</small></div>'}).join("")+'</div></div><div class="card"><h3>📅 آخر ٧ أيام</h3>'+weekChart()+'</div>'+accCard()+forecastCard()+'<a class="card lvl" href="#/standards"><div class="badge" style="background:#0f766e">🌍</div><div class="sp"><h3>مستواي والمعايير الدولية</h3><small>CEFR وIELTS وTOEFL وDuolingo</small></div></a><a class="card lvl" href="#/fav"><div class="badge" style="background:#eab308">★</div><div class="sp"><h3>كلماتي المفضلة</h3><small>'+Object.keys(S.fav).length+' كلمة</small></div></a><div style="height:14px"></div>';
 o+=LV.map(function(l){var e=S.exam[l.id];return '<div class="card"><div class="row"><b>'+l.id+' • '+l.name+'</b><span class="sp"></span><span class="note">'+lvDone(l)+'/'+l.lessons.length+(e?" • اختبار "+e.score+"%"+(e.passed?" ✅":""):"")+'</span></div><div class="bar" style="margin-top:8px"><i style="width:'+pct(l)+'%;background:'+l.color+'"></i></div></div>'}).join("");
 var vs2=(window.AndroidTTS?[]:voices);
 o+='<div class="card"><h3>⚙️ الإعدادات</h3><label>حجم الخط</label><div class="row" style="gap:6px;margin:6px 0 10px"><button class="btn sec sm fsz" data-z="1">عادي</button><button class="btn sec sm fsz" data-z="1.12">كبير</button><button class="btn sec sm fsz" data-z="1.25">كبير جداً</button></div><label>سرعة النطق: <span id="rv">'+S.set.rate+'</span>×</label><input type="range" id="rate" min="0.6" max="1.4" step="0.1" value="'+S.set.rate+'">'+(vs2.length>1?'<label>الصوت</label><select id="voice"><option value="">تلقائي</option>'+vs2.map(function(v){return '<option value="'+esc(v.name)+'"'+(S.set.voice===v.name?" selected":"")+'>'+esc(v.name)+' ('+v.lang+')</option>'}).join("")+'</select>':'')+'<div style="height:10px"></div><button class="btn sec" data-s="Hello! This is how I sound.">🔊 جرّب الصوت</button> <a class="btn sec" href="#/offline">📥 بدون نت</a> <button class="btn sec" id="csv">📤 كلماتي CSV</button> <button class="btn sec" id="exp">💾 نسخة احتياطية</button> <button class="btn sec" id="imp">📥 استرجاع</button> <button class="btn sec" id="rst" style="color:var(--bad)">حذف التقدم</button><textarea id="bk" style="display:none;width:100%;height:90px;margin-top:10px;direction:ltr"></textarea></div>';
 o+='<p class="center note">خطوة v'+(window.APPV||"")+' • <a href="#/news">ما الجديد</a> • <a href="#/place">اختبار المستوى</a></p>';app.innerHTML=o;$("#rate").oninput=function(){S.set.rate=+this.value;$("#rv").textContent=S.set.rate;save()};[].forEach.call(document.querySelectorAll(".fsz"),function(b){b.onclick=function(){S.fs=+b.getAttribute("data-z");save();stat()}});var vv=$("#voice");if(vv)vv.onchange=function(){S.set.voice=this.value;save()};
 $("#csv").onclick=function(){var ks=Object.keys(S.srs);if(!ks.length){alert("مفيش كلمات في مراجعتك لسه. خلّص درس الأول.");return}
  var rows=[["Word","Arabic","Level","Box","Due"]];
  ks.forEach(function(k){var w=WORDS[k];if(!w)return;var ar=String(w.ar).replace(/"/g,'""');rows.push(['"'+k.replace(/"/g,'""')+'"','"'+ar+'"',w.lv,S.srs[k].box,dateFromDay(S.srs[k].due)])});
  saveBlob(new Blob(["\ufeff"+rows.map(function(r){return r.join(",")}).join("\n")],{type:"text/csv;charset=utf-8"}),"khatwa-words.csv")};
 $("#exp").onclick=function(){location.hash="#/backup"};
 $("#imp").onclick=function(){location.hash="#/backup"};
 $("#rst").onclick=function(){if(confirm("حذف كل تقدمك نهائياً؟")){localStorage.removeItem(LS);load();go()}}}
function about(){nav("progress");var nL=LESSONS.length,nW=Object.keys(WORDS).length;
 app.innerHTML='<div class="about"><img src="icon-512.png" alt="خطوة"><h1>خطوة</h1><p class="tag">كل يوم خطوة</p><div class="dev"><img class="own" src="owner.jpg" alt="محمد ماجد"><span class="mm lg">MM</span><b>محمد ماجد، مالك ومطوّر</b><span class="idline">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</span></div></div>'+
 '<div class="card"><h3>عن التطبيق</h3><p>«خطوة» تطبيق لتعلّم اللغة الإنجليزية بالعربية، من الصفر وحتى الاحتراف. منهج متدرج من A1 إلى '+LV[LV.length-1].id+'، في كل درس: مفردات بنطق حقيقي، قاعدة مشروحة، حوار، فيديو، تدريب واختبار، مع مراجعة يومية بالتكرار المتباعد.</p><div class="stats"><div class="stat"><b>'+nL+'</b>درساً</div><div class="stat"><b>'+nW+'</b>كلمة</div><div class="stat"><b>'+LV.length+'</b>مستويات</div><div class="stat"><b>'+Object.keys(VID).length+'</b>فيديو تعليمي</div></div></div>'+
 '<div class="card"><h3>معلومات</h3><p class="note">الإصدار '+(window.APPV||"")+' • يعمل بدون إنترنت (الصوت والدروس مدمجة) • مجاني بالكامل وبدون إعلانات • تُحفظ بياناتك على جهازك فقط.</p><p class="note">الفيديوهات المضمّنة من قنوات BBC Learning English وBritish Council وغيرها، وحقوقها لأصحابها. الصوت المدمج مولّد بنموذج Piper TTS المفتوح.</p></div>'+
 '<p class="center note">© 2026 محمد ماجد. جميع الحقوق محفوظة.</p><div class="row" style="justify-content:center"><a class="btn sec sm" href="#/news">ما الجديد</a><a class="btn sec sm" href="#/progress">تقدمي</a></div>'}
function splash(){if(sessionStorage.getItem("khatwa.splash"))return;try{sessionStorage.setItem("khatwa.splash","1")}catch(e){}var d=document.createElement("div");d.id="splash";d.innerHTML='<img src="icon-512.png" alt=""><h1>خطوة</h1><p>كل يوم خطوة</p><div class="by"><img class="own" src="owner.jpg" alt=""><span class="mm lg">MM</span><b>محمد ماجد، مالك ومطوّر</b><span class="idline">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</span></div>';document.body.appendChild(d);setTimeout(function(){d.classList.add("out");setTimeout(function(){d.remove()},500)},1700);d.onclick=function(){d.remove()}}
// ---------- boot ----------
splash();
if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0&&location.host!=="appassets.androidplatform.net"){try{navigator.serviceWorker.register("sw.js")}catch(e){}}
go();
})();
