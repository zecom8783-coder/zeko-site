/* Zeko add-on — the parts of the 2.94.0 ten updates that 2.95.0 does not have yet.
   Drop-in: add <script src="zeko-ext.js"></script> after lic.js, add "zeko-ext.js" to the
   sw.js precache list and bump the cache name (zeko-v296). Nothing here touches 2.95.0 code:
   it reads the same ids, wraps window.run, and uses window.tr for translations. */
(function(){
if(window.__zekoExt)return;window.__zekoExt=1;
var $=function(id){return document.getElementById(id)};
function L(){return localStorage.getItem("zui")==="en"?"en":"ar"}
function T(ar,en){return L()==="en"?en:ar}
var S={};
function st(k,v){try{localStorage.setItem("zx_"+k,v)}catch(e){}}
function gt(k,d){try{var v=localStorage.getItem("zx_"+k);return v==null?d:v}catch(e){return d}}
function allLangs(){try{if(typeof LANGS!=="undefined"&&LANGS&&LANGS.length)return LANGS}catch(e){}return window.LANGS||[]}

/* ---- styles ---- */
(function(){
 var css=[
  ".btn{min-height:44px}",
  "#zxChip,#zxPickChip{display:inline-block;margin:0 6px 10px 0;cursor:pointer;font-size:12.5px;padding:7px 11px;border-radius:999px;background:#171e47;border:1px solid #2b3570;color:#f4f6ff}",
  "#zxChip.ok{color:#27e0c6;border-color:#1e6b5e}#zxChip.bad{color:#ffb454;border-color:#6b4f1c}",
  ".zxov{position:fixed;inset:0;background:rgba(6,9,24,.74);z-index:70;display:none;align-items:flex-end;justify-content:center}",
  ".zxov.on{display:flex}",
  ".zxbox{background:#171e47;border:1px solid #2b3570;border-radius:18px 18px 0 0;width:100%;max-width:640px;max-height:84vh;display:flex;flex-direction:column;padding:12px 12px 18px;color:#f4f6ff}",
  ".zxbox h3{margin:0 0 6px;font-size:16px}.zxhint{color:#a5b0e0;font-size:12.5px;margin:0 0 8px}",
  ".zxlist{overflow:auto;-webkit-overflow-scrolling:touch;flex:1}",
  ".zxrow{display:flex;align-items:center;gap:8px;padding:11px 8px;border-top:1px solid #2b3570;cursor:pointer;font-size:15px}",
  ".zxrow:first-child{border-top:0}.zxrow.cur{color:#27e0c6}.zxrow .zf{font-size:18px}.zxrow .zn{flex:1}",
  ".zxp{border-top:1px solid #2b3570;padding:10px 2px}.zxp:first-child{border-top:0}",
  ".zxp .zs{color:#a5b0e0;font-size:13px;margin-bottom:4px}.zxp .zt{font-size:16px;line-height:1.6}",
  ".zxp .zr{display:flex;gap:6px;margin-top:6px}.zxp .zr .btn{padding:6px 10px;font-size:12.5px;min-height:36px}",
  "#zxBack{color:#27e0c6}",
  /* the header chips and the two new chips were 31px tall, under the 40px the app aims for */
  ".hd .chip{min-height:40px;min-width:40px;display:inline-flex;align-items:center;justify-content:center}",
  "#zxChip,#zxPickChip{min-height:40px;display:inline-flex;align-items:center}"
 ].join("\n");
 var el=document.createElement("style");el.textContent=css;document.head.appendChild(el);
})();

/* ---- 1) draft autosave: what you typed comes back after the page closes ---- */
function srcEl(){return $("src")}
function draftSave(){try{var s=srcEl();if(!s)return;var q=s.value;
 if(!q||!q.trim()){localStorage.removeItem("zx_draft");return}
 st("draft",JSON.stringify({q:q,sl:($("from")||{}).value,tl:($("to")||{}).value,at:Date.now()}))}catch(e){}}
(function(){
 var s=srcEl();if(!s)return;
 s.addEventListener("input",function(){clearTimeout(window.__zxd);window.__zxd=setTimeout(draftSave,700)});
 addEventListener("pagehide",draftSave);
 addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")draftSave()});
 /* the app's own init runs after this file loads and clears the warning strip, so restore
    once the page has settled instead of at script-parse time */
 function restore(){
  try{
  var d=JSON.parse(gt("draft","null")||"null");
  if(d&&d.q&&String(d.q).trim()&&Date.now()-(d.at||0)<3*864e5&&!s.value.trim()){
   s.value=d.q;
   if(d.sl&&$("from"))$("from").value=d.sl;
   if(d.tl&&$("to"))$("to").value=d.tl;
   try{$("from").dispatchEvent(new Event("change"))}catch(e){}
   try{if(typeof setMode==="function")setMode("text")}catch(e){}
   var w=$("warn");
   if(w){w.textContent="";w.appendChild(document.createTextNode(T("استكملنا اللي كنت بتكتبه قبل ما الصفحة تقفل. ","We restored what you were typing before the page closed. ")));
    var cl=document.createElement("span");cl.className="altp";cl.textContent=T("امسحه","Clear it");
    var stopKeep=function(){};
    cl.onclick=function(){try{stopKeep()}catch(e){}s.value="";localStorage.removeItem("zx_draft");w.classList.add("hide")};
    w.appendChild(cl);w.classList.remove("hide");
    /* the app hides the warning strip from its own timers, so keep the note visible
       while the restored text is still sitting there untouched */
    try{
     var keep=function(){if(w.classList.contains("hide"))w.classList.remove("hide")};
     var mo=new MutationObserver(keep);
     mo.observe(w,{attributes:true,attributeFilter:["class"]});
     stopKeep=function(){try{mo.disconnect()}catch(e){}};
     [900,2000,3500].forEach(function(ms){setTimeout(function(){if(String(s.value).trim()===String(d.q).trim())keep();else stopKeep()},ms)});
     s.addEventListener("input",function once(){stopKeep();s.removeEventListener("input",once)});
    }catch(e){}
   }
  }
  }catch(e){}
 }
 if(document.readyState==="complete")setTimeout(restore,450);
 else addEventListener("load",function(){setTimeout(restore,450)});
})();

/* ---- 2) plan / daily quota chip ---- */
(function(){
 var hd=document.querySelector(".hd");if(!hd)return;
 var c=document.createElement("div");c.id="zxChip";c.setAttribute("role","button");c.tabIndex=0;
 hd.insertAdjacentElement("afterend",c);
 function act(){var p=$("mPlan");if(p)p.click()}
 c.onclick=act;c.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();act()}};
})();
function quota(){
 var el=$("zxChip");if(!el)return;var Z=window.ZLIC;
 if(!Z||!Z.info){el.style.display="none";return}
 el.style.display="";
 var s=Z.info(),lim=s.tier===0?40:s.tier===1?200:0;
 if(!lim){el.textContent=T("باقة "+(s.tier===3?"أعمال":"برو")+" · بلا حد يومي","Pro/Business · no daily limit");el.className="ok";return}
 var left=Math.max(0,lim-(s.today||0));
 el.textContent=left>0?T("باقي "+left+" من "+lim+" النهارده",left+" of "+lim+" left today"):T("خلص حد النهارده · يرجع بكرة","Today's limit is used up · back tomorrow");
 el.className=left>0?"":"bad";
 el.setAttribute("aria-label",el.textContent);
}
quota();[300,1200,2500,5000].forEach(function(ms){setTimeout(quota,ms)});addEventListener("load",quota);

