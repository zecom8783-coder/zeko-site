// C2 expansion round 2: diplomatic negotiation language, academic argument structure
window.DATA=(window.DATA||[]);
(function(){
var NEW={"C2":[
{id:"c2-21",t:"اللغة الدبلوماسية والتفاوض",en:"Diplomatic Language & Negotiation",
v:[["leverage","نفوذ/ورقة ضغط"],["concession","تنازل"],["stipulation","شرط صريح"],["proviso","تحفظ شرطي"],["deadlock","طريق مسدود"],["brinkmanship","اللعب على حافة الهاوية"],["reciprocity","تبادل المنفعة"],["goodwill","حسن النية"]],
g:{t:"التفاوض بلغة تحفظ الوجه",b:"<p>الدبلوماسي لا يقول <b>You must</b> بل <b>We would need you to consider</b>.</p><p>التنازل يُقدَّم مشروطاً: <b>We could accept X, provided that Y</b>.</p><p class='tip'>💡 <b>proviso</b> و<b>stipulation</b> شرطان في نص اتفاق؛ <b>reciprocity</b> يعني كل طرف ياخد مقابل.</p>"},
ex:[["We could accept the terms, provided that payment is staged.","نقدر نقبل الشروط، بشرط إن الدفع يبقى على مراحل."],
["Both sides reached a deadlock over inspection rights.","الطرفان وصلوا لطريق مسدود حول حقوق التفتيش."],
["The offer carries a proviso: the price holds for thirty days.","العرض فيه تحفظ: السعر ثابت تلاتين يوم."],
["Reciprocity matters; we won't concede without a matching step.","التبادل مهم؛ مش هنتنازل من غير خطوة مقابل."]],
q:[["Both sides reached a ___ over inspection rights.",["deadlock","goodwill","leverage"],0,"deadlock = طريق مسدود."],
["We could accept, ___ that payment is staged.",["provided","whereas","albeit"],0,"provided that = بشرط إن."],
["A ___ is a condition written into an agreement.",["stipulation","concession","reciprocity"],0,"stipulation = شرط صريح في الاتفاق."],
["___ means each side gives something in return.",["Reciprocity","Brinkmanship","Deadlock"],0,"reciprocity = تبادل المنفعة."]]},
{id:"c2-22",t:"الكتابة الأكاديمية: الحجة والبنية",en:"Academic Writing: Argument & Structure",
v:[["thesis","الأطروحة/الفكرة المركزية"],["premise","المقدمة المنطقية"],["refute","يدحض"],["concede","يسلّم بصحة نقطة"],["juxtapose","يقابل بين"],["qualify","يقيّد الحكم"],["extrapolate","يستنتج بتعميم"],["delineate","يرسم حدود الفكرة"]],
g:{t:"حجة أكاديمية متماسكة",b:"<p>كل فقرة: <b>claim</b> ثم <b>evidence</b> ثم <b>interpretation</b>. الادعاء بدون دليل رأي.</p><p>القارئ الجيد يُسلّم بنقطة الخصم (<b>concede</b>) ثم يردّ (<b>refute</b>).</p><p class='tip'>💡 <b>qualify</b> يعني تحدد حدود حكمك: mostly, in most cases, under these conditions — مش تضعيف، ده دقة.</p>"},
ex:[["The thesis is bold, but the premises are unexamined.","الأطروحة جريئة، لكن مقدماتها غير مفحوصة."],
["She concedes the cost, then refutes the assumption behind it.","تسلّم بالتكلفة، ثم تدحض الافتراض اللي وراها."],
["The author juxtaposes two studies to expose the contradiction.","المؤلف يقابل بين دراستين لكشف التناقض."],
["I would qualify that claim: it holds for large firms only.","هقيّد الحكم: ده صحيح للشركات الكبيرة بس."]],
q:[["She ___ the cost, then refutes the assumption behind it.",["concedes","extrapolates","delineates"],0,"concede = يسلّم بنقطة صحيحة للخصم."],
["To ___ a claim is to show it is false.",["refute","qualify","juxtapose"],0,"refute = يدحض."],
["___ two studies means placing them side by side.",["Juxtaposing","Extrapolating","Conceding"],0,"juxtapose = يقابل بين."],
["To ___ a claim is to state its limits.",["qualify","refute","delineate"],0,"qualify = يحدد حدود الحكم."]]}
]};
window.DLG=window.DLG||{};
window.DATA.forEach(function(l){(NEW[l.id]||[]).forEach(function(n){if(l.lessons.some(function(x){return x.id===n.id}))return;if(n.ex&&n.g&&!n.g.ex){n.g.ex=n.ex;delete n.ex}n.vid=[];l.lessons.push(n)})});
})();
