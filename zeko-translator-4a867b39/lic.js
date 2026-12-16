/* Zeko license + plan screen (web).
   Loaded after app.js so it can wrap the translate, conversation and camera entries.
   State lives on the device only: no server, no account. */
(function(){
if(!window.ZL){return;}
var K_LIC="zlic",K_DEV="zlic_dev",K_DAY="zlic_day",K_REV="zlic_rev",K_DAY_SEEN="zlic_seen";
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lset(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function ldel(k){try{localStorage.removeItem(k);}catch(e){}}
function en(){return typeof L!=="undefined"&&L==="en";}
function tx(ar,en2){return en()?en2:ar;}

function deviceId(){
  var d=ls(K_DEV);
  if(d&&/^[0-9a-f]{16}$/.test(d))return d;
  var a=new Uint8Array(8);
  try{crypto.getRandomValues(a);}catch(e){for(var i=0;i<8;i++)a[i]=Math.floor(Math.random()*256);}
  var s="";for(var j=0;j<8;j++)s+=(a[j]<16?"0":"")+a[j].toString(16);
  lset(K_DEV,s);return s;
}
function todayKey(){
  var d=new Date();var p=function(x){return (x<10?"0":"")+x;};
  return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());
}
function todayDay(){var d=new Date();return ZL.dayFromDate(d);}
function dayCounter(){
  var raw=ls(K_DAY),o=null;
  try{o=JSON.parse(raw||"null");}catch(e){o=null;}
  if(!o||o.d!==todayKey()){o={d:todayKey(),n:0};lset(K_DAY,JSON.stringify(o));}
  return o;
}
function bumpDay(){var o=dayCounter();o.n++;lset(K_DAY,JSON.stringify(o));return o.n;}
function revokedList(){
  var raw=ls(K_REV),o=[];
  try{o=JSON.parse(raw||"[]");}catch(e){o=[];}
  return Array.isArray(o)?o:[];
}
function refreshRevoked(){
  try{
    fetch("revoked.txt",{cache:"no-store"}).then(function(r){return r.ok?r.text():"";}).then(function(t){
      if(!t)return;
      var out=[];
      t.split(/\r?\n/).forEach(function(line){
        line=line.replace(/#.*$/,"").trim();
        if(/^\d{1,3}:\d{4}$/.test(line))out.push(line);
      });
      lset(K_REV,JSON.stringify(out));
      renderPlan();
    }).catch(function(){});
  }catch(e){}
}
function lic(){
  var raw=ls(K_LIC),o=null;
  try{o=JSON.parse(raw||"null");}catch(e){o=null;}
  return o;
}
function info(){
  var l=lic(),dev=deviceId(),now=todayDay();
  var out={tier:0,raw:l,expired:false,revoked:false,badDevice:false,exp:null,daysLeft:0,serial:null,holder:null,today:dayCounter().n};
  if(!l||!l.code){return out;}
  var v=ZL.verify(l.code);
  if(!v.ok){return out;}
  out.serial=v.serial;out.holder=v.holder;out.exp=v.exp;
  out.daysLeft=v.expDays-now;
  if(l.dev!==dev){out.badDevice=true;return out;}
  if(revokedList().indexOf(v.serial+":"+v.holder)>=0){out.revoked=true;return out;}
  if(v.expDays<now){out.expired=true;return out;}
  out.tier=v.tier;
  return out;
}
function limits(t){return ZL.TIERS[t]||ZL.TIERS[0];}
function remaining(){
  var s=info(),lim=limits(s.tier).daily;
  if(!lim)return Infinity;
  return Math.max(0,lim-s.today);
}
function can(kind){
  var s=info(),lim=limits(s.tier);
  if(kind==="cam"&&!lim.cam)return {ok:false,need:2,why:tx("الكاميرا في باقة برو أو أعمال.","Camera is in Pro or Business.")};
  if(kind==="gloss"&&!lim.gloss)return {ok:false,need:2,why:tx("القاموس الشخصي في باقة برو أو أعمال.","The personal glossary is in Pro or Business.")};
  if(kind==="text"||kind==="conv"){
    if(!lim.daily)return {ok:true};
    if(remaining()<=0)return {ok:false,need:s.tier===0?1:2,why:tx("خلص حد النهارده.","Today's limit is used up.")};
  }
  return {ok:true};
}
function use(kind,text){
  var lim=limits(info().tier);
  if(!lim.daily)return;
  if(kind==="conv"){bumpDay();return;}
  if(kind!=="text")return;
  var t=String(text||"").trim().toLowerCase();
  if(!t)return;
  var seen=[];
  try{seen=JSON.parse(ls(K_DAY_SEEN)||"[]");}catch(e){seen=[];}
  var k=hash(t);
  if(seen.indexOf(k)>=0)return;
  seen.unshift(k);if(seen.length>400)seen=seen.slice(0,400);
  lset(K_DAY_SEEN,JSON.stringify(seen));
  bumpDay();
}
function hash(s){
  var h=0;
  for(var i=0;i<s.length;i++){h=((h<<5)-h+s.charCodeAt(i))|0;}
  return (h>>>0).toString(36);
}

function dt(iso){return '<span dir="ltr" style="unicode-bidi:isolate">'+String(iso)+'</span>';}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function warn(msg,good){
  var w=document.getElementById("warn");
  if(!w)return;
  w.innerHTML=msg;
  w.classList.remove("hide");
  w.classList.toggle("ok",!!good);
  clearTimeout(warn._t);
  warn._t=setTimeout(function(){w.classList.add("hide");},7000);
}

/* ---------- plan screen ---------- */
function renderPlan(){
  var host=document.getElementById("planBody");
  if(!host)return;
  var s=info(),lim=limits(s.tier);
  var html="";
  var planName=lim.name_ar+(en()?" ("+lim.name_en+")":"");
  var state="";
  if(s.badDevice)state=tx("الكود ده متفعّل على جهاز تاني. كلّم المالك.","This code is activated on another device. Contact the owner.");
  else if(s.revoked)state=tx("الكود ده ملغي. كلّم المالك.","This code was revoked. Contact the owner.");
  else if(s.expired)state=tx("الاشتراك انتهى في "+dt(s.exp)+"، رجعت للباقة المجانية.","The subscription ended on "+dt(s.exp)+", you are back on the free plan.");
  else if(s.tier>0)state=tx("فعّال لحد "+dt(s.exp)+" · باقي "+Math.max(0,s.daysLeft)+" يوم","Active until "+dt(s.exp)+" · "+Math.max(0,s.daysLeft)+" days left");
  else state=tx("مفيش كود مفعّل على الجهاز ده.","No code is active on this device.");

  html+='<div class="box"><p class="title" style="margin-top:0">'+tx("الباقة الحالية","Current plan")+'</p>';
  html+='<div style="font-size:22px;font-weight:700;color:var(--acc2)">'+planName+'</div>';
  html+='<div class="meta">'+state+'</div>';
  if(lim.daily){
    var left=remaining();
    html+='<div class="meta">'+tx("ترجمات النهارده: "+s.today+" من "+lim.daily+" · باقي "+left,"Today: "+s.today+" of "+lim.daily+" · "+left+" left")+'</div>';
  }else{
    html+='<div class="meta">'+tx("ترجمة بلا حد يومي.","Unlimited daily use.")+'</div>';
  }
  if(s.holder)html+='<div class="meta">'+tx("الكود مسجّل لرقم ينتهي بـ "+s.holder+" · رقم الكود "+s.serial,"Code is registered to a number ending "+s.holder+" · code no. "+s.serial)+'</div>';
  html+='</div>';

  html+='<div class="box"><p class="title" style="margin-top:0">'+tx("فعّل كود","Activate a code")+'</p>';
  html+='<input class="gin" id="licIn" dir="ltr" placeholder="ZKO-XXXXX-XXXXX-XXXXX-XXXXX" style="width:100%;margin-bottom:8px">';
  html+='<div class="row" style="margin:0"><button class="btn pri" id="licGo">'+tx("فعّل","Activate")+'</button>'+(s.raw&&s.raw.code?'<button class="btn" id="licOut">'+tx("اطلع الكود","Remove the code")+'</button>':'')+'</div>';
  html+='<div class="meta" id="licSt"></div></div>';

  var p=ZL.PRICES;
  html+='<div class="box"><p class="title" style="margin-top:0">'+tx("الباقات","Plans")+'</p>';
  html+='<div class="meta" style="line-height:2">';
  html+='<b>'+tx("خفيف","Light")+'</b> · '+p[1].m+' / '+p[1].y+' '+tx("جنيه (شهري / سنوي)","EGP (monthly / yearly)")+'<br>';
  html+='<b>'+tx("برو","Pro")+'</b> · '+p[2].m+' / '+p[2].y+' '+tx("جنيه","EGP")+' · '+tx("الكاميرا والقاموس وبلا حد","Camera, glossary, no daily limit")+'<br>';
  html+='<b>'+tx("أعمال","Business")+'</b> · '+p[3].m+' / '+p[3].y+' '+tx("جنيه","EGP")+' · '+tx("٣ أجهزة","3 devices")+'<br>';
  html+='<b>MUSE PRO</b> · 199 '+tx("جنيه في السنة (إضافة)","EGP a year (add-on)")+'</div>';
  html+='<div class="meta" style="margin-top:10px">'+tx("الدفع بإنستاباي أو محفظة أو تحويل بنكي، والمالك بيبعت الكود بعد ما يشوف التحويل. للاسترجاع: ٧ أيام لو الكود ما اتستخدمش.","Pay by InstaPay, mobile wallet or bank transfer; the owner sends the code after seeing the transfer. Refund: 7 days if the code was not used.")+'</div>';
  html+='<div class="meta">'+tx("للتجديد: كلّم المالك على واتساب على الرقم اللي وصلك منه الكود.","To renew: message the owner on WhatsApp on the number the code came from.")+'</div>';
  html+='</div>';
  host.innerHTML=html;

  var go=document.getElementById("licGo");
  if(go)go.onclick=function(){
    var v=document.getElementById("licIn").value;
    var r=activate(v);
    document.getElementById("licSt").innerHTML=r.msg;
    document.getElementById("licSt").style.color=r.ok?"var(--acc2)":"var(--err)";
    if(r.ok){warn(r.msg,true);renderPlan();}
  };
  if(typeof syncGloss==="function")syncGloss();
  var outB=document.getElementById("licOut");
  if(outB)outB.onclick=function(){
    if(!confirm(tx("هتشيل الكود من الجهاز ده؟ هترجع للباقة المجانية.","Remove the code from this device and go back to the free plan?")))return;
    ldel(K_LIC);renderPlan();warn(tx("اتشال الكود من الجهاز.","The code was removed from this device."),true);
  };
}

function activate(code){
  var v=ZL.verify(code);
  if(!v.ok){
    var m=v.err==="sig"?tx("الكود غلط. راجع الحروف والأرقام وجرب تاني.","That code is not valid. Check the characters and try again."):tx("الكود مش مقروء.","That code cannot be read.");
    return {ok:false,msg:m};
  }
  var s=info();
  if(s.raw&&s.raw.code&&s.raw.dev!==deviceId()&&v.tier===s.raw.tier&&v.serial===s.raw.serial){
    return {ok:false,msg:tx("الكود ده متفعّل على جهاز تاني.","This code is already activated on another device.")};
  }
  if(v.expDays<todayDay())return {ok:false,msg:tx("الكود انتهت صلاحيته في "+dt(v.exp)+".","That code expired on "+dt(v.exp)+".")};
  if(revokedList().indexOf(v.serial+":"+v.holder)>=0)return {ok:false,msg:tx("الكود ده ملغي.","That code was revoked.")};
  var cur=lic();
  if(cur&&cur.code){
    var cv=ZL.verify(cur.code);
    if(cv.ok&&cur.dev===deviceId()&&cv.expDays>v.expDays&&cv.tier>=v.tier){
      return {ok:true,msg:tx("فيه كود أطول شغال بالفعل، سبته زي ما هو.","A longer code is already active, so it was left as it is.")};
    }
  }
  lset(K_LIC,JSON.stringify({code:ZL.fmtCode(code),dev:deviceId(),at:todayKey()}));
  return {ok:true,msg:tx("تم التفعيل: "+ZL.TIERS[v.tier].name_ar+" لحد "+dt(v.exp),"Activated: "+ZL.TIERS[v.tier].name_en+" until "+dt(v.exp))};
}

/* ---------- gating ---------- */
function block(kind,why){
  warn(why+" "+tx("شوف «خطتي» عشان تفعّل كود.","Open \"My plan\" to activate a code."));
  showPlan();
}
function showPlan(){
  var p=document.getElementById("planMode");
  if(p){renderPlan();if(window.setMode)setMode("plan");}
}

function gate(kind){
  var c=can(kind);
  if(!c.ok){block(kind,c.why);return false;}
  return true;
}

function wrap(){
  if(typeof window.setMode==="function"&&!window.setMode.__lic){
    var _sm=window.setMode;
    window.setMode=function(m){
      _sm(m);
      var p=document.getElementById("planMode");
      if(p)p.classList.toggle("hide",m!=="plan");
      var b=document.getElementById("mPlan");
      if(b)b.classList.toggle("pri",m==="plan");
    };
    window.setMode.__lic=1;
  }
  if(typeof window.run==="function"&&!window.run.__lic){
    var _run=window.run;
    window.run=function(){
      var src=document.getElementById("src");
      if(!src||!src.value.trim())return _run.apply(this,arguments);
      if(!gate("text"))return;
      var txt=src.value;
      var r=_run.apply(this,arguments);
      if(r&&typeof r.then==="function"){
        r.then(function(){var o=document.getElementById("out");if(o&&!o.classList.contains("ph"))use("text",txt);});
      }
      return r;
    };
    window.run.__lic=1;
  }
  if(typeof window.turn==="function"&&!window.turn.__lic){
    var _turn=window.turn;
    window.turn=function(me){
      if(!gate("conv"))return;
      use("conv");
      return _turn.apply(this,arguments);
    };
    window.turn.__lic=1;
  }
  if(typeof window.typedTurn==="function"&&!window.typedTurn.__lic){
    var _typed=window.typedTurn;
    window.typedTurn=function(){
      var c=document.getElementById("ctext");
      if(c&&!c.value.trim())return;
      if(!gate("conv"))return;
      use("conv");
      return _typed.apply(this,arguments);
    };
    window.typedTurn.__lic=1;
    var cs=document.getElementById("csend");
    if(cs)cs.onclick=window.typedTurn;
  }
  var cam=document.getElementById("mCam");
  if(cam&&!cam.__lic){
    cam.onclick=function(){if(!gate("cam"))return;setMode("cam");};
    cam.__lic=1;
  }
  var pick=document.getElementById("camPick");
  if(pick&&!pick.__lic){
    var _pick=pick.onclick;
    pick.onclick=function(){if(!gate("cam"))return;return _pick.apply(this,arguments);};
    pick.__lic=1;
  }
  var gadd=document.getElementById("gAdd");
  if(gadd&&!gadd.__lic){
    var _g=gadd.onclick;
    gadd.onclick=function(){if(!gate("gloss"))return;return _g.apply(this,arguments);};
    gadd.__lic=1;
  }
  var plan=document.getElementById("mPlan");
  if(plan&&!plan.__lic){
    plan.onclick=function(){setMode("plan");renderPlan();};
    plan.__lic=1;
  }
}

function syncGloss(){
  var gadd=document.getElementById("gAdd");
  if(!gadd)return;
  var box=gadd.closest?gadd.closest(".box"):null;
  var title=box&&box.previousElementSibling;
  var lock=document.getElementById("glossLock");
  var ok=limits(info().tier).gloss;
  if(!ok){
    if(box)box.classList.add("hide");
    if(title&&title.classList&&title.classList.contains("title"))title.classList.add("hide");
    if(!lock&&title&&title.parentNode){
      lock=el("div","warn","🔒 "+tx("القاموس الشخصي في باقة برو أو أعمال.","The personal glossary is in Pro or Business."));
      lock.id="glossLock";
      title.parentNode.insertBefore(lock,title.nextSibling);
    }
    if(lock)lock.classList.remove("hide");
  }else{
    if(box)box.classList.remove("hide");
    if(title&&title.classList&&title.classList.contains("title"))title.classList.remove("hide");
    if(lock)lock.classList.add("hide");
  }
}

function init(){
  deviceId();
  var p=document.getElementById("planMode");
  if(p&&!document.getElementById("planBody")){
    var body=el("div");body.id="planBody";p.appendChild(body);
  }
  wrap();
  renderPlan();
  syncGloss();
  refreshRevoked();
  window.ZLIC={
    info:info,can:can,use:use,activate:activate,remaining:remaining,renderPlan:renderPlan,
    resetDay:function(){ldel(K_DAY);ldel(K_DAY_SEEN);renderPlan();},
    setCode:function(c){return activate(c);},
    deviceId:deviceId,
    __wrap:wrap
  };
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