/* ---- shared: translate one sentence / any text with the app's own engine ---- */
function trFn(){return (typeof window.tr==="function")?window.tr:null}
async function trOne(text,sl,tl){
 var f=trFn();if(!f)throw new Error("no-tr");
 var sig=new AbortController().signal;
 var r=await f(text,sl,tl,sig);
 return (r&&r.text)?String(r.text).trim():"";
}
async function trFresh(text,sl,tl){
 var sig=new AbortController().signal;
 var s=sl;if(!s||s==="auto")s=/[\u0600-\u06FF]/.test(String(text))?"ar":"en";
 try{var m=await window.mym(text,s,tl,sig);var mx=m&&m.text&&String(m.text).trim();
  if(mx&&mx.toLowerCase()!==String(text).trim().toLowerCase())return mx}catch(e){}
 try{var g=await window.gtx(text,s,tl,"gtx",sig);var gx=g&&g.text&&String(g.text).trim();
  if(gx&&gx.toLowerCase()!==String(text).trim().toLowerCase())return gx}catch(e){}
 return await trOne(text,sl,tl);
}
function sentSplit(x){return (String(x||"").match(/[^.!?؟\n]+[.!?؟]*/g)||[]).map(function(s){return s.trim()}).filter(Boolean)}
function speak(text,lang){
 try{if(!("speechSynthesis" in window))return;speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);
  var bcp=(lang||"").split("-")[0]==="ar"?"ar-EG":(lang||"en-US");
  u.lang=bcp;u.rate=1;speechSynthesis.speak(u)}catch(e){}
}

