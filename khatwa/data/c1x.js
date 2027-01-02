// C1 expansion: describing charts and trends, chairing meetings
window.DATA=(window.DATA||[]);
(function(){
var NEW={"C1":[
{id:"c1-20",t:"وصف الرسوم والاتجاهات",en:"Describing Charts & Trends",
v:[["plateau","يثبت عند مستوى"],["surge","يقفز بقوة"],["dip","ينخفض قليلاً"],["fluctuate","يتقلب"],["gradual","تدريجي"],["sharp","حاد"],["peak","القمة"],["bottom out","يوصل لأقل مستوى ويستقر"]],
g:{t:"الفعل + الظرف هو وصف الرسم",b:"<p>الاتجاه: <b>rise, fall, level off, bottom out</b>؛ والسرعة: <b>sharply, gradually, steadily</b>.</p><p>مثال كامل: <b>Sales surged in March, then plateaued before dipping slightly in June.</b></p><p class='tip'>💡 في التقارير قل <b>rose sharply</b> بدل very very big rise — دقة وإيجاز.</p>"},
ex:[["Sales surged in March, then plateaued.","المبيعات قفزت في مارس، وبعدها ثبتت."],
["Costs dipped slightly before recovering.","التكاليف نزلت شوية وبعدها استعادت مستواها."],
["Prices fluctuated all year without a clear trend.","الأسعار اتقلبت طول السنة من غير اتجاه واضح."],
["The market bottomed out in the third quarter.","السوق وصل لأقل مستوى في الربع التالت وبدأ يستقر."]],
q:[["Sales ___ in March and then stayed flat.",["surged","dipped","bottomed out"],0,"surge = يقفز بقوة."],
["Costs ___ slightly before recovering.",["dipped","peaked","fluctuated"],0,"dip = انخفاض بسيط."],
["To ___ means to stay at the same level.",["plateau","surge","peak"],0,"plateau = يثبت عند مستوى."],
["The market ___ out in the third quarter.",["bottomed","topped","leveled"],0,"bottom out = يوصل لأقل مستوى."]]},
{id:"c1-21",t:"إدارة الاجتماعات والمشاركة",en:"Meetings & Chairing",
v:[["agenda","جدول الأعمال"],["minutes","محضر الاجتماع"],["chair","يرأس"],["circulate","يعمّم/يوزّع"],["action item","مهمة تنفيذية"],["adjourn","يرفع الجلسة"],["recap","تلخيص سريع"],["park","يؤجل موضوعاً لمناقشته لاحقاً"]],
g:{t:"اجتماع منظم = أجندة وقرارات ومهام",b:"<p>الافتتاح: <b>Let's run through the agenda.</b> التأجيل: <b>Let's park that and come back to it.</b></p><p>الإغلاق: <b>To recap, we agreed X and Y; Z is an action item for Sara.</b></p><p class='tip'>💡 <b>minutes</b> = المحضر المكتوب؛ <b>action item</b> = مهمة محددة بمسؤول وموعد.</p>"},
ex:[["Let's run through the agenda quickly.","خلينا نمر على جدول الأعمال بسرعة."],
["I'll circulate the minutes this afternoon.","هعمّم المحضر بعد الظهر."],
["Let's park that point and return to it later.","خلينا نأجّل النقطة دي ونرجع لها بعدين."],
["To recap: two decisions and one action item.","تلخيصاً: قرارين ومهمة تنفيذية واحدة."]],
q:[["The list of topics for a meeting is the ___.",["agenda","minutes","recap"],0,"agenda = جدول الأعمال."],
["The written record of a meeting is the ___.",["minutes","agenda","action item"],0,"minutes = المحضر."],
["To ___ a topic is to postpone it.",["park","circulate","adjourn"],0,"park = يؤجل لمناقشة لاحقة."],
["A task with an owner and a date is an ___.",["action item","agenda","recap"],0,"action item = مهمة تنفيذية."]]}
]};
window.DLG=window.DLG||{};
window.DATA.forEach(function(l){(NEW[l.id]||[]).forEach(function(n){if(l.lessons.some(function(x){return x.id===n.id}))return;if(n.ex&&n.g&&!n.g.ex){n.g.ex=n.ex;delete n.ex}n.vid=[];l.lessons.push(n)})});
})();
