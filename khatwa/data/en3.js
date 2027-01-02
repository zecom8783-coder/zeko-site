// English UI coverage round 5: quiz intro, mixed review, listening challenge, speed reading, shadowing, sentence builder, counters
window.ENMAP=Object.assign(window.ENMAP||{},{
"٨ أسئلة. تحتاج ٧٠٪ لإكمال الدرس وإضافة كلماته لمراجعتك اليومية.":"8 questions. You need 70% to complete the lesson and add its words to your daily review.",
"10 أسئلة عشوائية من كل حاجة اتعلمتها: تصحيح أخطاء، ترجمة، عائلات كلمات، وتعبيرات. مش اختبار مستوى رسمي، ده تشيك سريع على اللي في دماغك.":"10 random questions on everything you have learned: error correction, translation, word families and idioms. It is not an official level test, just a quick check on what you remember.",
"10 جمل مسموعة، كل واحدة عندك 12 ثانية تختار معناها العربي. التحدي في السرعة، مش في الصعوبة.":"10 spoken sentences. You have 12 seconds each to pick the Arabic meaning. The challenge is speed, not difficulty.",
"اقرأ النص في سرعتك الطبيعية، واضغط \"خلصت\" لما توصل لآخره. بنحسب كلمة في الدقيقة. النص من مستوى C2.":"Read the text at your natural speed and press \"Done\" when you reach the end. We count words per minute. The text is C2 level.",
"🔄 نص تاني":"🔄 Another text",
"متوسط":"Average",
"أرقام، سنوات، فلوس، وقت، تواريخ، وأرقام تليفون. دي أكتر حاجة بتتلخبط في السماع.":"numbers, years, money, time, dates and phone numbers. These are the things people mix up most when listening.",
"🎯 اختبر نفسك (٨ أسئلة)":"🎯 Test yourself (8 questions)","🎯 اختبر نفسك (١٠ أسئلة)":"🎯 Test yourself (10 questions)","🎧 اختبر نفسك (١٠ أسئلة)":"🎧 Test yourself (10 questions)"
});
window.ENRULES=(window.ENRULES||[]).concat([
["^(\\d+) جملة • (.+?) و (.+)$","$1 lines • $2 and $3"],
["^(\\d+) عبارات • (.+)$","$1 phrases • $2"],
["^(\\d+) تركيبة • (.+)$","$1 collocations • $2"],
["^(\\d+) عنصر مسموع: أرقام، سنوات، فلوس، وقت، تواريخ، وأرقام تليفون\\. دي أكتر حاجة بتتلخبط في السماع\\.$","$1 audio items: numbers, years, money, time, dates and phone numbers. These are the things people mix up most when listening."],
["^(\\d+) درس$","$1 lessons"],
["^اقرأ النص في سرعتك الطبيعية، واضغط \"خلصت\" لما توصل لآخره\. بنحسب كلمة في الدقيقة\. النص من مستوى (\\S+)\.$","Read the text at your natural speed and press \"Done\" when you reach the end. We count words per minute. The text is $1 level."],
["^(\\d+) جملة متاحة من محادثات التطبيق\\.$","$1 sentences available from the app conversations."],
["^🎯 Test yourself \\((\\S+) questions\\)$","🎯 Test yourself ($1 questions)"],
["^(\\d+) audio items: أرقام، سنوات، فلوس، وقت، تواريخ، وأرقام تليفون\\. دي أكتر حاجة بتتلخبط في السماع\\.$","$1 audio items: numbers, years, money, time, dates and phone numbers. These are the things people mix up most when listening."],
["^رتّب الكلمات الإنجليزية لتكوين الجملة الصحيحة\\. بنيت حتى الآن (\\d+) جملة\\.$","Put the English words in order to form the correct sentence. Sentences built so far: $1."],
["^استمع للجملة ببطء ثم بسرعتها العادية، وردّدها بصوتك بنفس الإيقاع\\. بعدها قيّم نفسك بصدق\\. ١٠ جمل في كل جولة\\. \\(إجمالي الجمل المرددة: (\\d+)\\)$","Listen to the sentence slowly, then at normal speed, and repeat it aloud with the same rhythm. Then rate yourself honestly. 10 sentences per round. (Total sentences repeated: $1)"],
["^(\\d+) نقطة$","$1 points"]
].map(function(r){return [new RegExp(r[0]),r[1]]}));