/* ---- 3) sentence by sentence: every sentence next to its translation ---- */
(function(){
 var row=document.querySelector("#out")&&$("out").parentElement?$("out").parentElement.querySelector(".row"):null;
 if(!row)return;
 var b=document.createElement("button");b.className="btn";b.id="zxSideBtn";
 b.textContent="\u21C4 "+T("جنب بعض","Side by side");b.setAttribute("aria-label",b.textContent);
 b.onclick=function(){sideOpen()};row.appendChild(b);
})();
function outText(){var o=$("out");return o&&!o.classList.contains("ph")?o.textContent:""}
function sideRows(){
 var src=($("src")||{}).value||"",res=outText();
 var ss=sentSplit(src),rs=sentSplit(res);
 if(ss.length>1&&ss.length===rs.length)return ss.map(function(s,i){return {s:s,t:rs[i]}});
 if(ss.length>1)return ss.map(function(s){return {s:s,t:""}});
 return [{s:src,t:res}];
}
function syncOut(rows){
 if(!rows.every(function(r){return r.t}))return;
 var j=rows.map(function(r){return r.t}).join(" ").trim();
 if(!j)return;
 var o=$("out");if(o){o.textContent=j;o.classList.remove("ph")}
}
async function sideOpen(){
 var rows=sideRows();
 if(!rows.length){return}
 var ov=$("zxSideOv");
 if(!ov){
  ov=document.createElement("div");ov.className="zxov";ov.id="zxSideOv";
  ov.innerHTML='<div class="zxbox" role="dialog" aria-modal="true"><h3></h3><div class="zxhint"></div><div class="zxlist" id="zxSideList"></div><div style="margin-top:8px"><button class="btn" id="zxSideClose" style="width:100%"></button></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener("click",function(e){if(e.target===ov)ov.classList.remove("on")});
 }
 ov.querySelector("h3").textContent=T("كل جملة وجنبها ترجمتها","Each sentence next to its translation");
 ov.querySelector(".zxhint").textContent=T("دوس 🔊 تسمع الجملة، وزرار «أعد ترجمة» يعيدها لوحدها.","Tap 🔊 to hear a sentence, and «Re-translate» redoes it on its own.");
 $("zxSideClose").textContent=T("اقفل","Close");
 $("zxSideClose").onclick=function(){ov.classList.remove("on")};
 ov.classList.add("on");
 var list=$("zxSideList");list.innerHTML="";
 rows.forEach(function(p,i){
  var d=document.createElement("div");d.className="zxp";d.setAttribute("data-i",String(i));
  var s1=document.createElement("div");s1.className="zs";s1.dir="auto";s1.textContent=(i+1)+". "+p.s;
  var t1=document.createElement("div");t1.className="zt";t1.dir="auto";t1.textContent=p.t||"…";
  var r1=document.createElement("div");r1.className="zr";
  var sp=document.createElement("button");sp.className="btn";sp.textContent="\uD83D\uDD0A";sp.setAttribute("aria-label",T("اسمع الجملة","Hear the sentence"));
  sp.onclick=function(){if(p.t)speak(p.t,($("to")||{}).value)};
  var re=document.createElement("button");re.className="btn";re.textContent=T("أعد ترجمة الجملة دي","Re-translate this sentence");
  var note=document.createElement("div");note.className="zxhint";note.style.display="none";note.style.margin="4px 0 0";
  re.onclick=async function(){
   var old=re.textContent;re.disabled=true;re.textContent="…";note.style.display="none";
   try{var v=await trFresh(p.s,($("from")||{}).value,($("to")||{}).value);
    if(v&&v!==p.t){p.t=v;t1.textContent=v;syncOut(rows)}
    else if(v){note.textContent=T("نفس الترجمة بالظبط.","Exactly the same translation.");note.style.display="block"}
    else throw new Error("empty");
   }catch(e){note.textContent=T("مقدرتش أعيد الترجمة دلوقتي.","Could not re-translate right now.");note.style.display="block"}
   re.disabled=false;re.textContent=old;
  };
  r1.appendChild(sp);r1.appendChild(re);
  d.appendChild(s1);d.appendChild(t1);d.appendChild(r1);d.appendChild(note);list.appendChild(d);
 });
 for(var i=0;i<rows.length;i++){
  if(rows[i].t)continue;
  var cell=document.querySelector('#zxSideList .zxp[data-i="'+i+'"] .zt');
  try{var v=await trOne(rows[i].s,($("from")||{}).value,($("to")||{}).value);if(v){rows[i].t=v;if(cell)cell.textContent=v}}
  catch(e){if(cell)cell.textContent=T("تعذر — دوس ↻","failed — tap ↻")}
  await new Promise(function(r){setTimeout(r,250)});
 }
 syncOut(rows);
}

