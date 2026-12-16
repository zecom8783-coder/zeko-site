// C2 expansion round 4: numbers/evidence language, narrative voice
window.DATA=(window.DATA||[]);
(function(){
var NEW={"C2":[
{id:"c2-25",t:"لغة الأرقام والبيانات",en:"Numbers, Data & Evidence",
v:[["roughly","تقريباً"],["per capita","للفرد"],["margin of error","هامش الخطأ"],["correlate","يرتبط إحصائياً"],["outlier","قيمة شاذة"],["trend","اتجاه عام"],["proxy","مؤشر بديل"],["magnitude","حجم/مقدار"]],
g:{t:"الأرقام بتحتاج سياق قبل الحكم",b:"<p>الرقم لوحده مش دليل: <b>Sales rose 40%</b> — من كام؟ في قد إيه؟</p><p>فرّق بين <b>correlation</b> (ارتباط) و<b>causation</b> (سببية): الاتنين بيمشوا مع بعض مش معناه إن واحد سبب التاني.</p><p class='tip'>💡 <b>per capita</b> بيحوّل الرقم لمقارنة عادلة بين بلاد أو شركات مختلفة الحجم.</p>"},
ex:[["Roughly a third of users abandoned the form.","تقريباً ثلث المستخدمين سابوا الاستمارة."],
["Spending per capita fell for the third year.","الإنفاق للفرد نزل للسنة التالتة."],
["The two figures correlate, but neither causes the other.","الرقمين مرتبطين، لكن مفيش واحد منهم سبب التاني."],
["One outlier skews the whole average.","قيمة شاذة واحدة بتحرّف المتوسط كله."]],
q:[["___ a third of users abandoned the form.",["Roughly","Per capita","Margin"],0,"roughly = تقريباً."],
["Spending ___ fell for the third year.",["per capita","per error","per proxy"],0,"per capita = للفرد."],
["Two figures that move together ___ .",["correlate","cause","proxy"],0,"correlate = يرتبط إحصائياً، مش سبب."],
["A single ___ can skew the average.",["outlier","trend","proxy"],0,"outlier = قيمة شاذة."]]},
{id:"c2-26",t:"الصوت السردي ووجهة النظر",en:"Narrative Voice & Point of View",
v:[["narrator","الراوي"],["omniscient","عليم بكل شيء (راوٍ)"],["unreliable","غير موثوق (راوٍ)"],["first-person","بضمير المتكلم"],["motif","فكرة متكررة"],["cadence","إيقاع الجملة"],["perspective","وجهة النظر"],["tense","الزمن النحوي"]],
g:{t:"مين بيحكي؟ وإزاي؟",b:"<p><b>first-person</b> (I) بيقرّب القارئ ويحدّ معرفته؛ <b>omniscient</b> بيعرف أفكار كل الشخصيات.</p><p><b>unreliable narrator</b> بيحكي بصدق من وجهة نظره، لكن الحقيقة مختلفة — والقارئ بيكتشف الفرق.</p><p class='tip'>💡 <b>motif</b> فكرة أو صورة بتتكرر لبناء المعنى؛ <b>cadence</b> إيقاع الجملة اللي بيدّي النص نبرته.</p>"},
ex:[["The novel is told in the first person by a child.","الرواية محكية بضمير المتكلم على لسان طفل."],
["An omniscient narrator knows what every character hides.","الراوي العليم بيعرف اللي كل شخصية بتخفيه."],
["The unreliable narrator never lies outright.","الراوي غير الموثوق ما بيكدبش صريح أبداً."],
["Rain returns as a motif in every chapter.","المطر بيرجع كفكرة متكررة في كل فصل."]],
q:[["A narrator who knows every character's thoughts is ___.",["omniscient","unreliable","first-person"],0,"omniscient = عليم بكل شيء."],
["A narrator who tells it in \"I\" writes in the ___ .",["first person","third person","second person"],0,"first-person = بضمير المتكلم."],
["A recurring image that builds meaning is a ___.",["motif","tense","cadence"],0,"motif = فكرة/صورة متكررة."],
["An ___ narrator's account differs from the truth.",["unreliable","omniscient","objective"],0,"unreliable = غير موثوق."]]}
]};
window.DLG=window.DLG||{};
window.DATA.forEach(function(l){(NEW[l.id]||[]).forEach(function(n){if(l.lessons.some(function(x){return x.id===n.id}))return;if(n.ex&&n.g&&!n.g.ex){n.g.ex=n.ex;delete n.ex}n.vid=[];l.lessons.push(n)})});
})();
