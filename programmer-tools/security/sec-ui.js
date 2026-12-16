(function(){
"use strict";
function el(t,a,c){const e=document.createElement(t);if(a)for(const k in a){if(k==="class")e.className=a[k];else e.setAttribute(k,a[k])}(c||[]).forEach(x=>e.append(x));return e}
function init(){
 const id=document.body.dataset.tool;const tool=SEC_TOOLS.find(t=>t.id===id);const host=document.getElementById("tool");
 if(!tool){host.textContent="الأداة غير موجودة";return}
 const form=el("form",{class:"tf",autocomplete:"off"});const fields={};
 tool.inputs.forEach(i=>{const lab=el("label",{for:"f_"+i.id},[i.label]);let f;
  if(i.t==="ta"){f=el("textarea",{id:"f_"+i.id,rows:"6",spellcheck:"false",dir:"auto"});f.value=i.def||""}
  else if(i.t==="sl"){f=el("select",{id:"f_"+i.id});i.opts.forEach(o=>{const op=el("option",{value:o},[o]);f.append(op)});f.value=i.def}
  else if(i.t==="nm"){f=el("input",{id:"f_"+i.id,type:"number",inputmode:"numeric"});f.value=i.def}
  else{f=el("input",{id:"f_"+i.id,type:"text",spellcheck:"false",dir:"auto",autocapitalize:"off"});f.value=i.def||""}
  fields[i.id]=f;form.append(el("div",{class:"fg"},[lab,f]))});
 const run=el("button",{type:"submit",class:"go",id:"run"},["شغّل"]);const clr=el("button",{type:"button",class:"sec",id:"clr"},["مسح"]);
 form.append(el("div",{class:"btns"},[run,clr]));
 const out=el("pre",{id:"out",class:"out",dir:"auto","aria-live":"polite"});const cp=el("button",{type:"button",class:"sec",id:"cp"},["نسخ النتيجة"]);const st=el("div",{id:"st",class:"st","aria-live":"polite"});
 host.append(form,st,out,cp);
 async function go(e){if(e)e.preventDefault();const v={};for(const k in fields)v[k]=fields[k].value;st.textContent="";out.className="out";run.disabled=true;
  try{const r=await tool.run(v);out.textContent=String(r);st.textContent="تم"}catch(err){out.className="out err";out.textContent="خطأ: "+(err&&err.message?err.message:String(err));st.textContent="فشل"}finally{run.disabled=false}}
 form.addEventListener("submit",go);
 form.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){go(e)}});
 clr.onclick=()=>{for(const i of tool.inputs){fields[i.id].value=i.t==="sl"?i.def:""}out.textContent="";st.textContent=""};
 cp.onclick=async()=>{try{await navigator.clipboard.writeText(out.textContent);cp.textContent="اتنسخ ✓"}catch(e){const r=document.createRange();r.selectNodeContents(out);const s=getSelection();s.removeAllRanges();s.addRange(r);cp.textContent="حدد النص وانسخه"}setTimeout(()=>cp.textContent="نسخ النتيجة",1800)};
}
function idx(){
 const q=document.getElementById("q"),grid=document.getElementById("grid"),cnt=document.getElementById("count");const cards=[...grid.querySelectorAll(".card")];let cat="";
 const norm=t=>t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
 cards.forEach(c=>c._t=norm(c.textContent+" "+c.dataset.k));
 function f(){const v=norm(q.value.trim());let n=0;cards.forEach(c=>{const ok=v.split(/\s+/).every(w=>c._t.includes(w))&&(!cat||c.dataset.cat===cat);c.style.display=ok?"":"none";if(ok)n++});cnt.textContent=n+" أداة";}
 q.oninput=f;document.querySelectorAll(".cats span").forEach(s=>s.onclick=()=>{cat=s.dataset.c;document.querySelectorAll(".cats span").forEach(x=>x.classList.remove("on"));s.classList.add("on");f()});f();
}
document.addEventListener("DOMContentLoaded",()=>{document.body.dataset.tool?init():idx()});
})();