/* ---- 4) check the meaning: translate the result back into the source language ---- */
(function(){
 var box=$("out")&&$("out").parentElement?$("out").parentElement:null;if(!box)return;
 var row=box.querySelector(".row");
 var b=document.createElement("button");b.className="btn";b.id="zxBackBtn";
 b.textContent="\u21A9 "+T("راجع المعنى","Check meaning");b.setAttribute("aria-label",b.textContent);
 if(row)row.appendChild(b);else box.appendChild(b);
 var m=document.createElement("div");m.className="meta";m.id="zxBack";m.dir="auto";box.appendChild(m);
 b.onclick=async function(){
  var o=outText();if(!o)return;
  var from=($("from")||{}).value||"auto",to=($("to")||{}).value||"en";
  var srcLang=from;
  if(!srcLang||srcLang==="auto"){var q0=(($("src")||{}).value||"");srcLang=/[\u0600-\u06FF]/.test(q0)?"ar":"en"}
  m.textContent=T("براجع…","Checking…");
  try{var v=await trOne(o,to,srcLang);m.textContent=T("الترجمة رجعت للغة الأصل: ","Back into the source language: ")+v}
  catch(e){m.textContent=T("مقدرتش أراجع دلوقتي.","Could not check right now.")}
 };
})();

/* ---- 5) searchable language picker ---- */
var ALIAS={ar:"عربي العربية arabic",en:"انجليزي إنجليزي english",fr:"فرنسي فرنساوي french",es:"اسباني إسباني spanish",de:"الماني ألماني german",it:"ايطالي إيطالي italian",tr:"تركي turkish",ru:"روسي russian",pt:"برتغالي portuguese",hi:"هندي hindi",ur:"اردو urdu",id:"اندونيسي indonesian","zh-CN":"صيني chinese",ja:"ياباني japanese",ko:"كوري korean",nl:"هولندي dutch",pl:"بولندي polish",uk:"اوكراني ukrainian",fa:"فارسي persian",he:"عبري hebrew",sv:"سويدي swedish",el:"يوناني greek",th:"تايلاندي thai",vi:"فيتنامي vietnamese",bn:"بنغالي bengali",sw:"سواحيلي swahili",fil:"فلبيني filipino",ms:"ماليزي malay",ta:"تاميل tamil",te:"تيلوجو telugu",mr:"ماراتي marathi",ro:"روماني romanian",cs:"تشيكي czech",hu:"هنغاري مجري hungarian",da:"دنماركي danish",fi:"فنلندي finnish",no:"نرويجي norwegian","zh-TW":"صيني تقليدي traditional chinese",af:"افريكانز afrikaans",am:"امهري amharic"};
var pickWhich="to";
(function(){
 var q=$("zxChip")||document.querySelector(".hd");
 var c=document.createElement("div");c.id="zxPickChip";c.setAttribute("role","button");c.tabIndex=0;
 c.textContent="\uD83C\uDF10 "+T("اختار اللغة","Pick language");
 if(q&&q.parentNode)q.parentNode.insertBefore(c,q.nextSibling);else document.querySelector(".hd").insertAdjacentElement("afterend",c);
 c.onclick=function(){pickOpen()};
 c.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();pickOpen()}};
})();
function pickRender(){
 var ov=$("zxPickOv");if(!ov)return;
 var q=(($("zxPickSearch")||{}).value||"").trim().toLowerCase();
 var cur=pickWhich==="from"?($("from")||{}).value:($("to")||{}).value;
 $("zxPkFrom").className="btn"+(pickWhich==="from"?" pri":"");
 $("zxPkTo").className="btn"+(pickWhich==="to"?" pri":"");
 var list=$("zxPickList");list.innerHTML="";
 var LANGS=allLangs();
 var items=LANGS.filter(function(l){return !q||String(l[1]).toLowerCase().indexOf(q)>=0||String(l[0]).toLowerCase().indexOf(q)>=0||(ALIAS[l[0]]||"").toLowerCase().indexOf(q)>=0});
 if(!items.length){var d=document.createElement("div");d.className="zxhint";d.textContent=T("مفيش لغة بالاسم ده.","No language with that name.");list.appendChild(d);return}
 items.forEach(function(l){
  var d=document.createElement("div");d.className="zxrow"+(l[0]===cur?" cur":"");d.setAttribute("role","button");d.tabIndex=0;
  var f=document.createElement("span");f.className="zf";f.textContent=l[2]||"";
  var n=document.createElement("span");n.className="zn";n.textContent=l[1];
  d.appendChild(f);d.appendChild(n);
  function pick(){
   var sel=pickWhich==="from"?$("from"):$("to");
   if(sel){sel.value=l[0];try{sel.dispatchEvent(new Event("change"))}catch(e){}}
   try{localStorage.setItem(pickWhich==="from"?"zfrom":"zto",l[0])}catch(e){}
   ov.classList.remove("on");
   try{if(typeof run==="function")run()}catch(e){}
  }
  d.onclick=pick;d.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();pick()}};
  list.appendChild(d);
 });
}
function pickOpen(){
 var ov=$("zxPickOv");
 if(!ov){
  ov=document.createElement("div");ov.className="zxov";ov.id="zxPickOv";
  ov.innerHTML='<div class="zxbox" role="dialog" aria-modal="true"><h3></h3><div style="display:flex;gap:6px;margin-bottom:8px"><button class="btn" id="zxPkFrom" style="flex:1"></button><button class="btn" id="zxPkTo" style="flex:1"></button></div><input id="zxPickSearch" class="gin" style="width:100%;margin-bottom:8px;background:#171e47;border:1px solid #2b3570;border-radius:12px;padding:10px;color:#f4f6ff"><div class="zxlist" id="zxPickList"></div><div style="margin-top:8px"><button class="btn" id="zxPkClose" style="width:100%"></button></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener("click",function(e){if(e.target===ov)ov.classList.remove("on")});
 }
 ov.querySelector("h3").textContent=T("اختار اللغة","Pick language");
 $("zxPkFrom").textContent=T("اللي بترجم منها","Translating from");
 $("zxPkTo").textContent=T("اللي بترجم ليها","Translating to");
 $("zxPickSearch").placeholder=T("ابحث بالاسم…","Search by name…");
 $("zxPkClose").textContent=T("اقفل","Close");
 $("zxPkClose").onclick=function(){ov.classList.remove("on")};
 $("zxPkFrom").onclick=function(){pickWhich="from";pickRender()};
 $("zxPkTo").onclick=function(){pickWhich="to";pickRender()};
 $("zxPickSearch").oninput=pickRender;$("zxPickSearch").value="";
 pickRender();ov.classList.add("on");
 setTimeout(function(){$("zxPickSearch").focus()},60);
}

/* ---- 6) auto-speak the translation after each translation (text mode) ---- */
(function(){
 var box=document.querySelector("#setMode .box");if(!box)return;
 var row=document.createElement("div");row.className="setrow";
 var lb=document.createElement("label");lb.setAttribute("for","zxAsSel");lb.textContent=T("نطق الترجمة تلقائي بعد كل ترجمة","Speak the translation after each translation");
 var sel=document.createElement("select");sel.id="zxAsSel";sel.setAttribute("aria-label",lb.textContent);
 [["off",T("مقفول","Off")],["on",T("مفتوح","On")]].forEach(function(kv){var o=document.createElement("option");o.value=kv[0];o.textContent=kv[1];sel.appendChild(o)});
 sel.value=gt("autosay","off")==="on"?"on":"off";
 sel.onchange=function(){st("autosay",sel.value==="on"?"on":"off")};
 row.appendChild(lb);row.appendChild(sel);box.appendChild(row);
})();

/* ---- 7) accessibility: labels on icon-only buttons, live region ---- */
(function(){
 [["say","speak"],["saySrc","listen"],["cpSrc","copy"],["copy","copy"],["share","share"],["img","image"],["fav","save"],["mic","mic"],["hf","hands-free"],["clr","clear"],["expand","expand"],["swap","swap"],["mPlan","plan"],["mText","text"],["mConv","conversation"],["mCam","camera"],["mSet","settings"],["ui","language"]].forEach(function(kv){
  var e=$(kv[0]);if(e&&!e.getAttribute("aria-label"))e.setAttribute("aria-label",kv[1]);
 });
 var o=$("out");if(o&&!o.getAttribute("aria-live"))o.setAttribute("aria-live","polite");
})();

/* ---- currency: "12,500 جنيه" came out as "12,500 pounds", which an English reader takes as
   British pounds. When the source says جنيه and the result is English, name the currency. ---- */
function fixEGP(txt){
 try{
  var src=($("src")||{}).value||"", to=(($("to")||{}).value||"").split("-")[0];
  if(to!=="en"||!/جنيه|ج\.م|جنيهًا|جنيهات/.test(src))return txt;
  var t=String(txt);
  t=t.replace(/(\d[\d.,]*)\s*(?:Egyptian\s+)?pounds?/gi,"$1 EGP");
  t=t.replace(/£\s*(\d[\d.,]*)/g,"EGP $1");
  return t;
 }catch(e){return txt}
}
/* ---- hook: refresh the chip and honour auto-speak on every finished translation ---- */
(function(){
 if(typeof window.run!=="function")return;
 var base=window.run;
 window.run=async function(){
  var before=outText();
  var r=await base.apply(this,arguments);
  try{quota()}catch(e){}
  try{var after=outText();
   if(after&&after!==before){
    var fx=fixEGP(after);
    if(fx!==after){var oe=$("out");if(oe)oe.textContent=fx;after=fx}
    if(gt("autosay","off")==="on")speak(after,($("to")||{}).value);
   }
  }catch(e){}
  return r;
 };
})();
addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"){try{quota()}catch(e){}}});
})();
