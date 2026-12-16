const $=id=>document.getElementById(id);const VER="2.97.0";
const S={ar:{tag:"ترجمة فورية لأي مكان في العالم",ph:"اكتب أو الصق النص هنا…",out:"الترجمة هتظهر هنا",mic:"تكلّم",stop:"إيقاف",clear:"مسح",speak:"انطق",copy:"نسخ",copied:"اتنسخ ✓",share:"مشاركة",recent:"آخر ترجماتك (على موبايلك بس)",none:"لسه مفيش ترجمات.",copyNone:"مفيش ترجمة تتنسخ لسه.",auto:"اكتشاف تلقائي",det:"اللغة المكتشفة: ",off:"مفيش نت. اتأكد من الاتصال وجرّب تاني.",slow:"الخدمة مشغولة أو بطيئة. بحاول تاني…",fail:"الترجمة مقدرتش تخلص دلوقتي. جرّب تاني بعد لحظات.",novoice:"مفيش صوت متسطب للغة دي على جهازك، الترجمة نص بس.",nomic:"المتصفح ده مفيهوش تعرف على الصوت. افتح الصفحة في Chrome.",pbx:"من القاموس الفوري",ttserr:"النطق مش متاح دلوقتي.",same:"الترجمة طلعت نفس النص. جرب صياغة تانية.",busy:"الخدمة مشغولة شوية. استنى لحظة وجرب تاني.",nospeech:"مسمعناش صوتك. جرب تاني.",micerr:"المايك مش شغال. جرب الكتابة.",retry:"حاول تاني",camNet:"تحميل قارئ النص محتاج نت أول مرة.",copyfail:"مقدرناش نسخ.",micdeny:"المايك مرفوض. اسمح بيه من إعدادات المتصفح.",ms:"مللي ثانية",ui:"EN",mText:"نص",mConv:"محادثة",convHelp:"اختار لغتك من فوق (من) ولغة الشخص التاني (إلى). دوس على زرار اللي هيتكلم، واتكلم، والترجمة بتتقال بصوت عالي.",me:"أنا",them:"هو",listening:"بسمع…",translating:"بترجم…",heard:"سمعت: ",tone:"النبرة",tStd:"آلي",tFormal:"رسمي",tCasual:"عادي",alt:"ترجمات بديلة:",toneBetaAr:"العامية المصرية تجريبية وبتغطي كلمات شائعة بس.",toneNo:"النبرة مش متاحة للغة دي في خدمات الترجمة المجانية.",autoSay:"نطق تلقائي",copyChat:"نسخ الحوار",shareChat:"مشاركة",clearChat:"مسح",chatEmpty:"الحوار فاضي لسه.",trLabel:"الترجمة",saved:"المحفوظات",phrasesTitle:"عبارات جاهزة",searchPh:"ابحث في السجل…",copyAll:"نسخ الكل",star:"احفظ",unstar:"اتحفظت ✓",noSaved:"مفيش عبارات محفوظة.",catGreet:"تحيات",catEmerg:"طوارئ",catFood:"أكل",catDir:"اتجاهات",catTravel:"سفر",mCam:"كاميرا",camPick:"صوّر أو ارفع صورة",camOcr:"بيقرأ النص…",camLoad:"بيحمّل قارئ النص…",camOcrFail:"مقدرتش أقرا نص واضح. جرب صورة أوضح وأقرب.",camNote:"القراءة على موبايلك، وأول مرة لكل لغة بتحمّل بياناتها. أحسن نتيجة مع النص المطبوع مش الخط اليدوي.",mSet:"إعدادات",mPlan:"خطتي",saySrc:"اسمع",upd:"فيه نسخة أحدث جاهزة.",updNow:"حدّث دلوقتي",rmHide:"إخفاء النطق",rmShow:"إظهار النطق",expand:"وسّع",shrink:"صغّر",csend:"ترجم",ctype:"اكتب رسالة…",phrSearch:"ابحث في العبارات…",setTheme:"المظهر",thD:"داكن",thL:"فاتح",setFs:"حجم الخط",fsS:"صغير",fsM:"عادي",fsL:"كبير",fsXL:"أكبر",setRate:"سرعة الصوت",setVoice:"صوت اللغة المختارة",voiceAuto:"تلقائي (الأفضل)",svcTitle:"حالة خدمات الترجمة المجانية",svcTest:"افحص الخدمات",svcTesting:"بفحص الخدمات…",svcOK:"شغالة",svcDown:"مش شغالة دلوقتي",svcUp:"النت مش واصل للخدمة، أو الخدمة واقفة مؤقتاً",dataTitle:"بياناتك على الموبايل ده",clrHist:"مسح السجل",clrFavs:"مسح المحفوظات",clrAll:"مسح كل حاجة",clrDone:"اتمسحت ✓",clrSure:"متأكد؟ ده هيمسح السجل والمحفوظات والإعدادات من على الموبايل ده."},
en:{tag:"Instant translation, anywhere in the world",ph:"Type or paste text here…",out:"Translation appears here",mic:"Speak",stop:"Stop",clear:"Clear",speak:"Speak",copy:"Copy",copied:"Copied ✓",share:"Share",recent:"Recent translations (on this phone only)",none:"No translations yet.",copyNone:"Nothing to copy yet.",auto:"Detect language",det:"Detected: ",off:"You are offline. Check your connection and try again.",slow:"The service is busy or slow. Retrying…",fail:"Could not finish the translation right now. Please try again in a moment.",novoice:"No voice installed for this language on your device. Text only.",nomic:"This browser has no speech recognition. Open the page in Chrome.",pbx:"instant phrasebook",ttserr:"Speech unavailable right now.",same:"Translation matches the input. Try rephrasing.",busy:"The service is busy. Try again in a moment.",nospeech:"No speech heard. Try again.",micerr:"Mic unavailable. Type instead.",retry:"Retry",camNet:"Loading the reader needs internet the first time.",copyfail:"Copy failed.",micdeny:"Microphone blocked. Allow it in the browser settings.",ms:"ms",ui:"ع",mText:"Text",mConv:"Conversation",convHelp:"Pick your language above (from) and the other person's (to). Tap the button of whoever is speaking; the translation is spoken aloud.",me:"Me",them:"Them",listening:"Listening…",translating:"Translating…",heard:"Heard: ",tone:"Tone",tStd:"Auto",tFormal:"Formal",tCasual:"Casual",alt:"Alternatives:",toneBetaAr:"Egyptian casual is beta and covers common words only.",toneNo:"Tone is not available for this language in free translation services.",autoSay:"Auto-speak",copyChat:"Copy chat",shareChat:"Share",clearChat:"Clear",chatEmpty:"The conversation is empty.",trLabel:"Translation",saved:"Saved",phrasesTitle:"Ready phrases",searchPh:"Search history…",copyAll:"Copy all",star:"Save",unstar:"Saved ✓",noSaved:"No saved phrases.",catGreet:"Greetings",catEmerg:"Emergency",catFood:"Food",catDir:"Directions",catTravel:"Travel",mCam:"Camera",camPick:"Take or upload a photo",camOcr:"Reading text…",camLoad:"Loading the reader…",camOcrFail:"Could not read clear text. Try a closer, sharper photo.",camNote:"Reading happens on your phone; first use per language downloads its data. Best with printed text, not handwriting.",mSet:"Settings",mPlan:"Plan",saySrc:"Listen",upd:"A newer version is ready.",updNow:"Update now",rmHide:"Hide transliteration",rmShow:"Show transliteration",expand:"Expand",shrink:"Shrink",csend:"Translate",ctype:"Type a message…",phrSearch:"Search phrases…",setTheme:"Theme",thD:"Dark",thL:"Light",setFs:"Font size",fsS:"Small",fsM:"Normal",fsL:"Large",fsXL:"Largest",setRate:"Speech speed",setVoice:"Voice for the selected language",voiceAuto:"Auto (best)",svcTitle:"Free translation services status",svcTest:"Test services",svcTesting:"Testing services…",svcOK:"working",svcDown:"down right now",svcUp:"The service is unreachable or temporarily down",dataTitle:"Your data on this phone",clrHist:"Clear history",clrFavs:"Clear saved",clrAll:"Erase everything",clrDone:"Cleared ✓",clrSure:"Sure? This erases history, saved phrases and settings from this phone."}};
Object.assign(S.ar,{glossTitle:"قاموسك الشخصي (أسماء وأماكن وكلمات متترجمش غلط)",gA:"الكلمة أو الاسم",gB:"الترجمة اللي عايزها",gAdd:"＋ ضيف",gEmpty:"لسه مفيش كلمات. ضيف أسماء الشغل أو الأماكن اللي مش عايزها تتترجم غلط.",bkTitle:"نسخة احتياطية من بياناتك",bkOut:"صدّر نسخة",bkIn:"استورد نسخة",bkBad:"الملف مش نسخة زيكو صحيحة.",bkOk:"تم الاستيراد · عناصر:",asImg:"صورة",chars:"حرف",words:"كلمة",willSplit:"هيتقسم لأجزاء تلقائي",imgErr:"مقدرتش أعمل الصورة.",ver:"الإصدار",glossHint:"دوس على كلمة عشان توقفها أو تشغلها."});
Object.assign(S.en,{glossTitle:"Your glossary (names and words to keep)",gA:"Word or name",gB:"Preferred translation",gAdd:"＋ Add",gEmpty:"No terms yet. Add names, places or brand words you do not want mistranslated.",bkTitle:"Backup of your data",bkOut:"Export",bkIn:"Import",bkBad:"That file is not a valid Zeko backup.",bkOk:"Imported · items:",asImg:"Image",chars:"chars",words:"words",willSplit:"will be split automatically",imgErr:"Could not build the image.",ver:"Version",glossHint:"Tap a term to switch it off or on."});
Object.assign(S.ar,{undo:"تراجع",all:"الكل",statTitle:"إحصائيات الخدمات (أرقام حقيقية من جهازك)",statClr:"صفّر الإحصائيات",statNone:"لسه مفيش ترجمات متسجلة.",conf:"اتفاق المحرّكين:",confOn:"شهادة الثقة: شغالة",confOff:"شهادة الثقة: مقفولة",clrHistOk:"اتمسح السجل.",clrFavsOk:"اتمسحت المحفوظات.",clrChatOk:"اتمسح الحوار.",pin:"تثبيت",unpin:"إلغاء التثبيت",confLow:"الترجمة دي مش دقيقة، جرّب صياغة أبسط.",stCache:"من الكاش",stOffline:"بدون نت",stTotal:"إجمالي الترجمة"});
Object.assign(S.en,{undo:"Undo",all:"All",statTitle:"Service stats (real numbers from this device)",statClr:"Reset stats",statNone:"No translations recorded yet.",conf:"Engine agreement:",confOn:"Confidence badge: on",confOff:"Confidence badge: off",clrHistOk:"History cleared.",clrFavsOk:"Saved items cleared.",clrChatOk:"Conversation cleared.",pin:"Pin",unpin:"Unpin",confLow:"This one may not be accurate. Try simpler wording.",stCache:"cache",stOffline:"offline",stTotal:"Translations"});
Object.assign(S.ar,{handsFree:"سماع متواصل",hfOn:"السماع المتواصل شغال. اتكلم عادي، هيسجّل لوحده.",hfStop:"اتوقف",thA:"تلقائي (حسب النظام)",inst:"ثبّت التطبيق على الشاشة",installed:"التطبيق متثبت ✓",instNo:"التثبيت مش متاح في المتصفح ده. من قائمة المتصفح: إضافة للشاشة الرئيسية."});
Object.assign(S.en,{handsFree:"Hands-free",hfOn:"Hands-free is on. Just talk, it keeps listening.",hfStop:"Stopped",thA:"Auto (system)",inst:"Install app on screen",installed:"App is installed ✓",instNo:"Install is not available in this browser. Use the browser menu: Add to Home screen."});
Object.assign(S.ar,{swapQ:"النص شكله في اللغة التانية — اقلب اللغتين؟",camEdit:"راجع النص اللي اتقرأ، عدّله لو محتاج، وبعدين دوس ترجم.",camGo:"ترجم النص ده",camRot:"لف الصورة",camAuto:"لغة الصورة: تلقائي",ctxTxt:"ملف TXT",ctxSrt:"ملف SRT",keysTitle:"اختصارات الكيبورد",kTrans:"ترجم فوراً",kSpeak:"انطق الترجمة",kCopy:"انسخ الترجمة",kModes:"تبديل الأوضاع (نص/محادثة/كاميرا/إعدادات)",kEsc:"وقف السماع / اقفل التنبيه",kHelp:"لوحة الاختصارات",dlOk:"الملف نزل.",dlEmpty:"مفيش حوار تتصدره."});
Object.assign(S.en,{swapQ:"The text looks like the other language — swap?",camEdit:"Check the text it read, edit if needed, then translate.",camGo:"Translate this text",camRot:"Rotate image",camAuto:"Image language: auto",ctxTxt:"TXT file",ctxSrt:"SRT file",keysTitle:"Keyboard shortcuts",kTrans:"Translate now",kSpeak:"Speak the translation",kCopy:"Copy the translation",kModes:"Switch modes (text/conversation/camera/settings)",kEsc:"Stop listening / dismiss",kHelp:"Shortcut sheet",dlOk:"File downloaded.",dlEmpty:"Nothing to export yet."});
Object.assign(S.ar,{sents:"جملة",readT:"قراءة",sayT:"نطق",diagTitle:"تشخيص التطبيق",diagRun:"افحص",diagStore:"مساحة البيانات",diagCache:"كاش الترجمة",diagItems:"مدخل",diagTrans:"ترجمات متسجلة",diagSw:"تحديثات التطبيق",diagOn:"شغال",diagIdle:"جاهز",diagOff:"مش مدعوم",cacheClr:"امسح الكاش بس",cacheClrOk:"اتمسح الكاش. الترجمة هتبقى أبطأ أول مرة."});
Object.assign(S.en,{sents:"sentences",readT:"read",sayT:"speak",diagTitle:"App diagnostics",diagRun:"Check",diagStore:"Data size",diagCache:"Translation cache",diagItems:"entries",diagTrans:"Recorded translations",diagSw:"App updates",diagOn:"active",diagIdle:"ready",diagOff:"not supported",cacheClr:"Clear cache only",cacheClrOk:"Cache cleared. First translations will be slower."});
let L=localStorage.getItem("zui")||"ar";const t=k=>S[L][k];
function applyUI(){document.documentElement.lang=L;document.documentElement.dir=L==="ar"?"rtl":"ltr";$("tag").textContent=t("tag");$("src").placeholder=t("ph");if($("out").classList.contains("ph"))$("out").textContent=t("out");$("ui").textContent=t("ui");document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$("mic").lastElementChild.textContent=recOn?t("stop"):t("mic");fillSel();renderHist();$("priv").style.direction=L==="ar"?"rtl":"ltr";$("priv").textContent=L==="ar"?"النص بيتبعت لخدمات ترجمة مجانية (Google وMyMemory) عشان يترجم، والصوت بيتعالج بخدمة التعرف على الصوت اللي في المتصفح. مفيش حساب ولا تخزين على سيرفر.":"Text is sent to free translation services (Google and MyMemory) to translate it, and speech is processed by the browser's speech recognition. No account, nothing stored on a server.";fillTone();refreshOpts();renderSaved();renderPhr();renderGloss();updCnt();renderPairs();if($("hsearch"))$("hsearch").placeholder=t("searchPh");if($("psearch"))$("psearch").placeholder=t("phrSearch")}
const from=$("from"),to=$("to");
function fillSel(){const f=from.value||localStorage.getItem("zfrom")||"auto",o=to.value||localStorage.getItem("zto")||"en";const mk=(sel,auto)=>{sel.innerHTML="";if(auto){const a=document.createElement("option");a.value="auto";a.textContent="✨ "+t("auto");sel.appendChild(a)}LANGS.forEach(l=>{const op=document.createElement("option");op.value=l[0];op.textContent=l[2]+" "+l[1];sel.appendChild(op)})};mk(from,true);mk(to,false);from.value=f;to.value=o}
let recOn=false;
const bcp=c=>{const v=localStorage.getItem("zloc_"+c);if(v)return v;const l=LANGS.find(x=>x[0]===c);return l?l[3]:"en-US"};
let tone=localStorage.getItem("ztone")||"std";
const ENC=[["won't","will not"],["can't","cannot"],["don't","do not"],["doesn't","does not"],["didn't","did not"],["isn't","is not"],["aren't","are not"],["wasn't","was not"],["weren't","were not"],["i'm","I am"],["you're","you are"],["we're","we are"],["they're","they are"],["it's","it is"],["that's","that is"],["there's","there is"],["what's","what is"],["i've","I have"],["we've","we have"],["you've","you have"],["i'll","I will"],["you'll","you will"],["we'll","we will"],["let's","let us"],["gonna","going to"],["wanna","want to"],["gotta","have to"]];
const ENCAS=[["do not","don't"],["does not","doesn't"],["did not","didn't"],["cannot","can't"],["can not","can't"],["will not","won't"],["is not","isn't"],["are not","aren't"],["was not","wasn't"],["were not","weren't"],["I am","I'm"],["you are","you're"],["we are","we're"],["they are","they're"],["it is","it's"],["that is","that's"],["there is","there's"],["what is","what's"],["I have","I've"],["I will","I'll"],["let us","let's"],["I would","I'd"],["you would","you'd"],["he is","he's"],["she is","she's"],["we have","we've"],["they have","they've"],["could not","couldn't"],["would not","wouldn't"],["should not","shouldn't"],["must not","mustn't"],["it will","it'll"],["we will","we'll"],["you have","you've"],["here is","here's"],["who is","who's"]];
const ARC=[["ماذا تفعل","بتعمل إيه"],["ماذا حدث","إيه اللي حصل"],["لا أعرف","مش عارف"],["لا أستطيع","مش أقدر"],["هل يمكنك","ممكن"],["كم السعر","بكام"],["من فضلك","لو سمحت"],["غداً","بكرة"],["أمس","إمبارح"],["اليوم","النهارده"],["جميل","حلو"],["سيئ","وحش"],["أسف","متأسف"],["انتظر","استنى"],["شيء","حاجة"],["حسناً","تمام"],["صديق","صاحب"],["طعام","أكل"],["ماء","مية"],["منزل","بيت"],["سيارة","عربية"],["يوجد","فيه"],["ماذا","إيه"],["لماذا","ليه"],["كيف","إزاي"],["أين","فين"],["متى","إمتى"],["الآن","دلوقتي"],["أريد","عايز"],["أستطيع","أقدر"],["الذي","اللي"],["التي","اللي"],["هذا","ده"],["هذه","دي"],["أيضاً","كمان"],["فقط","بس"],["قليلاً","شوية"],["كثيراً","كتير"],["نعم","أيوه"],["جداً","قوي"],["جيد","كويس"],["صباح الخير","صباح الفل"],["مساء الخير","مساء الفل"],["شكراً","متشكر"],["مرحباً","أهلاً"],["رجل","راجل"],["امرأة","ست"],["ولد","واد"],["طفل","عيل"],["نقود","فلوس"],["مال","فلوس"],["عمل","شغل"],["جميلة","حلوة"],["لذيذ","زاكي"],["بارد","ساقع"],["مباشرة","على طول"],["ربما","يمكن"],["بالتأكيد","أكيد"],["شيء ما","حاجة"],["لا شيء","ولا حاجة"],["جيد جداً","كويس قوي"],["طبيب","دكتور"],["سريعاً","بسرعة"]];
function rep(s,pairs){for(const[a,b]of pairs){const rx=new RegExp("(^|[^\\w\\u0621-\\u064A])("+a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\w\\u0621-\\u064A])","gi");s=s.replace(rx,(m,p,w)=>p+(/^[A-Z]/.test(w)?(w.length>1&&w===w.toUpperCase()&&!/ /.test(w)?b.toUpperCase():b.charAt(0).toUpperCase()+b.slice(1)):b))}return s}
function nrmK(s){return s.toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[أإآ]/g,"ا").replace(/[^a-z0-9\u0600-\u06FF ]/gi," ").replace(/\s+/g," ").trim()}
const PBX=new Map(Object.entries({"مية مية":{en:"one hundred percent",ar:"مية مية"},"good morning":{en:"good morning",ar:"صباح الفل"},"good evening":{en:"good evening",ar:"مساء الفل"},"how are you":{en:"how are you",ar:"عامل إيه"},"where is the hotel":{en:"where is the hotel",ar:"أين الفندق"},"thank you":{en:"thank you",ar:"متشكر"},"thank you very much":{en:"thank you very much",ar:"متشكر قوي"},"you're welcome":{en:"you're welcome",ar:"العفو"},"excuse me":{en:"excuse me",ar:"لو سمحت"},"where is the bathroom":{en:"where is the bathroom",ar:"فين الحمام"},"how much is this":{en:"how much is this",ar:"بكام ده"},"i need a doctor":{en:"I need a doctor",ar:"عايز دكتور"},"call the police":{en:"call the police",ar:"اتصل بالبوليس"},"i am lost":{en:"I am lost",ar:"أنا تايه"},"do you speak english":{en:"do you speak English",ar:"بتتكلم إنجليزي"},"i don't understand":{en:"I don't understand",ar:"مش فاهم"},"what time is it":{en:"what time is it",ar:"الساعة كام"},"where is the airport":{en:"where is the airport",ar:"فين المطار"},"i need help":{en:"I need help",ar:"محتاج مساعدة"},"water please":{en:"water please",ar:"مية لو سمحت"},"the bill please":{en:"the bill please",ar:"الحساب لو سمحت"},"yes":{en:"yes",ar:"أيوه"},"no":{en:"no",ar:"لأ"},"goodbye":{en:"goodbye",ar:"مع السلامة"},"see you later":{en:"see you later",ar:"أشوفك بعدين"},"i love you":{en:"I love you",ar:"بحبك"},"congratulations":{en:"congratulations",ar:"مبروك"},"sorry":{en:"sorry",ar:"متأسف"},"no problem":{en:"no problem",ar:"مفيش مشكلة"},"let's go":{en:"let's go",ar:"يلا بينا"},"welcome":{en:"welcome",ar:"أهلاً وسهلاً"},"can you help me":{en:"can you help me",ar:"ممكن تساعدني"},"can you help me please":{en:"can you help me please",ar:"ممكن تساعدني لو سمحت"},"the food was very good":{en:"the food was very good",ar:"الأكل كان حلو قوي"},"i cannot come today":{en:"I cannot come today",ar:"مش أقدر أجي النهارده"},"call me tomorrow":{en:"call me tomorrow",ar:"كلميني بكرة"},"صباح الخير":{en:"good morning",ar:"صباح الفل"},"مساء الخير":{en:"good evening",ar:"مساء الفل"},"عامل إيه":{en:"how are you",ar:"عامل إيه"},"إزيك":{en:"how are you",ar:"إزيك"},"شكراً":{en:"thank you",ar:"متشكر"},"متشكر":{en:"thank you",ar:"متشكر"},"فين الحمام":{en:"where is the bathroom",ar:"فين الحمام"},"بكام ده":{en:"how much is this",ar:"بكام ده"},"الساعة كام":{en:"what time is it",ar:"الساعة كام"},"مع السلامة":{en:"goodbye",ar:"مع السلامة"},"بحبك":{en:"I love you",ar:"بحبك"},"مبروك":{en:"congratulations",ar:"مبروك"},"مفيش مشكلة":{en:"no problem",ar:"مفيش مشكلة"},"يلا بينا":{en:"let's go",ar:"يلا بينا"}}).map(([k,v])=>[nrmK(k),v]));
const EGX=[["عامل إيه","كيف حالك"],["عاملة إيه","كيف حالك"],["عامل إية","كيف حالك"],["إزيك","كيف حالك"],["مية مية","مائة بالمائة"],["عايز","أريد"],["عاوز","أريد"],["إيه","ماذا"],["ليه","لماذا"],["فين","أين"],["إزاي","كيف"],["كده","هكذا"],["قوي","جداً"],["دلوقتي","الآن"],["بكرة","غداً"],["إمبارح","أمس"],["النهارده","اليوم"],["حلو","جميل"],["وحش","سيئ"],["شوية","قليلاً"],["كتير","كثيراً"],["بكام","كم ثمن"],["أيوه","نعم"],["عشان","لأجل"],["جوة","داخل"],["برة","خارج"],["لسه","ما زال"],["خلاص","انتهى"],["بس","فقط"],["بتاع","خاص"],["تاكسي","سيارة أجرة"],["مطار","مطار"],["فندق","فندق"],["أوتيل","فندق"],["دكتور","طبيب"],["مستشفى","مستشفى"],["صيدلية","صيدلية"],["فلوس","نقود"],["موبايل","هاتف"],["تليفون","هاتف"],["شغل","عمل"],["عربية","سيارة"],["بيت","منزل"],["تايه","ضائع"],["زعلان","حزين"],["مبسوط","سعيد"]];
const MSA2EG=[["سوف أتصل","هكلم"],["سأتصل","هكلم"],["سوف أذهب","هروح"],["سأذهب","هروح"],["غداً","بكرة"],["غدا","بكرة"],["شكراً جزيلاً","متشكر قوي"],["شكرا جزيلا","متشكر قوي"],["شكراً لك","متشكر"],["لا أستطيع","مش أقدر"],["أن آتي","أجي"],["إلى الطبيب","للدكتور"],["الطعام","الأكل"],["جداً","قوي"],["جدا","قوي"],["الآن","دلوقتي"],["قليلاً","شوية"],["كثيراً","كتير"],["اليوم","النهارده"],["أمس","إمبارح"],["ليس","مش"],["جميل جداً","حلو قوي"],["جيد جداً","كويس قوي"],["جيد جدا","كويس قوي"],["أين","فين"],["كيف","إزاي"],["ماذا","إيه"],["لماذا","ليه"],["أريد","عايز"],["عربية أجرة","تاكسي"],["سيارة أجرة","تاكسي"],["أقود سيارتي","سايق عربيتي"],["سيارتي","عربيتي"],["في منتصف الطريق","في نص الطريق"],["متأخرًا جدًا","متأخر قوي"],["متأخرا جدا","متأخر قوي"],["ضائع","تايه"],["هاتف","موبايل"],["نقود","فلوس"],["حزين","زعلان"],["سعيد","مبسوط"],["هل تريد","عايز"],["هل يمكنك","ممكن"],["على الفور","حالا"],["في الحال","حالا"],["جيد","كويس"]];
/* ---------- 2.27.0 recent language pairs ---------- */
function pairList(){try{return JSON.parse(localStorage.getItem("zpairs")||"[]")}catch(e){return[]}}
function addPair(sl,tl){try{const k=sl+"|"+tl;let p=pairList().filter(x=>x!==k);p.unshift(k);localStorage.setItem("zpairs",JSON.stringify(p.slice(0,6)));renderPairs()}catch(e){}}
function renderPairs(){const el=$("pairs");if(!el)return;el.innerHTML="";const nm=c=>{if(c==="auto")return t("auto");const l=LANGS.find(x=>x[0]===c);return l?l[1]:c};
pairList().forEach(k=>{const sp=k.split("|");const b=document.createElement("button");b.className="btn ph";b.textContent=nm(sp[0])+" → "+nm(sp[1]);
b.onclick=()=>{from.value=sp[0];to.value=sp[1];localStorage.setItem("zfrom",from.value);localStorage.setItem("zto",to.value);refreshOpts();syncRate();run()};el.appendChild(b)})}
/* ---------- 2.22.0 conversation export ---------- */
function tsSrt(s){const h=String(Math.floor(s/3600)).padStart(2,"0"),m=String(Math.floor(s/60)%60).padStart(2,"0"),c=String(s%60).padStart(2,"0");return h+":"+m+":"+c+",000"}
function convTxt(){return convTurns.slice().reverse().map(x=>(x.me?t("me"):t("them"))+": "+x.orig+"\n"+t("trLabel")+": "+x.out).join("\n\n")}
function convSrt(){const rows=convTurns.slice().reverse();if(!rows.length)return"";let out="",i=0;rows.forEach(x=>{i++;out+=i+"\n"+tsSrt((i-1)*5)+" --> "+tsSrt(i*5)+"\n"+(x.me?t("me"):t("them"))+": "+x.out+"\n\n"});return out}
function dlFile(name,text,mime){const b=new Blob([text],{type:(mime||"text/plain")+";charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()}
function stamp(){const d=new Date();const p2=n=>String(n).padStart(2,"0");return d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+"-"+p2(d.getHours())+p2(d.getMinutes())}
/* ---------- undo (2.14.0) ---------- */
let undoT=null;
function snapUndo(msg,restore){clearTimeout(undoT);const w=$("warn");w.innerHTML="";w.appendChild(document.createTextNode(msg+" "));const b=document.createElement("span");b.className="altp";b.textContent=t("undo");b.onclick=()=>{try{restore()}catch(e){}w.classList.add("hide");clearTimeout(undoT)};w.appendChild(b);w.classList.remove("hide");undoT=setTimeout(()=>w.classList.add("hide"),9000)}
/* ---------- provider stats (2.16.0) ---------- */
function stats(){try{return JSON.parse(localStorage.getItem("zstats")||"{}")}catch(e){return{}}}
function stat(k,ms){try{const s=stats();const o=s[k]||{n:0,t:0};o.n++;if(ms)o.t+=ms;s[k]=o;localStorage.setItem("zstats",JSON.stringify(s))}catch(e){}}
function statName(k){return k==="cache"?t("stCache"):k==="mym"?"MyMemory":k==="dict-chrome-ex"?"Google (backup)":k==="gtx"?"Google Translate":k==="pbx"?t("pbx"):k==="offline"?t("stOffline"):k}
function renderStats(){const el=$("statOut");if(!el)return;const s=stats();const fe=fastestEng();const feLine=fe?(t("fastest")+" "+statName(fe.k)+" · "+fe.ms+" "+t("ms")):"";const ks=Object.keys(s).filter(k=>s[k]&&s[k].n);if(!ks.length){el.textContent=t("statNone");return}
const tot=ks.reduce((a,k)=>a+s[k].n,0);el.innerHTML="";const head=document.createElement("div");head.className="svc";head.textContent=t("stTotal")+": "+tot;el.appendChild(head);
ks.sort((a,b)=>s[b].n-s[a].n).forEach(k=>{const o=s[k];const d=document.createElement("div");d.className="svc";d.textContent=statName(k)+": "+o.n+(o.t?" · "+Math.round(o.t/o.n)+" "+t("ms"):"");el.appendChild(d)});if(feLine){const fd=document.createElement("div");fd.className="svc";fd.style.color="var(--acc2)";fd.textContent=feLine;el.appendChild(fd)}}
/* ---------- similarity for confidence (2.17.0) ---------- */
function sim(a,b){const A=nrmK(a).split(" ").filter(Boolean),B=nrmK(b).split(" ").filter(Boolean);if(!A.length||!B.length)return 0;const cb={};B.forEach(w=>cb[w]=(cb[w]||0)+1);let hit=0;A.forEach(w=>{if(cb[w]){cb[w]--;hit++}});const pr=hit/A.length,rc=hit/B.length;return(pr+rc)?2*pr*rc/(pr+rc):0}
/* ---------- glossary (2.10.0) ---------- */
function gloss(){try{return JSON.parse(localStorage.getItem("zgloss")||"[]")}catch(e){return[]}}
function saveGloss(g){localStorage.setItem("zgloss",JSON.stringify(g.slice(0,200)));renderGloss()}
function glossPairs(){const out=[];gloss().forEach(x=>{if(x.on===false||!x.a||!x.b)return;out.push([x.a,x.b]);out.push([x.b,x.a])});return out.sort((p2,q2)=>q2[0].length-p2[0].length)}
function glossMask(q){const toks=[];let out=q;for(const pr of glossPairs()){const a=pr[0],b=pr[1];const esc=a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");const rx=new RegExp("(^|[^\\w\\u0621-\\u064A])("+esc+")(?![\\w\\u0621-\\u064A])","gi");out=out.replace(rx,(m,p1,w)=>{toks.push(/^[A-Z]/.test(w)?b.charAt(0).toUpperCase()+b.slice(1):b);return p1+" zqg"+(toks.length-1)+"pqz "})}return{out,toks}}
function unmaskG(q,toks){return q.replace(/zqg(\d+)pqz/gi,(m,i)=>toks[+i]!==undefined?toks[+i]:m)}
function gsig(){let h=0;for(const pr of glossPairs())for(const ch of pr[0]+pr[1])h=(h*31+ch.charCodeAt(0))|0;return h}
function renderGloss(){const el=$("gList");if(!el)return;const g=gloss();el.innerHTML="";if(!g.length){el.innerHTML='<div class="meta"></div>';el.firstChild.textContent=t("gEmpty");return}
g.forEach((x,i)=>{const d=document.createElement("div");d.className="hist";d.innerHTML='<div class="a" dir="auto"></div><div class="b" dir="auto"></div><button class="del">\u2715</button>';d.children[0].textContent=x.a;d.children[1].textContent=x.b;if(x.on===false)d.style.opacity=.45;
d.onclick=()=>{const gg=gloss();if(gg[i]){gg[i].on=gg[i].on===false;saveGloss(gg);run()}};
d.querySelector(".del").onclick=e=>{e.stopPropagation();const gg=gloss();gg.splice(i,1);saveGloss(gg);run()};
el.appendChild(d)})}
/* ---------- long text chunking (2.11.0) ---------- */
function chunkLong(t,max){if(t.length<=max)return[t];const ws=t.split(/\s+/).filter(Boolean);const out=[];let cur="";for(const w of ws){if(cur&&cur.length+w.length+1>max){out.push(cur);cur=w}else cur=cur?cur+" "+w:w}if(cur)out.push(cur);return out.length?out:[t]}
function updCnt(){const el=$("cnt");if(!el)return;const s=$("src").value;const n=s.length;const w=(s.trim().match(/[^\s]+/g)||[]).length;
if(!n){el.textContent="";return}
const sen=(s.match(/[.!?؟]+/g)||[]).length||1;const read=Math.max(1,Math.round(w/3.3));const say=Math.max(1,Math.round(w/(2.6*rateOf(to.value))));
el.textContent=n+" "+t("chars")+" · "+w+" "+t("words")+" · "+sen+" "+t("sents")+" · "+t("readT")+" ~"+read+"s · "+t("sayT")+" ~"+say+"s"+(n>4500?" · "+t("willSplit"):"")}
function updOutStats(tt){const el=$("ostat");if(!el)return;if(!tt){el.textContent="";return}const w=(tt.trim().match(/[^\s]+/g)||[]).length;el.textContent=tt.length+" "+t("chars")+" · "+w+" "+t("words")}
/* ---------- share as image (2.12.0) ---------- */
function rr(x,a,b,w,hh,r){x.beginPath();x.moveTo(a+r,b);x.lineTo(a+w-r,b);x.quadraticCurveTo(a+w,b,a+w,b+r);x.lineTo(a+w,b+hh-r);x.quadraticCurveTo(a+w,b+hh,a+w-r,b+hh);x.lineTo(a+r,b+hh);x.quadraticCurveTo(a,b+hh,a,b+hh-r);x.lineTo(a,b+r);x.quadraticCurveTo(a,b,a+r,b);x.closePath()}
function wrapT(x,txt,maxW){const ws=String(txt).split(/\s+/).filter(Boolean);const out=[];let line="";for(const w of ws){const test=line?line+" "+w:w;if(line&&x.measureText(test).width>maxW){out.push(line);line=w}else line=test}if(line)out.push(line);return out.length?out:[""]}
function buildCard(srcT,outT){const W=1080,P=70;const c=document.createElement("canvas");const x=c.getContext("2d");const ar=/[\u0600-\u06FF]/.test(outT);
x.font="400 34px system-ui,sans-serif";const sl=wrapT(x,srcT,W-2*P);
x.font="600 46px system-ui,sans-serif";const ol=wrapT(x,outT,W-2*P);
const H=P+120+sl.length*46+56+ol.length*64+130;
c.width=W;c.height=H;
const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#0e1330");g.addColorStop(.55,"#1b2360");g.addColorStop(1,"#26307a");x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#6c7bff";rr(x,P,P,64,64,18);x.fill();
x.fillStyle="#0e1330";x.font="800 40px system-ui";x.textAlign="center";x.direction="ltr";x.fillText("Z",P+32,P+46);
x.textAlign="left";x.fillStyle="#f4f6ff";x.font="700 34px system-ui";x.fillText("Zeko Translator",P+84,P+40);
x.fillStyle="#a5b0e0";x.font="400 23px system-ui";x.fillText("Instant translation · ترجمة فورية",P+84,P+72);
let y=P+160;
x.textAlign=ar?"right":"left";x.direction=ar?"rtl":"ltr";
x.fillStyle="#a5b0e0";x.font="400 34px system-ui";sl.forEach(l=>{x.fillText(l,ar?W-P:P,y);y+=46});
y+=14;x.fillStyle="#27e0c6";x.fillRect(P,y-26,W-2*P,3);y+=52;
x.fillStyle="#f4f6ff";x.font="600 46px system-ui";ol.forEach(l=>{x.fillText(l,ar?W-P:P,y);y+=64});
x.textAlign="center";x.direction="ltr";x.fillStyle="#7f8cc9";x.font="400 24px system-ui";x.fillText("Mr/ MOHAMED MAGED — Owner",W/2,H-54);
return c}
async function shareImg(){const srcT=$("src").value.trim(),outT=$("out").classList.contains("ph")?"":$("out").textContent;if(!outT){showWarn(t("copyNone"));return}
try{const c=buildCard(srcT,outT);const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob)throw new Error("blob");
const file=new File([blob],"zeko.png",{type:"image/png"});
if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e&&e.name==="AbortError")return}}
const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="zeko-"+Date.now()+".png";document.body.appendChild(a);a.click();a.remove()}
catch(e){showWarn(t("imgErr"))}}
/* ---------- backup / restore (2.13.0) ---------- */
function dumpAll(){const keys=["zui","zfrom","zto","ztone","ztheme","zfont","zrate","zrm","zautosay","zmode","zfavs","zhist","zgloss","zconf"];const d={};keys.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)d[k]=v});return{v:1,app:"zeko",at:new Date().toISOString(),data:d}}
function exportAll(){try{const j=dumpAll();const b=new Blob([JSON.stringify(j,null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="zeko-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();$("bkSt").textContent=t("bkOk")+" "+Object.keys(j.data).length}catch(e){showWarn(t("bkBad"))}}
async function importAll(f){try{const j=JSON.parse(await f.text());if(!j||j.app!=="zeko"||!j.data||typeof j.data!=="object"){showWarn(t("bkBad"));return}
Object.keys(j.data).forEach(k=>{if(/^z[a-z]+$/i.test(k)&&typeof j.data[k]==="string")localStorage.setItem(k,j.data[k])});
$("bkSt").textContent=t("bkOk")+" "+Object.keys(j.data).length;setTimeout(()=>location.reload(),800)}catch(e){showWarn(t("bkBad"))}}
function preNorm(q){return q.replace(/[\u064B-\u065F\u0670]/g,"").replace(/\u0640/g,"").replace(/[\u200B-\u200F\uFEFF]/g,"").replace(/[\u0660-\u0669]/g,d=>"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d)).replace(/[\u06F0-\u06F9]/g,d=>"\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9".indexOf(d)).replace(/([!؟?.,،؛])\1+/g,"$1").replace(/[ \t]+/g," ").trim()}
const AZW={"3amel":"عامل","3amil":"عامل","eh":"إيه","ezay":"إزاي","izzay":"إزاي","ezayak":"إزيك","ana":"أنا","3ayez":"عايز","3awez":"عايز","arouh":"أروح","el":"ال","matar":"مطار","shukran":"شكرا","kwayes":"كويس","kwayyis":"كويس","mesh":"مش","msh":"مش","3ando":"عنده","fein":"فين","fin":"فين","3omry":"عمري","habibi":"حبيبي","bukra":"بكرة","bokra":"بكرة","aywa":"أيوه","laa":"لأ","la":"لا","raye7":"رايح","rayeh":"رايح","alhamdulillah":"الحمد لله","inshallah":"إن شاء الله","yalla":"يلا","keteer":"كتير","ktir":"كتير","shwya":"شوية","shwaya":"شوية","bahebak":"بحبك","b7bk":"بحبك","sabah":"صباح","masa":"مساء","ahlan":"أهلا","ahlen":"أهلين","tayeb":"طيب","mashi":"ماشي","elyoum":"اليوم","elnaharda":"النهارده","elnaharda2":"النهارده","delwa2ty":"دلوقتي","delwaty":"دلوقتي"};
function arabizi(q){const hasDigit=/[23578]/.test(q);if(!hasDigit&&!q.toLowerCase().split(/\s+/).some(w=>AZW[w]))return null;return q.split(/(\s+)/).map(w=>{const lw=w.toLowerCase();if(AZW[lw])return AZW[lw];if(/[23578]/.test(lw))return lw.replace(/[23578]/g,d=>({"2":"أ","3":"ع","5":"خ","7":"ح","8":"غ"})[d]);return w}).join("")}
function maskProtect(q){const toks=[];const out=q.replace(/(https?:\/\/[^\s]+|www\.[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+|@[\w_]{2,}|#[\w\u0600-\u06FF]+|"[^"\n]{1,60}"|\u201C[^\u201D\n]{1,60}\u201D)/g,m=>{toks.push(m);return " zqx"+(toks.length-1)+"pqz "});return{out,toks}}
function unmask(q,toks){return q.replace(/zqx(\d+)pqz/gi,(m,i)=>toks[+i]!==undefined?toks[+i]:m)}
function splitSent(q){if(q.length<120)return[q];const parts=[];for(const para of q.split(/\n+/)){const s=para.match(/[^.!؟?؛]+[.!؟?؛]*/g);if(s)for(const x of s){const t=x.trim();if(t)parts.push(t)}parts.push("\n")}while(parts.length&&parts[parts.length-1]==="\n")parts.pop();const fin=[];parts.forEach(p2=>{if(p2==="\n")fin.push(p2);else chunkLong(p2,1200).forEach(x=>fin.push(x))});return fin.length>1?fin:[q]}
function postCase(out,orig){let o=String(out);const t0=String(orig).trim();o=o.replace(/ ([.!؟?،,؛])/g,"$1");o=o.replace(/\b([a-zA-Z\u0600-\u06FF]{2,})\s+\1\b/gi,"$1");if(/^[A-Z]/.test(t0)&&/^[a-z]/.test(o))o=o[0].toUpperCase()+o.slice(1);o=o.replace(/([.!?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase());if(/\d/.test(t0))o=o.replace(/[\u0660-\u0669]/g,d=>"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d));o=o.replace(/\b(a) ([aeiou])/gi,"an $2");const m=t0.match(/[.!؟?]+$/);const ep=m?m[0]:"";if(ep&&!/[.!؟?]$/.test(o.trim()))o=o.trimEnd()+(/[؟?]/.test(ep)?(/[\u0600-\u06FF]/.test(o)?"؟":"?"):".");return o}
function rmFix(rm){return rm?rm.replace(/\s+/g," ").trim().replace(/^[a-z]/,c=>c.toUpperCase()):rm}
function toneFix(txt,tl,tn){if(tn==="std")return txt;const b=tl.split("-")[0];if(b==="en")return tn==="formal"?rep(txt,ENC):rep(txt,ENCAS);if(b==="ar")return tn==="formal"?rep(rep(txt,MSA2EG.map(([a,c])=>[c,a])),EGX):rep(rep(txt,ARC),MSA2EG);return txt}
function toneOK(tl,tn){if(tn==="std")return true;const b=tl.split("-")[0];return b==="en"||b==="ar"}
const TC=new Map();let ctl=null,seq=0;
let gtxDownUntil=0;
function gtxOk(){return Date.now()>=gtxDownUntil}
let gtxFails=0;
function firstOk(ps){return new Promise((res,rej)=>{let n=ps.length,e;ps.forEach(p=>p.then(res,x=>{e=x;if(--n===0)rej(e)}))})}
function cleanOut(x){return String(x).replace(/<[^>]{0,160}>/g," ").replace(/&lt;|&gt;|&nbsp;/g," ").replace(/[ \t]{2,}/g," ").replace(/\s+\n\s+/g,"\n").trim()}
async function gtx(q,sl,tl,client,sig){const r=await fetch("https://translate.googleapis.com/translate_a/single?client="+client+"&dt=t&dt=rm&sl="+sl+"&tl="+tl+"&q="+encodeURIComponent(q),{signal:sig});if(!r.ok)throw new Error(r.status===429?"rate":"http");const j=await r.json();const out=cleanOut(j[0].map(x=>x[0]).join("").normalize("NFKC"));if(!out)throw new Error("empty");const rm=j[0].map(x=>x[2]||"").join(" ").trim();return{text:out,det:j[2]||null,rm:rm&&rm.toLowerCase()!==out.toLowerCase()?rm:null}}
async function mym(q,sl,tl,sig){if(sl==="auto")throw new Error("noauto");const m=c=>c==="fil"?"tl":c;const r=await fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(q)+"&langpair="+m(sl)+"|"+m(tl)+"&mt=1",{signal:sig});const j=await r.json();const tx=j.responseData.translatedText.replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").normalize("NFKC");if(j.responseStatus!==200||!tx||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(tx))throw new Error("mm");const mq=+(j.responseData.match!=null?j.responseData.match:1);if(mq<0.35)throw new Error("mmq");const cx=cleanOut(tx);if(!cx)throw new Error("mm");return{text:cx,det:null}}
function tagP(p,name){const t0=performance.now();return p.then(r=>Object.assign({},r,{prov:name,ms:Math.round(performance.now()-t0)}))}
async function race(q,sl,tl,sig){const pref=localStorage.getItem("zeng")||"auto";if(pref==="mym")return tagP(mym(q,sl,tl,sig),"mym");if(pref==="gtx")return tagP(gtx(q,sl,tl,"gtx",sig),"gtx");const ps=[];let bytes=0;try{bytes=(new TextEncoder()).encode(q).length}catch(e){bytes=q.length}if(bytes<=480)ps.push(tagP(new Promise((r,j)=>setTimeout(()=>mym(q,sl,tl,sig).then(r,j),gtxOk()?600:0)),"mym"));
const oneW=q.trim().split(/\s+/).length<=2;if(gtxOk()){if(oneW)ps.push(tagP(gtx(q,sl,tl,"dict-chrome-ex",sig).then(r=>{gtxFails=0;return r}),"dict-chrome-ex"),tagP(gtx(q,sl,tl,"gtx",sig).then(r=>{gtxFails=0;return r}),"gtx"));else ps.push(tagP(gtx(q,sl,tl,"gtx",sig).then(r=>{gtxFails=0;return r}),"gtx"),tagP(gtx(q,sl,tl,"dict-chrome-ex",sig).then(r=>{gtxFails=0;return r}),"dict-chrome-ex"))}
else ps.push(new Promise((r,j)=>setTimeout(()=>j(new Error("gtxdown")),10000)));
const wrapped=ps.map(p=>p.catch(e=>{if(e&&(e.message==="http"||e.message==="rate")){gtxFails++;if(gtxFails>=2)gtxDownUntil=Date.now()+(e.message==="rate"?120000:60000)}throw e}));
return firstOk(wrapped)}
function pcGet(k){try{const c=JSON.parse(localStorage.getItem("zcache")||"{}");return c[k]||null}catch(e){return null}}
function pcSet(k,v){if(privOn())return;try{const c=JSON.parse(localStorage.getItem("zcache")||"{}");c[k]=v;const ks=Object.keys(c);if(ks.length>200)delete c[ks[0]];localStorage.setItem("zcache",JSON.stringify(c))}catch(e){}}
async function tr(q,sl,tl,sig){let p=preNorm(q);
if((sl==="auto"||sl==="ar")&&/[a-zA-Z]/.test(p)&&/[23578]/.test(p)&&!/[\u0600-\u06FF]/.test(p)){const az=arabizi(p);if(az){p=az;if(sl==="auto")sl="ar"}}
if(sl==="auto"&&/[\u0600-\u06FF]/.test(p))sl="ar";
const mk=maskProtect(p);p=mk.out;
const nm=nameMask(p);if(nm.toks.length){const base=mk.toks.length;nm.toks.forEach((v,i)=>mk.toks.push(v));p=nm.out.replace(/zqx(\d+)pqz/g,(m,i)=>mk.toks[+i]!==undefined&&+i>=base?(" zqx"+i+"pqz "):m);}
const gm=glossMask(p);p=gm.out;
const parts=splitSent(p);const outs=[];let lastRm=null,lastDet=null,pbHit=false;
let pi=0;for(const part0 of parts){pi++;progSet(pi,parts.length);
const b0=sl.split("-")[0],b1=tl.split("-")[0];
let pb=PBX.get(nrmK(part0));
if(!pb&&part0.length<=25){const nk=nrmK(part0);if(nk.length>=4&&nk.length<=20){const lev=(a,b)=>{if(Math.abs(a.length-b.length)>1)return 9;const m=a.length,n=b.length;let d=[];for(let x=0;x<=m;x++)d[x]=[x];for(let y=0;y<=n;y++)d[0][y]=y;for(let x=1;x<=m;x++)for(let y=1;y<=n;y++)d[x][y]=Math.min(d[x-1][y]+1,d[x][y-1]+1,d[x-1][y-1]+(a[x-1]===b[y-1]?0:1));return d[m][n]};for(const[k2,v2]of PBX){if(lev(nk,k2)<=1){pb=v2;break}}}}
if(pb&&(b0==="en"||b0==="ar")&&(b1==="en"||b1==="ar")&&pb[b1]){outs.push(pb[b1]);pbHit=true;stat("pbx");continue}
const part=(sl==="ar"&&tone!=="formal")?rep(part0,EGX):part0;
const key=sl+">"+tl+":"+gsig()+":"+part.toLowerCase();
if(TC.has(key)){outs.push(TC.get(key).text);stat("cache");continue}
const pc=pcGet(key);if(pc){TC.set(key,pc);outs.push(pc.text);stat("cache");continue}
if(!/[a-zA-Z\u0600-\u06FF]/.test(part)&&/\d/.test(part)){outs.push(part);continue}
let err,ok=null;
const RT=Math.max(1,Math.min(5,+(localStorage.getItem("zretry")||3)));for(let a=0;a<RT;a++){if(sig.aborted)throw new Error("abort");if(!navigator.onLine)throw new Error("off");
try{const r=await Promise.race([race(part,sl,tl,sig),new Promise((_,rj)=>setTimeout(()=>rj(new Error("timeout")),Math.max(3000,+(localStorage.getItem("ztmo")||9))*1000))]);
if(r.text.trim().toLowerCase()===part.trim().toLowerCase()&&/[a-zA-Z\u0600-\u06FF]/.test(part)){err=new Error("identical");if(a<2)continue;throw err}
ok=r;stat(r.prov||"net",r.ms);lastRm=r.rm||lastRm;lastDet=r.det||lastDet;TC.set(key,{text:r.text,rm:r.rm});if(TC.size>300)TC.delete(TC.keys().next().value);pcSet(key,{text:r.text,rm:r.rm});break}
catch(e){err=e;if(sig.aborted)throw e;if(e.message==="off")break;if(a<2){showWarn(t("slow"));await new Promise(r2=>setTimeout(r2,[400,1200][a]))}}}
if(!ok){const nk2=nrmK(part0);if(nk2.length>=3&&nk2.length<=25){const lev2=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;const m=a.length,n=b.length;const d=[];for(let x=0;x<=m;x++)d[x]=[x];for(let y=0;y<=n;y++)d[0][y]=y;for(let x=1;x<=m;x++)for(let y=1;y<=n;y++)d[x][y]=Math.min(d[x-1][y]+1,d[x][y-1]+1,d[x-1][y-1]+(a[x-1]===b[y-1]?0:1));return d[m][n]};for(const[k3,v3]of PBX){if(lev2(nk2,k3)<=2&&v3[b1]){outs.push(v3[b1]);ok={text:v3[b1]};break}}}
if(!ok&&!(sig&&sig.aborted)){try{const s1=(sl==="auto")?(/[\u0600-\u06FF]/.test(part)?"ar":"en"):sl;const r4=await mym(part,s1,tl,sig);if(r4&&r4.text&&r4.text.trim().toLowerCase()!==part.trim().toLowerCase()){ok=r4;stat("mym",0)}}catch(e2){}}
if(!ok)throw err||new Error("fail")}
outs.push(ok.text);try{znCount(part.length)}catch(e){}}
progSet(0,0);const joined=outs.join(" ").replace(/ \n /g,"\n").trim();return{text:cleanOut(unmask(unmaskG(joined,gm.toks),mk.toks)),rm:parts.length===1&&lastRm?cleanOut(unmask(unmaskG(lastRm,gm.toks),mk.toks)):null,det:lastDet,pb:pbHit}}
let timer=null;
function showWarn(m){const w=$("warn");if(m){w.textContent=m;w.classList.remove("hide")}else w.classList.add("hide")}
async function run(){const q=$("src").value.trim();const my=++seq;if(ctl)ctl.abort();if(!q){setOut("");zNote("");$("detected").textContent="";$("speed").textContent="";$("rm").textContent="";$("dict").textContent="";showWarn("");return}
ctl=new AbortController();const sl=from.value,tl=to.value;const t0=performance.now();
try{toneMsg();const r=await tr(q,sl,tl,ctl.signal);if(my!==seq)return;showWarn("");let tt=digFix(tashFix(postCase(toneFix(r.text,tl,tone),q)));
const rp=await repair(q,sl,tl,tt);tt=placeFix(punctFix(timeFix(rp.tt,tl),q,tl),tl);const gmiss=glossCheck(q,tt);
if(rp.leak.length)zNote(t("leakN")+" "+rp.leak.join(", "),rp.swapped);else if(rp.miss.length)zNote(t("numN")+" "+rp.miss.join(", "),rp.swapped);else if(gmiss.length)zNote(t("gMiss")+" "+gmiss.join(", "));else zNote("");
setOut(tt);updOutStats(tt);sessAdd(null,r.prov||"",!!r.cached);confCheck(tt,q,r,sl,tl,ctl.signal,my);swapHint(q,r,sl,tl);$("alts").innerHTML="";
try{const tmm=tmMatch(q,tl);if(tmm&&nrmK(tmm.b)!==nrmK(tt)){const sp=document.createElement("span");sp.className="altp";sp.textContent=t("tmHit")+": "+tmm.b.slice(0,60);sp.onclick=()=>setOut(tmm.b);$("alts").appendChild(sp)}}catch(e){}$("rm").textContent=(localStorage.getItem("zrm")==="off"?"":(rmFix(r.rm)||""));alts(q,sl,tl,tt,ctl.signal).then(a=>{if(my===seq)showAlts(a.map(x=>toneFix(x,tl,tone)).filter((x,xi,arr)=>nrmK(x)!==nrmK(tt)&&arr.findIndex(y=>nrmK(y)===nrmK(x))===xi),x=>setOut(x))}).catch(()=>{});dict(q,sl,tl,ctl.signal).then(d=>{if(my===seq)$("dict").textContent=d||""}).catch(()=>{});$("speed").textContent=r.pb?"⚡ "+t("pbx"):(r.cached?"⚡ cache":"⚡ "+Math.round(performance.now()-t0)+" "+t("ms"));
const dl=r.det&&sl==="auto"?(LANGS.find(x=>x[0]===r.det||x[0].split("-")[0]===r.det)||[0,r.det])[1]:"";const dlx=dl||((String(sl).split("-")[0]==="ar"||String(r.det||"").split("-")[0]==="ar")?"العربية":"");
$("detected").textContent=(r.pb?t("pbx"):(dlx?t("det")+dlx+(dialectOf(q)?(" · "+dialectOf(q)):""):""));addHist(q,r.text,sl,tl);addPair(sl,tl)}
catch(e){if(my!==seq)return;if(e.message==="abort")return;if(e.message==="off"){pendSet({q:$("src").value.trim(),sl:from.value,tl:to.value});}const em=e.message==="off"?t("off"):(e.message==="rate"||e.message==="http"||e.message==="mm"||e.message==="mmq"||e.message==="timeout")?t("busy"):e.message==="identical"?t("same"):t("fail");
swapHint(q,null,sl,tl);const w=$("warn");w.textContent="";w.appendChild(document.createTextNode(em+" "));const rs=document.createElement("span");rs.className="altp";rs.textContent=t("retry");rs.onclick=()=>{w.classList.add("hide");run()};w.appendChild(rs);w.classList.remove("hide")}}
function confCheck(tt,q,r,sl,tl,sig,my){const el=$("conf");if(!el)return;if(localStorage.getItem("zconf")!=="on"){el.textContent="";return}
const srcL=(sl==="auto")?(r.det||""):sl;if(!srcL||srcL.split("-")[0]===tl.split("-")[0]){el.textContent="";return}
el.textContent="…";gtx(q,srcL,tl,"dict-chrome-ex",sig).then(a=>{if(my!==seq)return;const a2=postCase(toneFix(a.text,tl,tone),q);const sc=Math.round(sim(a2,tt)*100);
el.textContent=t("conf")+" "+sc+"%";sessAdd(sc,null,false);
if(sc<60&&localStorage.getItem("zsecond")==="on"){mym(q,srcL,tl,sig).then(m=>{if(my!==seq)return;const a3=postCase(toneFix(m.text,tl,tone),q);if(nrmK(a3)===nrmK(tt))return;const sp=document.createElement("span");sp.className="altp";sp.textContent=" · "+t("second")+": "+a3.slice(0,60);sp.onclick=()=>setOut(a3);$("alts").appendChild(sp)}).catch(()=>{})}el.style.color=sc>=70?"var(--acc2)":sc>=45?"var(--err)":"#ff8f8f";el.title=sc<45?t("confLow"):""}).catch(()=>{el.textContent=""})}
function swapHint(q,r,sl,tl){const el=$("swapHint");if(!el)return;el.innerHTML="";if(!q||!tl||sl==="auto")return;
const base=c=>String(c||"").split("-")[0];const sb=base(sl),tb=base(tl);if(sb===tb)return;
let det=r&&r.det?base(r.det):"";
if(!det){if(sb==="ar"&&!/[\u0600-\u06FF]/.test(q)&&/[a-zA-Z]/.test(q))det=tb;else if(tb==="ar"&&/[\u0600-\u06FF]/.test(q))det="ar"}
if(!det||det===sb)return;
const b=document.createElement("span");b.className="altp";b.textContent=t("swapQ");
b.onclick=()=>{from.value=det;to.value=sl;localStorage.setItem("zfrom",from.value);localStorage.setItem("zto",to.value);refreshOpts();run()};el.appendChild(b)}
function setOut(x){const o=$("out");o.classList.remove("fadein");void o.offsetWidth;o.classList.add("fadein");if(x){o.textContent=x;o.classList.remove("ph")}else{o.textContent=t("out");o.classList.add("ph")}}
async function dict(q,sl,tl,sig){if(!/^[^\s.,!?؟،؛:]{1,25}$/.test(q.trim()))return null;
try{const r=await fetch("https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&dt=bd&dt=t&sl="+sl+"&tl="+tl+"&q="+encodeURIComponent(q),{signal:sig});const j=await r.json();
const d=j[1];if(!d||!d.length)return null;const parts=[];
for(let i=0;i<Math.min(3,d.length);i++){const pos=d[i][0]||"";const words=(d[i][1]||[]).slice(0,4).map(w=>toneFix(w,tl,tone)).join("، ");if(words)parts.push(pos+": "+words)}
return parts.length?parts.join(" · "):null}catch(e){return null}}
async function alts(q,sl,tl,have,sig){const ps=[gtx(q,sl,tl,"gtx",sig),gtx(q,sl,tl,"dict-chrome-ex",sig),mym(q,sl,tl,sig)];const rs=await Promise.allSettled(ps);const seen=new Set([have.trim().toLowerCase()]);const out=[];for(const r of rs){if(r.status!=="fulfilled")continue;const x=r.value.text.trim();if(x&&!seen.has(x.toLowerCase())){seen.add(x.toLowerCase());out.push(x)}if(out.length===3)break}return out}
function showAlts(list,cb){const el=$("alts");el.innerHTML="";if(!list||!list.length)return;el.appendChild(document.createTextNode(t("alt")+" "));list.forEach((x,i)=>{const s=document.createElement("span");s.className="altp";s.textContent=x;s.dir="auto";s.onclick=()=>cb(x);el.appendChild(s);if(i<list.length-1)el.appendChild(document.createTextNode(" · "))})}
function fillTone(){const s=$("tone");if(!s)return;s.innerHTML="";[["std","tStd"],["formal","tFormal"],["casual","tCasual"]].forEach(kv=>{const o=document.createElement("option");o.value=kv[0];o.textContent=t("tone")+": "+t(kv[1]);s.appendChild(o)});s.value=tone}
function fillDial(sel,c){const vs=VARIANTS[c];sel.innerHTML="";if(!vs||c==="auto"){sel.classList.add("hide");return}sel.classList.remove("hide");vs.forEach(v=>{const o=document.createElement("option");o.value=v[0];o.textContent=v[1];sel.appendChild(o)});sel.value=localStorage.getItem("zloc_"+c)||vs[0][0]}
function toneMsg(){const el=$("toneNote");if(!el)return;if(tone==="std"){el.textContent="";return}el.textContent=toneOK(to.value,tone)?(to.value.split("-")[0]==="ar"?t("toneBetaAr"):""):t("toneNo")}
function refreshOpts(){fillDial($("dFrom"),from.value);fillDial($("dTo"),to.value);toneMsg()}
function grow(){const s=$("src");s.style.height="auto";s.style.height=Math.min(400,Math.max(160,s.scrollHeight+10))+"px"}
$("src").addEventListener("input",()=>{grow();clearTimeout(timer);timer=setTimeout(run,300)});
$("expand").onclick=()=>{const s=$("src");const full=s.style.maxHeight!=="none";s.style.maxHeight=full?"none":"";s.style.height=full?"70vh":"";grow();$("expand").lastElementChild.textContent=full?t("shrink"):t("expand")};
from.onchange=()=>{localStorage.setItem("zfrom",from.value);run()};to.onchange=()=>{localStorage.setItem("zto",to.value);refreshOpts();run()};
$("swap").onclick=()=>{if(from.value==="auto"){return}const a=from.value;from.value=to.value;to.value=a;const o=$("out").classList.contains("ph")?"":$("out").textContent;if(o)$("src").value=o;localStorage.setItem("zfrom",from.value);localStorage.setItem("zto",to.value);run()};
$("clr").onclick=()=>{$("src").value="";run();$("src").focus()};
$("saySrc").onclick=()=>{const x=$("src").value.trim();if(!x)return;if(!("speechSynthesis" in window)){showWarn(t("ttserr"));return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang=bcp(from.value==="auto"?(L==="ar"?"ar":"en"):from.value);u.rate=rateOf();const v=voiceFor(u.lang);if(v)u.voice=v;u.onerror=()=>showWarn(t("ttserr"));speechSynthesis.speak(u)};
$("cpSrc").onclick=()=>{const x=$("src").value.trim();if(!x){showWarn(t("copyNone"));return;}(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>{$("cpSrc").lastElementChild.textContent=t("copied");setTimeout(()=>$("cpSrc").lastElementChild.textContent=t("copy"),1500)}).catch(()=>{})};
$("ui").onclick=()=>{L=L==="ar"?"en":"ar";localStorage.setItem("zui",L);applyUI()};
$("copy").onclick=()=>{const x=$("out").classList.contains("ph")?"":$("out").textContent;if(!x){showWarn(t("copyNone"));return;}(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>{$("copy").lastElementChild.textContent=t("copied");setTimeout(()=>$("copy").lastElementChild.textContent=t("copy"),1500)}).catch(()=>{})};
$("share").onclick=()=>{const x=$("out").classList.contains("ph")?"":$("out").textContent;if(!x)return;if(navigator.share)navigator.share({text:x}).catch(()=>{});else $("copy").click()};
/* voice out */
function bestVoice(b){const vs=speechSynthesis.getVoices();const l=b.toLowerCase().replace("_","-"),p=l.slice(0,2);const c=vs.filter(v=>{const x=v.lang.toLowerCase().replace("_","-");return x===l||x.startsWith(p)});if(!c.length)return null;const sc=v=>(v.lang.toLowerCase().replace("_","-")===l?4:0)+(!v.localService?3:0)+(/google|neural|natural|online|enhanced|premium/i.test(v.name)?3:0);return c.sort((a,b)=>sc(b)-sc(a))[0]}
function rateOf(lang){const b=String(lang||to.value||"").split("-")[0];const v=localStorage.getItem("zrate_"+b);const r=parseFloat(v!==null?v:(localStorage.getItem("zrate")||"1"));return isNaN(r)?1:Math.min(2,Math.max(0.5,r))}
function voiceFor(b){const pref=localStorage.getItem("zvoice_"+b);if(pref&&"speechSynthesis" in window){const v=speechSynthesis.getVoices().find(x=>x.voiceURI===pref);if(v)return v}return bestVoice(b)}
$("say").onclick=()=>{const x=$("out").classList.contains("ph")?"":$("out").textContent;if(!x||!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang=bcp(to.value);const v=voiceFor(u.lang);if(v)u.voice=v;else showWarn(t("novoice"));u.rate=rateOf();u.onerror=()=>showWarn(t("ttserr"));speechSynthesis.speak(u)};
/* voice in */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
let hfOn=localStorage.getItem("zhf")==="on",hfStop=false,hfSilent=0,wl=null;
async function keepAwake(on){try{if(!("wakeLock" in navigator))return;if(on){if(!wl)wl=await navigator.wakeLock.request("screen")}else if(wl){try{await wl.release()}catch(e){}wl=null}}catch(e){}}
function startListen(){if(!SR){showWarn(t("nomic"));return}
rec=new SR();rec.lang=bcp(from.value==="auto"?(L==="ar"?"ar":"en"):from.value);rec.interimResults=true;rec.continuous=hfOn;
rec.onstart=()=>{recOn=true;try{window.__micStart&&window.__micStart()}catch(e){}$("mic").classList.add("rec");$("mic").lastElementChild.textContent=t("stop");keepAwake(true);if(hfOn)showWarn(t("hfOn"))};
rec.onresult=e=>{hfSilent=0;try{clearTimeout(window.__sil);const ms=Math.max(3,+(localStorage.getItem("zhfsil")||12))*1000;window.__sil=setTimeout(()=>{try{hfStop=true;rec&&rec.stop()}catch(e){}},ms)}catch(e){}if(window.speechSynthesis&&window.speechSynthesis.speaking)return;let s="";for(let i=0;i<e.results.length;i++)s+=e.results[i][0].transcript;$("src").value=s;clearTimeout(timer);timer=setTimeout(run,150)};
rec.onerror=e=>{if(e.error==="no-speech"){hfSilent++;if(hfSilent>=2){hfOn=false;localStorage.setItem("zhf","off");$("hf").classList.remove("pri")}return}
showWarn(e.error==="not-allowed"||e.error==="service-not-allowed"?t("micdeny"):t("micerr"))};
rec.onend=()=>{recOn=false;$("mic").classList.remove("rec");$("mic").lastElementChild.textContent=t("mic");
if(hfOn&&!hfStop){setTimeout(()=>{if(hfOn&&!hfStop)startListen()},350)}else{hfStop=false;keepAwake(false);if(!hfOn)showWarn("")}};
try{rec.start()}catch(e){}}
$("mic").onclick=()=>{if(recOn){hfStop=true;try{rec.stop()}catch(e){}return}startListen()};
$("hf").onclick=()=>{hfOn=!hfOn;localStorage.setItem("zhf",hfOn?"on":"off");$("hf").classList.toggle("pri",hfOn);
if(hfOn){if(!recOn)startListen()}else{hfStop=true;try{rec&&rec.stop()}catch(e){}showWarn("")}};
$("hf").classList.toggle("pri",hfOn);
/* favorites */
function favs(){try{return JSON.parse(localStorage.getItem("zfavs")||"[]")}catch(e){return[]}}
function saveFavs(f){localStorage.setItem("zfavs",JSON.stringify(f))}
function renderSaved(){const f=favs(),el=$("saved");if(!el)return;el.innerHTML="";if(!f.length){el.innerHTML='<div class="meta"></div>';el.firstChild.textContent=t("noSaved");return}
f.forEach((x,i)=>{const d=document.createElement("div");d.className="hist";d.innerHTML='<div class="a" dir="auto"></div><div class="b" dir="auto"></div><button class="del">\u2715</button>';d.children[0].textContent=x.a;d.children[1].textContent=x.b;d.querySelector(".del").onclick=e=>{e.stopPropagation();const g=favs();g.splice(i,1);saveFavs(g);renderSaved()};d.onclick=()=>{$("src").value=x.a;from.value=x.sl;to.value=x.tl;refreshOpts();setMode("text");run()};el.appendChild(d)})}
$("fav").onclick=()=>{const o=$("out").classList.contains("ph")?"":$("out").textContent;const q=$("src").value.trim();if(!o||!q)return;const f=favs();if(!f.some(x=>x.a===q&&x.b===o)){f.unshift({a:q,b:o,sl:from.value,tl:to.value});saveFavs(f.slice(0,50))}renderSaved();$("fav").lastElementChild.textContent=t("unstar");setTimeout(()=>$("fav").lastElementChild.textContent=t("star"),1500)};
/* phrasebook */
const PHRASES=[["catGreet",[["صباح الخير","Good morning"],["مساء الخير","Good evening"],["إزيك؟ عامل إيه؟","How are you?"],["أهلاً وسهلاً","Welcome"],["مع السلامة","Goodbye"],["شكراً جزيلاً","Thank you very much"]]],["catEmerg",[["أنا محتاج دكتور","I need a doctor"],["اتصل بالإسعاف","Call an ambulance"],["أنا تايه","I am lost"],["ممكن تساعدني؟","Can you help me?"],["أنا مش فاهم","I don't understand"],["فين أقرب مستشفى؟","Where is the nearest hospital?"]]],["catFood",[["ممكن المنيو؟","Can I have the menu?"],["الفاتورة لو سمحت","The bill, please"],["عايز مية","I want water"],["من غير سكر","Without sugar"],["الأكل ده حراق؟","Is this food spicy?"],["عندكم أكل نباتي؟","Do you have vegetarian food?"]]],["catDir",[["فين المحطة؟","Where is the station?"],["فين الحمام؟","Where is the bathroom?"],["على اليمين ولا على الشمال؟","Right or left?"],["ده بعيد عن هنا؟","Is it far from here?"],["عايز أروح المطار","I want to go to the airport"],["ممكن توريني على الخريطة؟","Can you show me on the map?"]]],["catTravel",[["عندكم أوضة فاضية؟","Do you have a free room?"],["بكام الليلة؟","How much per night?"],["فين أقرب صراف؟","Where is the nearest ATM?"],["عايز تاكسي","I want a taxi"],["التذكرة بكام؟","How much is the ticket?"],["معاكم حجز باسمي","I have a reservation in my name"]]]];
function renderPhr(){const el=$("phr");if(!el)return;el.innerHTML="";const q=($("psearch")&&$("psearch").value||"").trim().toLowerCase();PHRASES.forEach(cat=>{const list=cat[1].filter(p=>!q||p[0].toLowerCase().includes(q)||p[1].toLowerCase().includes(q));if(!list.length)return;const ti=document.createElement("div");ti.className="meta";ti.textContent=t(cat[0]);el.appendChild(ti);const row=document.createElement("div");row.className="row";list.forEach(p=>{const b=document.createElement("button");b.className="btn ph";b.dir="auto";b.textContent=L==="ar"?p[0]:p[1];b.onclick=()=>{from.value=L==="ar"?"ar":"en";localStorage.setItem("zfrom",from.value);refreshOpts();$("src").value=L==="ar"?p[0]:p[1];setMode("text");run();$("src").scrollIntoView({behavior:"smooth",block:"center"})};row.appendChild(b)});el.appendChild(row)})}
$("hsearch").addEventListener("input",renderHist);
$("psearch").addEventListener("input",renderPhr);
$("hcopy").onclick=()=>{const h=hist();if(!h.length){showWarn(t("chatEmpty"));return}const x=h.slice().reverse().map(v=>v.a+"\n"+t("trLabel")+": "+v.b).join("\n\n");(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>{$("hcopy").lastElementChild.textContent=t("copied");setTimeout(()=>$("hcopy").lastElementChild.textContent=t("copyAll"),1500)}).catch(()=>showWarn(t("copyfail")))};
/* history */
function hist(){try{return JSON.parse(localStorage.getItem("zhist")||"[]")}catch(e){return[]}}
function addHist(a,b,sl,tl){if(privOn())return;let h=hist().filter(x=>!(x.a===a&&x.tl===tl));h.unshift({a,b,sl,tl,at:Date.now()});const pin=h.filter(x=>x.p);const rest=h.filter(x=>!x.p).slice(0,20);localStorage.setItem("zhist",JSON.stringify(pin.concat(rest)));renderHist()}
function renderHist(){const q=($("hsearch")&&$("hsearch").value||"").trim().toLowerCase();const all=hist();const pair=localStorage.getItem("zhfil")||"";
const h=all.filter(x=>!q||x.a.toLowerCase().includes(q)||x.b.toLowerCase().includes(q)).filter(x=>!pair||(x.sl+"|"+x.tl)===pair),el=$("hist");el.innerHTML="";
const fl=$("hfil");if(fl){const nm=c=>{const l=LANGS.find(x=>x[0]===c);return l?l[1]:c};const pairs=[...new Set(all.map(x=>x.sl+"|"+x.tl))];fl.innerHTML="";
if(pairs.length>1){const mk=(v,lbl)=>{const b=document.createElement("button");b.className="btn ph"+(pair===v?" pri":"");b.textContent=lbl;b.onclick=()=>{localStorage.setItem("zhfil",v);renderHist()};fl.appendChild(b)};mk("",t("all"));pairs.forEach(p2=>{const sp=p2.split("|");mk(p2,nm(sp[0])+" → "+nm(sp[1]))})}}
if(!h.length){el.innerHTML='<div class="meta"></div>';el.firstChild.textContent=t("none");return}
h.forEach(x=>{const idx=all.indexOf(x);const d=document.createElement("div");d.className="hist";d.innerHTML='<div class="a" dir="auto"></div><div class="b" dir="auto"></div><button class="hpin">'+(x.p?"\u2605":"\u2606")+'</button><button class="del">\u2715</button>';d.children[0].textContent=x.a;d.children[1].textContent=x.b;
d.onclick=()=>{$("src").value=x.a;from.value=x.sl;to.value=x.tl;run()};
d.querySelector(".hpin").onclick=e=>{e.stopPropagation();const hh=hist();if(hh[idx]){hh[idx].p=!hh[idx].p;localStorage.setItem("zhist",JSON.stringify(hh));renderHist()}};
d.querySelector(".del").onclick=e=>{e.stopPropagation();const hh=hist();hh.splice(idx,1);localStorage.setItem("zhist",JSON.stringify(hh));renderHist()};
el.appendChild(d)})}
addEventListener("online",()=>run());
let ip=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ip=e;try{$("inst").classList.remove("hide")}catch(x){}});
try{if(matchMedia("(display-mode: standalone)").matches){$("inst").textContent=t("installed");$("inst").classList.remove("hide");$("inst").disabled=true}}catch(e){}
$("inst").onclick=async()=>{if(!ip){showWarn(t("instNo"));return}try{ip.prompt();await ip.userChoice}catch(e){}ip=null;$("inst").classList.add("hide")};
applyUI();if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").then(reg=>{reg.addEventListener("updatefound",()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener("statechange",()=>{if(nw.state==="installed"&&navigator.serviceWorker.controller){const w=$("warn");w.innerHTML="";w.appendChild(document.createTextNode(t("upd")+" "));const b=document.createElement("span");b.className="altp";b.textContent=t("updNow");b.onclick=()=>location.reload();w.appendChild(b);w.classList.remove("hide")}})})}).catch(()=>{});
try{fetch("https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=en&tl=en&q=hi",{mode:"no-cors"}).catch(()=>{})}catch(e){}
/* conversation mode */
let mode="text",cRec=null;
function setMode(m){mode=m;localStorage.setItem("zmode",m);$("textMode").classList.toggle("hide",m!=="text");$("convMode").classList.toggle("hide",m!=="conv");$("camMode").classList.toggle("hide",m!=="cam");$("setMode").classList.toggle("hide",m!=="set");$("mText").classList.toggle("pri",m==="text");$("mConv").classList.toggle("pri",m==="conv");$("mCam").classList.toggle("pri",m==="cam");$("mSet").classList.toggle("pri",m==="set");if(m==="conv"){if(from.value==="auto"){from.value=L==="ar"?"ar":"en";localStorage.setItem("zfrom",from.value)}labels();refreshOpts()}}
function labels(){const nm=c=>{const l=LANGS.find(x=>x[0]===c);return l?l[1]:c};$("lblA").textContent=t("me")+" ("+nm(from.value)+")";$("lblB").textContent=t("them")+" ("+nm(to.value)+")";$("convHelp").textContent=t("convHelp")}
from.addEventListener("change",()=>mode==="conv"&&labels());to.addEventListener("change",()=>mode==="conv"&&labels());
from.addEventListener("change",()=>refreshOpts());to.addEventListener("change",()=>refreshOpts());
$("mText").onclick=()=>setMode("text");$("mConv").onclick=()=>setMode("conv");
function convAdd(who,orig,out,me){const d=document.createElement("div");d.className="cmsg "+(me?"me":"them");
const hd=document.createElement("div");hd.className="cwho";hd.textContent=who;
const b=document.createElement("div");b.className="cb";b.dir="auto";b.textContent=out;
const o=document.createElement("div");o.className="co";o.dir="auto";o.textContent=orig;
const r=document.createElement("button");r.className="creplay";r.textContent="\uD83D\uDD0A";r.setAttribute("aria-label","replay");
r.onclick=()=>{if("speechSynthesis" in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(out);u.lang=bcp(me?to.value:from.value);const v=bestVoice(u.lang);if(v)u.voice=v;speechSynthesis.speak(u)}};
const cpb=document.createElement("button");cpb.className="creplay";cpb.style.insetInlineEnd="30px";cpb.textContent="\u29C9";cpb.setAttribute("aria-label","copy turn");
cpb.onclick=()=>{try{navigator.clipboard.writeText(out)}catch(e){}};
d.appendChild(hd);d.appendChild(b);d.appendChild(o);d.appendChild(r);d.appendChild(cpb);$("convLog").prepend(d);convTurns.unshift({me,orig,out});convSave()}
let autoSay=localStorage.getItem("zautosay")!=="off";
const convTurns=[];
function transcript(){return convTurns.slice().reverse().map(x=>(x.me?t("me"):t("them"))+": "+x.orig+"\n"+t("trLabel")+": "+x.out).join("\n\n")}
$("csay").onclick=()=>{autoSay=!autoSay;localStorage.setItem("zautosay",autoSay?"on":"off");$("csay").classList.toggle("pri",autoSay)};
$("ccopy").onclick=()=>{const x=transcript();if(!x){showWarn(t("chatEmpty"));return}(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>{$("ccopy").lastElementChild.textContent=t("copied");setTimeout(()=>$("ccopy").lastElementChild.textContent=t("copyChat"),1500)}).catch(()=>{})};
$("cshare").onclick=()=>{const x=transcript();if(!x){showWarn(t("chatEmpty"));return}if(navigator.share)navigator.share({text:x}).catch(()=>{});else $("ccopy").click()};
$("ctx").onclick=()=>{const x=convTxt();if(!x){showWarn(t("dlEmpty"));return}dlFile("zeko-conv-"+stamp()+".txt",x);showWarn(t("dlOk"))};
$("csrt").onclick=()=>{const x=convSrt();if(!x){showWarn(t("dlEmpty"));return}dlFile("zeko-conv-"+stamp()+".srt",x);showWarn(t("dlOk"))};
$("cclear").onclick=()=>{const snap=convTurns.slice(),html=$("convLog").innerHTML;convTurns.length=0;$("convLog").innerHTML="";$("convSt").textContent="";snapUndo(t("clrChatOk"),()=>{convTurns.length=0;snap.forEach(x=>convTurns.push(x));$("convLog").innerHTML=html})};
function turn(isMe){if(!SR){showWarn(t("nomic"));return}if(from.value==="auto"||from.value===to.value){}
try{cRec&&cRec.abort()}catch(e){}speechSynthesis.cancel();
const sl=isMe?from.value:to.value,tl=isMe?to.value:from.value;
const meBtn=isMe?$("spkA"):$("spkB");cRec=new SR();cRec.lang=bcp(sl);cRec.interimResults=true;cRec.continuous=false;let got="";
cRec.onstart=()=>{meBtn.classList.add("live");$("convSt").textContent=t("listening")};
cRec.onresult=e=>{got="";for(let i=0;i<e.results.length;i++)got+=e.results[i][0].transcript;$("convSt").textContent=t("heard")+got};
cRec.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed")showWarn(t("micdeny"))};
cRec.onend=async()=>{meBtn.classList.remove("live");got=got.trim();if(!got){$("convSt").textContent="";return}$("convSt").textContent=t("translating");
try{const c=new AbortController();const t0=performance.now();const r=await tr(got,sl,tl,c.signal);showWarn("");const tt=toneFix(r.text,tl,tone);convAdd(isMe?t("me"):t("them"),got,tt,isMe);$("convSt").textContent="⚡ "+Math.round(performance.now()-t0)+" "+t("ms");
if(autoSay&&"speechSynthesis" in window){const u=new SpeechSynthesisUtterance(tt);u.lang=bcp(tl);u.rate=rateOf();const v=voiceFor(u.lang);if(v)u.voice=v;else showWarn(t("novoice"));speechSynthesis.speak(u)}}
catch(e){showWarn(e.message==="off"?t("off"):t("fail"));$("convSt").textContent=""}};
try{cRec.start()}catch(e){}}
async function typedTurn(){const x=$("ctext").value.trim();if(!x)return;$("ctext").value="";if(from.value==="auto"||from.value===to.value)return;
const sl=from.value,tl=to.value;$("convSt").textContent=t("translating");const t0=performance.now();
try{const c=new AbortController();const r=await tr(x,sl,tl,c.signal);const tt=toneFix(r.text,tl,tone);convAdd(t("me"),x,tt,true);$("convSt").textContent="⚡ "+Math.round(performance.now()-t0)+" "+t("ms");
if(autoSay&&"speechSynthesis" in window){const u=new SpeechSynthesisUtterance(tt);u.lang=bcp(tl);u.rate=rateOf();const v=voiceFor(u.lang);if(v)u.voice=v;speechSynthesis.speak(u)}}
catch(e){showWarn(e.message==="off"?t("off"):t("fail"));$("convSt").textContent=""}}
$("csend").onclick=typedTurn;
$("ctext").addEventListener("keydown",e=>{if(e.key==="Enter")typedTurn()});
$("csay").classList.toggle("pri",autoSay);
$("spkA").onclick=()=>turn(true);$("spkB").onclick=()=>turn(false);
$("tone").addEventListener("change",e=>{tone=e.target.value;localStorage.setItem("ztone",tone);toneMsg();run()});
$("dFrom").addEventListener("change",e=>{if(from.value!=="auto")localStorage.setItem("zloc_"+from.value,e.target.value)});
$("dTo").addEventListener("change",e=>{localStorage.setItem("zloc_"+to.value,e.target.value)});
/* camera OCR */
const TESS={"ar":"ara","en":"eng","fr":"fra","es":"spa","de":"deu","it":"ita","tr":"tur","ru":"rus","pt":"por","hi":"hin","ur":"urd","id":"ind","zh-CN":"chi_sim","ja":"jpn","ko":"kor","nl":"nld","pl":"pol","uk":"ukr","fa":"fas","he":"heb","sv":"swe","el":"ell","th":"tha","vi":"vie","bn":"ben","sw":"swa","fil":"tgl","ms":"msa","ta":"tam","te":"tel","mr":"mar","ro":"ron","cs":"ces","hu":"hun","da":"dan","fi":"fin","no":"nor","zh-TW":"chi_tra","af":"afr","am":"amh"};
let tessLib=null;
function loadJs(u){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function rotBlob(file,deg){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{try{const c=document.createElement("canvas");const sw=deg%180!==0;c.width=sw?img.height:img.width;c.height=sw?img.width:img.height;const x=c.getContext("2d");x.translate(c.width/2,c.height/2);x.rotate(deg*Math.PI/180);x.drawImage(img,-img.width/2,-img.height/2);c.toBlob(b=>b?res(b):rej(new Error("blob")),"image/png")}catch(e){rej(e)}};img.onerror=()=>rej(new Error("img"));img.src=URL.createObjectURL(file)})}
async function ocr(file,codeOverride,rot){keepAwake(true);try{
if(!tessLib){$("camSt").textContent=t("camLoad");await loadJs("https://cdn.jsdelivr.net/npm/tesseract.js@5.0.5/dist/tesseract.min.js");tessLib=window.Tesseract}
let src2=file;if(rot){try{src2=await rotBlob(file,rot)}catch(e){src2=file}}
const code=codeOverride||(from.value==="auto"?(L==="ar"?"ar":"en"):from.value);const tl=TESS[code]||"eng";
const r=await tessLib.recognize(src2,tl,{logger:m=>{if(m.status==="recognizing text")$("camSt").textContent=t("camOcr")+" "+Math.round(m.progress*100)+"%"}});
return (r&&r.data&&r.data.text||"").trim()
}finally{keepAwake(false)}}
$("mCam").onclick=()=>setMode("cam");
$("camPick").onclick=()=>$("camFile").click();
let camBlob=null,camRot=0;
$("camFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;camBlob=f;camRot=0;
const img=$("camImg");img.src=URL.createObjectURL(f);img.style.display="block";img.style.transform="";
$("camText").value="";$("camEd").classList.add("hide");$("camSt").textContent=t("camOcr");
try{const text=await ocr(f,null,0).catch(e=>{throw new Error(e&&e.message==="off"?"off":"ocr")});
if(!text){$("camSt").textContent=t("camOcrFail");return}
$("camText").value=text;$("camEd").classList.remove("hide");$("camSt").textContent=t("camEdit");showWarn("")}
catch(err){$("camSt").textContent=(err&&err.message==="off")?t("camNet"):t("camOcrFail")}});
$("camRot").onclick=async()=>{if(!camBlob)return;camRot=(camRot+90)%360;$("camImg").style.transform="rotate("+camRot+"deg)";
$("camSt").textContent=t("camOcr");try{const text=await ocr(camBlob,null,camRot);if(text){$("camText").value=text;$("camSt").textContent=t("camEdit")}}catch(e){$("camSt").textContent=t("camOcrFail")}};
$("camGo").onclick=()=>{const v=$("camText").value.trim();if(!v)return;$("src").value=v;setMode("text");run();$("camSt").textContent="";grow()};
(function(){const s=$("camLang");if(!s)return;const a=document.createElement("option");a.value="auto";a.textContent=t("camAuto");s.appendChild(a);
Object.keys(TESS).forEach(k=>{const l=LANGS.find(x=>x[0]===k);const o=document.createElement("option");o.value=k;o.textContent=l?l[1]:k;s.appendChild(o)})})();
/* settings */
function applyFs(){document.documentElement.style.setProperty("--fs",localStorage.getItem("zfont")||"1")}
applyFs();
$("rm").onclick=()=>{const off=localStorage.getItem("zrm")==="off";localStorage.setItem("zrm",off?"on":"off");$("rm").textContent="";run()};
function sysLight(){try{return matchMedia("(prefers-color-scheme: light)").matches}catch(e){return false}}
function applyTh(){let v=localStorage.getItem("ztheme")||"dark";if(v==="auto")v=sysLight()?"light":"dark";document.documentElement.dataset.theme=v}
try{matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{if((localStorage.getItem("ztheme")||"dark")==="auto")applyTh()})}catch(e){}
applyTh();$("thSel").value=localStorage.getItem("ztheme")||"dark";
$("thSel").onchange=e=>{localStorage.setItem("ztheme",e.target.value);applyTh()};
$("fsSel").value=localStorage.getItem("zfont")||"1";
$("fsSel").onchange=e=>{localStorage.setItem("zfont",e.target.value);applyFs()};
function syncRate(){const r=rateOf(to.value);$("rateR").value=String(r);$("rateV").textContent=r+"x";try{$("rateLbl").textContent=t("setRate")+" ("+(LANGS.find(x=>x[0]===to.value)||[0,to.value])[1]+")"}catch(e){}}
syncRate();
$("rateR").oninput=e=>{const b=String(to.value).split("-")[0];localStorage.setItem("zrate_"+b,e.target.value);localStorage.setItem("zrate",e.target.value);$("rateV").textContent=(parseFloat(e.target.value)||1)+"x"};
to.addEventListener("change",syncRate);
function fillVoices(){const s=$("voiceSel");s.innerHTML="";const b=bcp(to.value);const o=document.createElement("option");o.value="";o.textContent=t("voiceAuto");s.appendChild(o);
if(!("speechSynthesis" in window)){s.disabled=true;return}s.disabled=false;
const p=b.toLowerCase().replace("_","-").slice(0,2);const pref=localStorage.getItem("zvoice_"+b);
speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().replace("_","-").startsWith(p)).forEach(v=>{const op=document.createElement("option");op.value=v.voiceURI;op.textContent=v.name+(v.localService?"":" · cloud");s.appendChild(op)});
s.value=pref||""}
$("voiceSel").onchange=e=>{const b=bcp(to.value);if(e.target.value)localStorage.setItem("zvoice_"+b,e.target.value);else localStorage.removeItem("zvoice_"+b)};
to.addEventListener("change",fillVoices);
if("speechSynthesis" in window){speechSynthesis.onvoiceschanged=fillVoices;fillVoices()}
async function ping(url){const t0=performance.now();const c=new AbortController();const tm=setTimeout(()=>c.abort(),6000);
try{const r=await fetch(url,{signal:c.signal});clearTimeout(tm);if(!r.ok)return{ok:false};const j=await r.json();const txt=Array.isArray(j)?(j[0]&&j[0][0]&&j[0][0][0]||""):(j.responseData&&j.responseData.translatedText||"");if(!txt||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(txt))return{ok:false};return{ok:true,ms:Math.round(performance.now()-t0)}}catch(e){clearTimeout(tm);return{ok:false}}}
$("svcTest").onclick=async()=>{const out=$("svcOut");out.innerHTML="";out.textContent=t("svcTesting");
const tests=[["Google Translate","https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=en&tl=ar&q=hello"],["Google (backup)","https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&dt=t&sl=en&tl=ar&q=hello"],["MyMemory","https://api.mymemory.translated.net/get?q=hello&langpair=en|ar"]];
const rows=await Promise.all(tests.map(async x=>{const r=await ping(x[1]);return'<div class="svc">'+(r.ok?'<span class="ok">✓</span> '+x[0]+': '+t("svcOK")+' ('+r.ms+' '+t("ms")+')':'<span class="bad">✗</span> '+x[0]+': '+t("svcDown"))+'</div>'}));
out.innerHTML=rows.join("");if(rows.some(r=>r.includes("bad"))){const d=document.createElement("div");d.className="svc";d.textContent=t("svcUp");out.appendChild(d)}};
$("clrHist").onclick=()=>{const s=localStorage.getItem("zhist");localStorage.removeItem("zhist");renderHist();$("clrHist").textContent=t("clrDone");setTimeout(()=>$("clrHist").textContent=t("clrHist"),1500);snapUndo(t("clrHistOk"),()=>{if(s!==null)localStorage.setItem("zhist",s);renderHist()})};
$("clrFavs").onclick=()=>{const s=localStorage.getItem("zfavs");localStorage.removeItem("zfavs");renderSaved();$("clrFavs").textContent=t("clrDone");setTimeout(()=>$("clrFavs").textContent=t("clrFavs"),1500);snapUndo(t("clrFavsOk"),()=>{if(s!==null)localStorage.setItem("zfavs",s);renderSaved()})};
$("clrAll").onclick=()=>{if(!confirm(t("clrSure")))return;try{if("caches" in window)caches.keys().then(k=>k.forEach(x=>caches.delete(x)))}catch(e){}localStorage.clear();location.reload()};
$("mSet").onclick=()=>{setMode("set");renderStats();diag();syncRate()};
try{if(!new URL(location.href).searchParams.get("mode"))setMode(localStorage.getItem("zmode")||"conv")}catch(e){setMode("conv")}
try{const u2=new URL(location.href);const pm=u2.searchParams;
if(pm.get("mode"))setMode(pm.get("mode")==="cam"?"cam":pm.get("mode")==="conv"?"conv":"text");
if(pm.get("text")){setMode("text");$("src").value=pm.get("text");grow();run();history.replaceState({},"",location.pathname)}}catch(e){}
/* ================= batch F: 2.30.0 - 2.39.0 ================= */
Object.assign(S.ar,{paste:"الصق",pasteNo:"المتصفح مش سامح باللصق. الصق بإيدك في المربع.",pasteNone:"الحافظة فاضية.",both:"نسخ الاتنين",bothOk:"اتنسخ الاتنين ✓",txtOk:"الملف اتحفظ",digLbl:"شكل الأرقام",digAuto:"زي ما هي",digAr:"أرقام عربية ٠١٢",digLat:"أرقام إنجليزية 012",tashLbl:"التشكيل في العربي",tashAuto:"سيبها زي ما هي",tashStrip:"شيل التشكيل",engLbl:"محرك الترجمة",engAuto:"تلقائي (الأسرع)",engG:"Google بس",engM:"MyMemory بس",toolsTitle:"أدوات إضافية",leakN:"كلمات ما اتترجمتش:",numN:"أرقام ناقصة في الترجمة:",fixedBy:"اتظبطت بمحرك تاني",shareTxt:"مشاركة النص"});
Object.assign(S.en,{paste:"Paste",pasteNo:"Browser blocked clipboard read. Paste it in the box yourself.",pasteNone:"Clipboard is empty.",both:"Copy both",bothOk:"Both copied ✓",txtOk:"File saved",digLbl:"Digit style",digAuto:"Leave as is",digAr:"Arabic digits ٠١٢",digLat:"Western digits 012",tashLbl:"Arabic diacritics",tashAuto:"Leave as is",tashStrip:"Strip diacritics",engLbl:"Translation engine",engAuto:"Auto (fastest)",engG:"Google only",engM:"MyMemory only",toolsTitle:"Extra tools",leakN:"Untranslated words:",numN:"Numbers missing from translation:",fixedBy:"fixed by second engine",shareTxt:"Share text"});
/* 2.32.0 digit style | 2.33.0 diacritics */
function digFix(x){const m=localStorage.getItem("zdig")||"auto";if(m==="auto")return x;
const toLat=y=>y.replace(/[\u0660-\u0669]/g,d=>String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d)));
const toAr=y=>y.replace(/[0-9]/g,d=>"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]);
if(m==="ar")return toAr(toLat(x));return toLat(x)}
function tashFix(x){if(localStorage.getItem("ztash")!=="on")return x;return x.replace(/[\u064B-\u0652\u0670]/g,"")}
/* 2.37.0 untranslated-word check | 2.38.0 number guard */
function leakCheck(src,tt,tl){if(String(tl).split("-")[0]!=="ar")return[];const allow=new Set((String(src).match(/[A-Za-z]{2,}/g)||[]).map(w=>w.toLowerCase()));
return (String(tt).match(/[A-Za-z]{4,}/g)||[]).filter(w=>!allow.has(w.toLowerCase())&&!/^(http|www|zeko|google|mymemory)/i.test(w)).slice(0,4)}
function numGuard(src,tt){const a=String(src).match(/\d+/g)||[];const b=new Set((String(tt).match(/\d+/g)||[]).map(x=>String(+x)));return a.filter(x=>!b.has(String(+x))).slice(0,3)}
function zNote(m,swapped){const el=$("znote");if(!el)return;el.textContent=m?(m+(swapped?" · "+t("fixedBy"):"")):"";el.style.color=m?"var(--err)":"var(--mut)"}
async function repair(src,sl,tl,tt){const leak=leakCheck(src,tt,tl),miss=numGuard(src,tt);if(!leak.length&&!miss.length)return{tt,leak,miss};
const s0=(sl==="auto")?(/[\u0600-\u06FF]/.test(src)?"ar":"en"):sl;
try{const ac=new AbortController();const r2=await mym(src,s0,tl,ac.signal);const t2=digFix(tashFix(postCase(toneFix(r2.text,tl,tone),src)));
const l2=leakCheck(src,t2,tl),m2=numGuard(src,t2);
if(l2.length+m2.length<leak.length+miss.length)return{tt:t2,leak:l2,miss:m2,swapped:true}}catch(e){}
return{tt,leak,miss}}
function zBtn(id,txt){const b=document.createElement("button");b.className="btn";b.id=id;b.textContent=txt;return b}
/* 2.30.0 paste from clipboard */
function zPaste(){const b=zBtn("paste","📋 "+t("paste"));$("clr").after(b);
b.onclick=async()=>{try{const x=await navigator.clipboard.readText();if(!x){showWarn(t("pasteNone"));return}$("src").value=x;updCnt();grow();run()}catch(e){showWarn(t("pasteNo"))}}}
/* 2.34.0 copy both | 2.35.0 save .txt | 2.36.0 share text */
function zOutTools(){const cb=zBtn("both","⧉⧉ "+t("both"));$("img").after(cb);
cb.onclick=()=>{const a=$("src").value.trim(),b=$("out").textContent.trim();if(!a&&!b)return;const x=a+"\n\n— "+t("trLabel")+" —\n\n"+b;
(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>showWarn(t("bothOk"))).catch(()=>{try{const ta=document.createElement("textarea");ta.value=x;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();showWarn(t("bothOk"))}catch(e){showWarn(t("copyfail"))}})};
const tb=zBtn("txt","⬇ .txt");cb.after(tb);
tb.onclick=()=>{const b=$("out").textContent.trim();if(!b||$("out").classList.contains("ph")){showWarn(t("copyNone"));return}dlFile("zeko-"+stamp()+".txt",$("src").value.trim()+"\n\n"+b,"text/plain");showWarn(t("txtOk"))};
const sb=zBtn("sht","↗ "+t("shareTxt"));tb.after(sb);
sb.onclick=async()=>{const b=$("out").textContent.trim();if(!b||$("out").classList.contains("ph")){showWarn(t("copyNone"));return}
try{if(navigator.share){await navigator.share({text:b});return}await navigator.clipboard.writeText(b);showWarn(t("copied"))}catch(e){}}}
/* 2.31.0 engine picker + settings */
function zTools(){const box=document.createElement("div");box.className="box";
const ti=document.createElement("p");ti.className="title";ti.textContent=t("toolsTitle");box.appendChild(ti);
const mk=(lbl,id,opts,key,def)=>{const l=document.createElement("label");l.className="meta";l.textContent=lbl;box.appendChild(l);
const sel=document.createElement("select");sel.id=id;opts.forEach(o=>{const op=document.createElement("option");op.value=o[0];op.textContent=o[1];sel.appendChild(op)});
sel.value=localStorage.getItem(key)||def;sel.onchange=()=>localStorage.setItem(key,sel.value);box.appendChild(sel)};
mk(t("engLbl"),"engSel",[["auto",t("engAuto")],["gtx",t("engG")],["mym",t("engM")]],"zeng","auto");
mk(t("digLbl"),"digSel",[["auto",t("digAuto")],["ar",t("digAr")],["lat",t("digLat")]],"zdig","auto");
mk(t("tashLbl"),"tashSel",[["off",t("tashAuto")],["on",t("tashStrip")]],"ztash","off");
mk(t("nameLbl"),"nameSel",[["off",t("nameOff")],["on",t("nameOn")]],"zname","off");
$("setMode").appendChild(box)}
function zNoteEl(){const o=$("ostat");if(!o)return;const d=document.createElement("div");d.className="meta";d.id="znote";o.after(d)}
function zLabels(){if($("paste"))$("paste").textContent="📋 "+t("paste");if($("both"))$("both").textContent="⧉⧉ "+t("both");if($("sht"))$("sht").textContent="↗ "+t("shareTxt")}
try{const _au=applyUI;applyUI=function(){_au();zLabels()}}catch(e){}
/* ================= batch G: 2.40.0 - 2.49.0 ================= */
Object.assign(S.ar,{nameLbl:"حفظ الأسماء الأجنبية زي ما هي",nameOff:"لأ، ترجمها",nameOn:"أيوة، سيبها إنجليزي",dialEg:"مصري",dialMsa:"فصحى",gMiss:"مصطلحات القاموس مش ظاهرة في الترجمة:",fastest:"أسرع محرك عندك:",pendOk:"النت رجع، بترجم اللي كان مستني."});
Object.assign(S.en,{nameLbl:"Keep foreign names untranslated",nameOff:"No, translate them",nameOn:"Yes, keep as-is",dialEg:"Egyptian",dialMsa:"MSA",gMiss:"Glossary terms missing from output:",fastest:"Fastest engine for you:",pendOk:"Back online, translating what was waiting."});
/* 2.40.0 protect multi-word proper names (English source) */
const NAME_BLOCK=/^(good morning|good evening|good night|thank you|how are you|see you|excuse me|i am|let us|of course|new york|united states|united kingdom)$/i;
function nameMask(q){const toks=[];if(localStorage.getItem("zname")!=="on")return{out:q,toks};if(!/^[A-Za-z]/.test(q))return{out:q,toks};
const out=q.replace(/(?<![.!?]\s)(?<!\n)(?<!^)\b([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})+)\b/g,(m)=>{if(NAME_BLOCK.test(m))return m;toks.push(m);return " zqx"+(toks.length-1)+"pqz "});
return{out,toks}}
/* 2.41.0 glossary consistency */
function glossCheck(src,tt){const miss=[];try{gloss().forEach(x=>{if(x.on===false||!x.a||!x.b)return;const a=String(x.a).toLowerCase(),b=String(x.b).toLowerCase();
if(String(src).toLowerCase().includes(a)&&!String(tt).toLowerCase().includes(b))miss.push(x.b)})}catch(e){}return miss.slice(0,3)}
/* 2.42.0 Egyptian dialect badge */
function dialectOf(q){if(!/[\u0600-\u06FF]/.test(q))return"";return /(عايز|عاوز|إيه|فيه|فين|إزاي|ازاي|دلوقتي|بكرة|النهارده|قوي|بتاع|عشان|مش|كده|أوي|اوي|خالص|يعني|بقى)/.test(q)?t("dialEg"):t("dialMsa")}
/* 2.48.0 fastest engine */
function fastestEng(){const st=stats();let best=null;Object.keys(st).forEach(k=>{const o=st[k];if(!o||!o.n||!o.t)return;if(k==="cache"||k==="pbx")return;const avg=o.t/o.n;if(!best||avg<best.ms)best={k,ms:Math.round(avg)}});return best}
/* 2.49.0 offline queue */
function pendSet(v){try{if(v)localStorage.setItem("zpend",JSON.stringify(v));else localStorage.removeItem("zpend")}catch(e){}}
function pendGet(){try{return JSON.parse(localStorage.getItem("zpend")||"null")}catch(e){return null}}
window.addEventListener("online",()=>{const p2=pendGet();if(p2){showWarn(t("pendOk"));pendSet(null);try{$("src").value=p2.q;from.value=p2.sl;to.value=p2.tl;refreshOpts();run()}catch(e){}}});
/* 2.44.0 connection warmup on first focus */
let warmed=false;
function warmup(){if(warmed)return;warmed=true;try{const ac=new AbortController();gtx("hello","en","ar","gtx",ac.signal).catch(()=>{});}catch(e){}}
$("src").addEventListener("focus",warmup,{once:true});
/* 2.45.0 conversation persistence */
function convSave(){try{localStorage.setItem("zconv",JSON.stringify(convTurns.slice(0,60)))}catch(e){}}
function convRestore(){try{const a=JSON.parse(localStorage.getItem("zconv")||"[]");if(!a.length)return;a.slice().reverse().forEach(x=>convAdd(x.me?t("me"):t("them"),x.orig,x.out,x.me))}catch(e){}}
/* ================= batch H: 2.50.0 - 2.59.0 ================= */
Object.assign(S.ar,{tmHit:"من السجل",callPhr:"عبارات مكالمة",repeat:"أعد آخر جملة",summary:"ملخص الحوار",glExp:"تصدير القاموس",glImp:"استيراد قاموس",histCsv:"تصدير السجل CSV",prog:"بترجم",second:"رأي تاني",slower:"أبطأ",faster:"أسرع"});
Object.assign(S.en,{tmHit:"From history",callPhr:"Call phrases",repeat:"Repeat last",summary:"Conversation summary",glExp:"Export glossary",glImp:"Import glossary",histCsv:"Export history CSV",prog:"Translating",second:"Second opinion",slower:"Slower",faster:"Faster"});
/* 2.50.0 translation memory suggestion */
function tmMatch(q,tl){let best=null;try{hist().forEach(x=>{if(x.tl!==tl)return;const sc=sim(q,x.a);if(sc>=0.85&&(!best||sc>best.sc))best={a:x.a,b:x.b,sc}})}catch(e){}return best}
/* 2.57.0 history CSV */
function histCsv(){const rows=[["source","translation","from","to","when"]];hist().slice().reverse().forEach(x=>{rows.push([x.a,x.b,x.sl||"",x.tl||"",new Date(x.at||Date.now()).toISOString()])});
return rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n")}
/* 2.58.0 conversation summary */
function convSummary(){const rows=convTurns.slice().reverse();if(!rows.length)return"";return rows.map((x,i)=>(i+1)+". "+(x.me?t("me"):t("them"))+": "+x.out).join("\n")}
/* 2.56.0 glossary import/export */
function glExport(){try{dlFile("zeko-glossary-"+stamp()+".json",JSON.stringify(gloss(),null,1),"application/json");showWarn(t("txtOk"))}catch(e){}}
function glImport(){const inp=document.createElement("input");inp.type="file";inp.accept=".json,application/json";inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const a=JSON.parse(rd.result);if(!Array.isArray(a))throw 0;const cur=gloss();a.forEach(x=>{if(x&&x.a&&x.b&&!cur.some(y=>y.a===x.a))cur.push({a:x.a,b:x.b,on:true})});saveGloss(cur);run()}catch(e){showWarn(t("bkBad"))}};rd.readAsText(f)};inp.click()}
/* 2.51.0 call phrases + 2.54.0 repeat + 2.59.0 speed in conversation */
const CALLP=[["استنى لحظة من فضلك","One moment please"],["ممكن تعيد اللي قلته؟","Could you repeat that?"],["اتكلم أبطأ لو سمحت","Please speak slower"],["ممكن تكتبها لي؟","Could you write it down?"],["مش فاهم، ممكن توضيح؟","I don't understand, can you explain?"]];
function convTools(){const host=$("convMode");if(!host)return;const box=document.createElement("div");box.className="box";
const ti=document.createElement("p");ti.className="title";ti.textContent=t("callPhr");box.appendChild(ti);
const row=document.createElement("div");row.className="row";
CALLP.forEach(pr=>{const b=document.createElement("button");b.className="btn ph";b.dir="auto";
b.textContent=/[\u0600-\u06FF]/.test(pr[0])&&String(to.value).split("-")[0]!=="ar"?pr[1]:pr[0];
b.onclick=()=>{const txt=b.textContent;convAdd(t("me"),txt,txt,true);try{sayOut(txt,bcp(to.value))}catch(e){}};
row.appendChild(b)});
box.appendChild(row);
const row2=document.createElement("div");row2.className="row";
const rb=document.createElement("button");rb.className="btn";rb.textContent="↺ "+t("repeat");rb.onclick=()=>{const last=convTurns[0];if(!last)return;try{sayOut(last.out,bcp(last.me?to.value:from.value))}catch(e){}};
row2.appendChild(rb);
const sb2=document.createElement("button");sb2.className="btn";sb2.textContent="− "+t("slower");sb2.onclick=()=>{const b=String(to.value).split("-")[0];const r=Math.max(0.5,rateOf(to.value)-0.1);localStorage.setItem("zrate_"+b,r.toFixed(1));syncRate();try{sayOut(convTurns[0]?convTurns[0].out:"",bcp(to.value))}catch(e){}};
row2.appendChild(sb2);
const fb=document.createElement("button");fb.className="btn";fb.textContent="+ "+t("faster");fb.onclick=()=>{const b=String(to.value).split("-")[0];const r=Math.min(2,rateOf(to.value)+0.1);localStorage.setItem("zrate_"+b,r.toFixed(1));syncRate();try{sayOut(convTurns[0]?convTurns[0].out:"",bcp(to.value))}catch(e){}};
row2.appendChild(fb);
const mb=document.createElement("button");mb.className="btn";mb.textContent="≡ "+t("summary");mb.onclick=()=>{const x=convSummary();if(!x){showWarn(t("chatEmpty"));return}try{navigator.clipboard.writeText(x);showWarn(t("copied"))}catch(e){}};
row2.appendChild(mb);
box.appendChild(row2);host.appendChild(box)}
/* 2.52.0 mic level meter */
function micMeter(){if($("lvl"))return;const d=document.createElement("div");d.id="lvl";d.style.cssText="height:4px;border-radius:2px;background:var(--line);margin:6px 2px;overflow:hidden;display:none";
const i2=document.createElement("div");i2.style.cssText="height:100%;width:0;background:linear-gradient(90deg,var(--acc),var(--acc2));transition:width .08s";
d.appendChild(i2);const mic=$("mic");if(mic&&mic.parentNode)mic.parentNode.insertBefore(d,mic.nextSibling);
try{const st=async()=>{try{const ms=await navigator.mediaDevices.getUserMedia({audio:true});const ac=new (window.AudioContext||window.webkitAudioContext)();const an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(ms).connect(an);
const buf=new Uint8Array(an.frequencyBinCount);d.style.display="block";
const tick=()=>{an.getByteFrequencyData(buf);let sum=0;for(let i3=0;i3<buf.length;i3++)sum+=buf[i3];const v=Math.min(100,Math.round(sum/buf.length*2.2));i2.style.width=v+"%";if(recOn)requestAnimationFrame(tick);else{d.style.display="none";ms.getTracks().forEach(t2=>t2.stop())}};tick()}catch(e){}};
window.__micStart=st}catch(e){}}
/* 2.55.0 progress */
function progSet(a,b){try{const el=$("prog");if(!el)return;el.textContent=(a&&b)?(t("prog")+" "+a+"/"+b):""}catch(e){}}
/* ================= batch I: 2.60.0 - 2.69.0 ================= */
Object.assign(S.ar,{advT:"إعدادات متقدمة",findHist:"دوّر في السجل…",editOut:"تعديل الترجمة",editSave:"احفظ التصحيح",editOk:"اتحفظ التصحيح ✓",addGloss:"ضيفه للقاموس؟",silLbl:"مدة السكون (ثانية)",tmoLbl:"مهلة الطلب (ثانية)",retLbl:"عدد المحاولات",qualLbl:"تقرير الجودة",privLbl:"وضع الخصوصية",privOn:"مش بحفظ حاجة على الجهاز",privOff:"بحفظ السجل والكاش"});
Object.assign(S.en,{advT:"Advanced settings",findHist:"Search history…",editOut:"Edit translation",editSave:"Save correction",editOk:"Correction saved ✓",addGloss:"Add to glossary?",silLbl:"Silence timeout (s)",tmoLbl:"Request timeout (s)",retLbl:"Retry attempts",qualLbl:"Quality report",privLbl:"Privacy mode",privOn:"Nothing saved on this device",privOff:"History and cache are saved"});
/* 2.60.0 place names */
const PLACES={"cairo airport":"مطار القاهرة","cairo":"القاهرة","alexandria":"الإسكندرية","giza":"الجيزة","egypt":"مصر","the nile":"النيل","saudi arabia":"السعودية","dubai":"دبي","riyadh":"الرياض","jeddah":"جدة","doha":"الدوحة","kuwait":"الكويت","london":"لندن","paris":"باريس","istanbul":"إسطنبول","new york":"نيويورك","hurghada":"الغردقة","sharm el sheikh":"شرم الشيخ","luxor":"الأقصر","aswan":"أسوان"};
function placeFix(x,tl){if(String(tl).split("-")[0]!=="ar")return x;let o=String(x);
Object.keys(PLACES).sort((a,b)=>b.length-a.length).forEach(k=>{const rx=new RegExp("(?<![A-Za-z])("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![A-Za-z])","gi");o=o.replace(rx,PLACES[k])});return o}
/* 2.61.0 negation preservation */
function hasNeg(x){return /(\bnot\b|\bno\b|\bnever\b|\bdon't\b|\bdoesn't\b|\bdidn't\b|\bcan't\b|\bcannot\b|\bwon't\b|مش|لا |ما |غير |أبدا|أبداً|ليس|مفيش)/i.test(String(x))}
function negBad(src,out){return hasNeg(src)&&!hasNeg(out)}
/* 2.62.0 punctuation */
function punctFix(x,src,tl){let o=String(x);const ar=String(tl).split("-")[0]==="ar";
if(/[?؟]\s*$/.test(String(src).trim())&&!/[?؟]\s*$/.test(o.trim()))o=o.trimEnd()+(ar?"؟":"?");
if(/[.!]\s*$/.test(String(src).trim())&&!/[.!؟?]\s*$/.test(o.trim()))o=o.trimEnd()+".";
return o}
/* 2.63.0 time / AM-PM */
function timeFix(x,tl){let o=String(x);const ar=String(tl).split("-")[0]==="ar";
if(ar){o=o.replace(/\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)\b/g,(m,h,mi,ap)=>{const H=+h%12+((ap.toUpperCase()==="PM")?12:0);return (H<10?"0"+H:""+H)+":"+(mi||"00")});
o=o.replace(/\b(\d{1,2}):(\d{2})\b/g,(m,h,mi)=>{const H=+h;const suf=H<12?"صباحًا":H<17?"ظهرًا":"مساءً";const h12=H%12===0?12:H%12;return h12+":"+mi+" "+suf})}
else{o=o.replace(/\b(\d{1,2}):(\d{2})\s*(صباحًا|صباحا|ظهرًا|ظهرا|مساءً|مساء)\b/g,(m,h,mi,sf)=>{const H=+h;const pm=/مساء|ظهر/.test(sf);return (pm?H+12:H)+":"+mi});}
return o}
/* 2.68.0 session quality */
const SESS={n:0,agree:[],eng:{},cache:0};
function sessAdd(sc,prov,cached){try{SESS.n++;if(typeof sc==="number")SESS.agree.push(sc);if(prov)SESS.eng[prov]=(SESS.eng[prov]||0)+1;if(cached)SESS.cache++}catch(e){}}
function sessReport(){const a=SESS.agree;const avg=a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
const engs=Object.keys(SESS.eng).map(k=>statName(k)+": "+SESS.eng[k]).join(" · ")||"—";
return t("qualLbl")+": "+SESS.n+" · "+t("conf")+" "+avg+"% · "+engs+" · cache "+SESS.cache}
/* 2.69.0 privacy mode */
function privOn(){return localStorage.getItem("zpriv")==="on"}
/* 2.65.0 editable output */
function editOut(){const o=$("out");if(!o||o.classList.contains("ph"))return;o.contentEditable="true";o.focus();o.style.outline="1px dashed var(--acc2)";
let bar=$("editBar");if(!bar){bar=document.createElement("div");bar.id="editBar";bar.className="row";o.after(bar);
const b=document.createElement("button");b.className="btn pri";b.id="editSave";b.textContent=t("editSave");bar.appendChild(b);
const g=document.createElement("button");g.className="btn";g.id="editGloss";g.textContent=t("addGloss");bar.appendChild(g);
b.onclick=()=>{const val=o.textContent.trim();o.contentEditable="false";o.style.outline="";try{const h=hist();if(h[0]){h[0].b=val;localStorage.setItem("zhist",JSON.stringify(h));renderHist()}}catch(e){}showWarn(t("editOk"))};
g.onclick=()=>{const val=o.textContent.trim();const q=$("src").value.trim();try{const gg=gloss();gg.unshift({a:q.slice(0,60),b:val.slice(0,60),on:true});saveGloss(gg)}catch(e){}showWarn(t("editOk"))}}}
/* ---------- 2.10-2.13 wiring ---------- */
$("gAdd").onclick=()=>{const a=$("gA").value.trim(),b=$("gB").value.trim();if(!a||!b)return;const g=gloss().filter(x=>!(x.a===a&&x.b===b));g.unshift({a,b,on:true});saveGloss(g);$("gA").value="";$("gB").value="";run()};
$("gA").addEventListener("keydown",e=>{if(e.key==="Enter")$("gAdd").click()});
$("gB").addEventListener("keydown",e=>{if(e.key==="Enter")$("gAdd").click()});
$("img").onclick=shareImg;
$("bkOut").onclick=exportAll;
$("bkIn").onclick=()=>$("bkFile").click();
$("bkFile").addEventListener("change",e=>{const f=e.target.files[0];if(f)importAll(f)});
$("src").addEventListener("input",updCnt);
try{$("ver").textContent=t("ver")+" "+VER}catch(e){}
renderGloss();updCnt();
$("statClr").onclick=()=>{localStorage.removeItem("zstats");renderStats();diag()};
$("diagRun").onclick=()=>{diag();showWarn("")};
$("cacheClr").onclick=()=>{try{localStorage.removeItem("zcache");TC.clear()}catch(e){}diag();showWarn(t("cacheClrOk"))};
$("confSel").value=localStorage.getItem("zconf")||"off";
$("confSel").onchange=e=>{localStorage.setItem("zconf",e.target.value);if(e.target.value!=="on")$("conf").textContent="";else run()};
renderStats();
/* ---------- 2.29.0 diagnostics ---------- */
function storeBytes(){let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(String(k).length+String(localStorage.getItem(k)||"").length)*2}}catch(e){}return n}
function diag(){const el=$("diagOut");if(!el)return;const st=stats();const tot=Object.keys(st).reduce((a,k)=>a+(st[k].n||0),0);
let cache=0;try{cache=Object.keys(JSON.parse(localStorage.getItem("zcache")||"{}")).length}catch(e){}
const sw=("serviceWorker" in navigator)?(navigator.serviceWorker.controller?t("diagOn"):t("diagIdle")):t("diagOff");
const rows=[[t("ver"),VER],[t("diagStore"),(storeBytes()/1024).toFixed(1)+" KB"],[t("diagCache"),cache+" "+t("diagItems")],[t("diagTrans"),tot],[t("diagSw"),sw]];
el.innerHTML="";rows.forEach(r2=>{const d=document.createElement("div");d.className="svc";d.textContent=r2[0]+": "+r2[1];el.appendChild(d)})}
/* ---------- 2.23.0 keyboard shortcuts ---------- */
function keysSheet(){const el=$("keysBox");if(!el||el.dataset.done)return;el.dataset.done="1";el.innerHTML="";
const rows=[[t("kTrans"),"Ctrl / ⌘ + Enter"],[t("kSpeak"),"Ctrl / ⌘ + Shift + S"],[t("kCopy"),"Ctrl / ⌘ + Shift + C"],[t("kModes"),"Alt + 1 … 4"],[t("kEsc"),"Esc"],[t("kHelp"),"?"]];
rows.forEach(r2=>{const d=document.createElement("div");d.className="svc";d.textContent=r2[0]+" — "+r2[1];el.appendChild(d)})}
document.addEventListener("keydown",e=>{const tag=(e.target&&e.target.tagName||"").toLowerCase();const typing=tag==="input"||tag==="textarea";
const mod=e.ctrlKey||e.metaKey;
if(mod&&e.key==="Enter"){e.preventDefault();run();return}
if(mod&&e.shiftKey&&(e.key==="S"||e.key==="s")){e.preventDefault();$("say").click();return}
if(mod&&e.shiftKey&&(e.key==="C"||e.key==="c")){e.preventDefault();$("copy").click();return}
if(e.altKey&&["1","2","3","4"].includes(e.key)){e.preventDefault();setMode(["text","conv","cam","set"][+e.key-1]);return}
if(e.key==="Escape"){if(recOn){hfStop=true;try{rec&&rec.stop()}catch(x){}}showWarn("");return}
if(e.key==="?"&&!typing){e.preventDefault();setMode("set");keysSheet();const k=$("keysBox");if(k)k.scrollIntoView({block:"center"})}});
window.__z={placeFix,negBad,punctFix,timeFix,sessReport,editOut,privOn,tmMatch,histCsv,convSummary,glExport,progSet,nameMask,glossCheck,dialectOf,fastestEng,pendGet,convSave,convRestore,digFix,tashFix,leakCheck,numGuard,repair,run,tr,race,card:buildCard,gloss,gsig,dumpAll,importAll,exportAll,shareImg,chunkLong,splitSent,unmaskG,glossMask,sim,stats,renderStats,keepAwake,startListen,applyTh,convTxt,convSrt,dlFile,diag,storeBytes,addPair,pairList,rateOf};
try{convRestore()}catch(e){}
/* init after all declarations */
zPaste();zOutTools();zTools();zNoteEl();
try{const hb=$("hcopy");if(hb){const cb3=zBtn("hcsv","⬇ CSV");cb3.textContent="⬇ CSV";hb.after(cb3);cb3.onclick=()=>{try{dlFile("zeko-history-"+stamp()+".csv",histCsv(),"text/csv");showWarn(t("txtOk"))}catch(e){}}}}catch(e){}
try{const gb=$("gList");if(gb&&gb.parentNode){const row=document.createElement("div");row.className="row";const eb=zBtn("gExp","⬇ "+t("glExp"));eb.onclick=glExport;const ib=zBtn("gImp","⬆ "+t("glImp"));ib.onclick=glImport;row.appendChild(eb);row.appendChild(ib);gb.parentNode.appendChild(row)}}catch(e){}
try{convTools()}catch(e){}
try{micMeter()}catch(e){}
try{const pr=document.createElement("div");pr.className="meta";pr.id="prog";const cn=$("cnt");if(cn&&cn.parentNode)cn.parentNode.insertBefore(pr,cn.nextSibling)}catch(e){}
try{const st2=$("setMode");if(st2){const bx=document.createElement("div");bx.className="box";const lb=document.createElement("label");lb.className="meta";lb.textContent=t("second");const sel=document.createElement("select");sel.id="secSel";[["off","—"],["on",t("second")]].forEach(o=>{const op=document.createElement("option");op.value=o[0];op.textContent=o[1];sel.appendChild(op)});sel.value=localStorage.getItem("zsecond")||"off";sel.onchange=()=>localStorage.setItem("zsecond",sel.value);bx.appendChild(lb);bx.appendChild(sel);st2.appendChild(bx)}}catch(e){}
/* ---------- 2.69.0 advanced settings UI | 2.70.0 history search ---------- */
(function(){
const host=document.body;if(!host)return;
const card=document.createElement("div");card.className="box";card.id="advCard";
const h=document.createElement("div");h.className="title";h.style.marginBottom="6px";h.textContent=t("advT");card.appendChild(h);
function rowNum(label,key,def,min,max){
const r=document.createElement("div");r.className="setrow";
const l=document.createElement("div");l.style.flex="1";l.textContent=label;
const i=document.createElement("input");i.type="number";i.min=min;i.max=max;i.value=localStorage.getItem(key)||def;
i.style.cssText="width:64px;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--txt)";
i.onchange=function(){const v=Math.max(min,Math.min(max,+i.value||def));i.value=v;localStorage.setItem(key,v)};
r.appendChild(l);r.appendChild(i);card.appendChild(r)}
rowNum(t("silLbl"),"zhfsil",12,3,60);
rowNum(t("tmoLbl"),"ztmo",9,3,30);
rowNum(t("retLbl"),"zretry",3,1,5);
const pr=document.createElement("button");pr.className="btn";pr.id="privBtn";pr.style.marginTop="6px";
pr.textContent=(privOn()?t("privOn"):t("privOff"));
pr.onclick=function(){const on=!privOn();localStorage.setItem("zpriv",on?"on":"off");pr.textContent=on?t("privOn"):t("privOff");pr.style.borderColor=on?"var(--acc)":""};
if(privOn())pr.style.borderColor="var(--acc)";card.appendChild(pr);
const q=document.createElement("button");q.className="btn";q.id="qualBtn";q.style.marginTop="6px";q.textContent=t("qualLbl");
q.onclick=function(){showWarn(sessReport())};card.appendChild(q);
const e=document.createElement("button");e.className="btn";e.id="editBtn";e.style.marginTop="6px";e.textContent=t("editOut");
e.onclick=function(){editOut()};card.appendChild(e);
host.appendChild(card);
})();
/* ================= 2.71 - 2.80 ================= */
(function(){
const bar=document.createElement("div");bar.className="box";bar.id="znBar";
const ttl=document.createElement("div");ttl.className="title";ttl.style.marginBottom="6px";ttl.textContent="أدوات سريعة";bar.appendChild(ttl);
const r1=document.createElement("div");r1.className="row";
const numB=document.createElement("button");numB.className="btn";numB.id="znNum";numB.textContent="أرقام: ٠١٢ إلى 012";
numB.onclick=function(){const on=localStorage.getItem("znNum")==="on";localStorage.setItem("znNum",on?"off":"on");
numB.style.borderColor=on?"":"var(--acc)";applyNum()};
if(localStorage.getItem("znNum")==="on")numB.style.borderColor="var(--acc)";
const clearB=document.createElement("button");clearB.className="btn";clearB.id="znClear";clearB.textContent="امسح الكل";
clearB.onclick=function(){try{$("src").value="";setOut("");}catch(e){}try{const h=$("hist");if(h)h.innerHTML=""}catch(e){}showWarn("")};
r1.appendChild(numB);r1.appendChild(clearB);bar.appendChild(r1);
const r2=document.createElement("div");r2.className="row";r2.style.marginTop="6px";
const gB=document.createElement("button");gB.className="btn";gB.id="znG";gB.textContent="قارن في Google";
gB.onclick=function(){const q=$("src").value.trim();if(!q)return;const sl=$("from").value,tl=$("to").value;
const u="https://translate.google.com/?sl="+encodeURIComponent(sl==="auto"?"auto":sl)+"&tl="+encodeURIComponent(tl)+"&text="+encodeURIComponent(q)+"&op=translate";
window.open(u,"_blank")};
const fB=document.createElement("button");fB.className="btn";fB.id="znFocus";fB.textContent="وضع التركيز";
fB.onclick=function(){const on=document.body.classList.toggle("znFocus");localStorage.setItem("znFocus",on?"on":"off");fB.style.borderColor=on?"var(--acc)":""};
if(localStorage.getItem("znFocus")==="on")document.body.classList.add("znFocus");
r2.appendChild(gB);r2.appendChild(fB);bar.appendChild(r2);
const r3=document.createElement("div");r3.className="row";r3.style.marginTop="6px";
[["صغير","0.9"],["عادي","1"],["كبير","1.25"]].forEach(function(o){const b=document.createElement("button");b.className="btn";b.textContent=o[0];
b.onclick=function(){document.documentElement.style.setProperty("--zout",o[1]);localStorage.setItem("znFs",o[1]);
r3.querySelectorAll("button").forEach(function(x){x.style.borderColor=""});b.style.borderColor="var(--acc)";
const o2=$("out");if(o2)o2.style.fontSize="calc(1em * "+o[1]+")"};
if((localStorage.getItem("znFs")||"1")===o[1])b.style.borderColor="var(--acc)";r3.appendChild(b)});
bar.appendChild(r3);
document.body.appendChild(bar);
const st=document.createElement("style");
st.textContent="body.znFocus #hist,body.znFocus #pairs,body.znFocus #keysBox,body.znFocus #advCard,body.znFocus #znBar{display:none}";
document.head.appendChild(st);
const src=$("src"),cnt=document.createElement("div");cnt.id="znCnt";cnt.className="meta";cnt.style.marginTop="4px";cnt.textContent="0 حرف · 0 كلمة";
if(src&&src.parentNode)src.parentNode.insertBefore(cnt,src.nextSibling);
function upd(){if(!src)return;const v=src.value||"";const w=v.trim()?v.trim().split(/\s+/).length:0;cnt.textContent=v.length+" حرف · "+w+" كلمة"}
if(src)src.addEventListener("input",upd);upd();
function ar2en(x){return String(x).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d)})}
function applyNum(){const o=$("out");if(!o)return;const txt=o.textContent||"";
if(!o.dataset.orig)o.dataset.orig=txt;
o.textContent=(localStorage.getItem("znNum")==="on")?ar2en(o.dataset.orig):o.dataset.orig}
window.__znNum=applyNum;
const out=$("out");
if(out){let tmr=null;
out.addEventListener("touchstart",function(){tmr=setTimeout(function(){try{navigator.clipboard.writeText(out.textContent)}catch(e){}showWarn("اتنسخ ✓")},600)});
out.addEventListener("touchend",function(){if(tmr)clearTimeout(tmr)});
out.addEventListener("contextmenu",function(e){e.preventDefault();try{navigator.clipboard.writeText(out.textContent)}catch(x){}showWarn("اتنسخ ✓")})}
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){try{run()}catch(x){}}});
const net=document.createElement("div");net.id="znNet";net.className="warn";net.style.display="none";net.textContent="مفيش نت — الترجمة محتاجة اتصال";
document.body.insertBefore(net,document.body.firstChild);
function chk(){net.style.display=navigator.onLine?"none":"block"}
window.addEventListener("online",chk);window.addEventListener("offline",chk);chk();
})();
/* ================= 2.81 - 2.90 ================= */
function znDay(){const k="zday";let o=null;try{o=JSON.parse(localStorage.getItem(k)||"null")}catch(e){}
const d=new Date().toISOString().slice(0,10);if(!o||o.d!==d)o={d:d,c:0,n:0};return o}
function znSave(o){try{localStorage.setItem("zday",JSON.stringify(o))}catch(e){}}
function znCount(chars){const o=znDay();o.c+=chars;o.n++;znSave(o);try{znPaint()}catch(e){}}
function znPaint(){const el=document.getElementById("znUse");if(!el)return;const o=znDay();
el.textContent="النهاردة: "+o.n+" ترجمة · "+o.c+" حرف من 5000 (حد MyMemory المجاني)";
el.style.color=o.c>4500?"#ffb84d":""}
(function(){
const card=document.createElement("div");card.className="box";card.id="znUseCard";
const t=document.createElement("div");t.className="title";t.textContent="استخدام اليوم";card.appendChild(t);
const u=document.createElement("div");u.id="znUse";u.className="meta";u.style.marginTop="4px";card.appendChild(u);
const row=document.createElement("div");row.className="row";row.style.marginTop="6px";
const cpB=document.createElement("button");cpB.className="btn";cpB.id="znCopyBoth";cpB.textContent="انسخ الأصل + الترجمة";
cpB.onclick=function(){const a=($("src").value||"").trim(),b=($("out").textContent||"").trim();if(!a&&!b)return;
const txt=a+"\n"+b;try{navigator.clipboard.writeText(txt);showWarn("اتنسخ ✓")}catch(e){}};
const rpB=document.createElement("button");rpB.className="btn";rpB.id="znRep3";rpB.textContent="انطق 3 مرات";
rpB.onclick=function(){const b=($("out").textContent||"").trim();if(!b)return;
try{for(let i=0;i<3;i++)setTimeout(function(){try{say(b)}catch(e){}},i*2600)}catch(e){}};
row.appendChild(cpB);row.appendChild(rpB);card.appendChild(row);
const row2=document.createElement("div");row2.className="row";row2.style.marginTop="6px";
const revB=document.createElement("button");revB.className="btn";revB.id="znNum2";revB.textContent="أرقام: 012 إلى ٠١٢";
revB.onclick=function(){const o=$("out");if(!o)return;const cur=o.textContent||"";
o.textContent=cur.replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[+d]})};
const lastB=document.createElement("button");lastB.className="btn";lastB.id="znLast";lastB.textContent="آخر ترجمة";
lastB.onclick=function(){try{const h=JSON.parse(localStorage.getItem("zhist")||"[]");if(!h.length)return;setOut(h[0].b);showWarn("رجّعنا آخر ترجمة")}catch(e){}};
row2.appendChild(revB);row2.appendChild(lastB);card.appendChild(row2);
document.body.appendChild(card);
znPaint();
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key==="C"||e.key==="c")){
const b=($("out").textContent||"").trim();if(b){try{navigator.clipboard.writeText(b);showWarn("اتنسخ ✓")}catch(x){}}}});
})();
/* ================= batch J: 3.00.0 — ten user-facing web updates ================= */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var EN=function(){return localStorage.getItem("zui")==="en"};
var T=function(ar,en){return EN()?en:ar};
var LS=localStorage;
try{
  if(typeof S!=="undefined"&&S.ar&&S.en){
    Object.assign(S.ar,{zSent:"جملة جملة",zBoth:"الأصل + الترجمة",zCmp:"رأي تاني",zBatch:"دفعة",zRetry:"إعادة المحاولة",zAll:"دوّر في المحفوظات والعبارات كمان",zResume:"كمّل آخر ترجمة",zBatchTitle:"ترجمة دفعة أسطر (سطر لكل جملة)",zBatchGo:"ترجم الكل",zBatchStop:"إيقاف",zBatchCopy:"نسخ النتيجة",zBatchTxt:"تنزيل TXT",zBatchPh:"اكتب أو الصق كل جملة في سطر",zWaitNet:"مستنية الشبكة",zTryNow:"جرّب دلوقتي",zLooking:"بيدور…",zNoMean:"مفيش معنى واضح للكلمة دي.",zNeedNet:"معرفة الكلمة محتاجة نت.",zSecond:"رأي تاني (محرك مختلف)",zDiffer:"النسختين مختلفين — راجع الترجمة قبل ما تعتمدها.",zSame:"النسختين متقاربتين.",zNoSecond:"المحرك التاني مش متاح دلوقتي.",zFetching:"بجيب نسخة تانية…",zDone:"خلص",zBatchEmpty:"مفيش أسطر."});
    Object.assign(S.en,{zSent:"Sentence by sentence",zBoth:"Original + translation",zCmp:"Second opinion",zBatch:"Batch",zRetry:"Try again",zAll:"Also search saved and phrases",zResume:"Resume last",zBatchTitle:"Batch translate (one sentence per line)",zBatchGo:"Translate all",zBatchStop:"Stop",zBatchCopy:"Copy results",zBatchTxt:"Download TXT",zBatchPh:"Type or paste one sentence per line",zWaitNet:"waiting for network",zTryNow:"Retry now",zLooking:"Looking up…",zNoMean:"No clear meaning for this word.",zNeedNet:"Word lookup needs network.",zSecond:"Second opinion (other engine)",zDiffer:"The two engines differ — review before relying on it.",zSame:"Both engines agree closely.",zNoSecond:"The second engine isn't available right now.",zFetching:"Fetching a second opinion…",zDone:"done",zBatchEmpty:"No lines."});
  }
}catch(e){}

function btn(label,id,cls){
  var b=document.createElement("button");
  b.className=cls||"btn"; b.type="button"; if(id)b.id=id; b.textContent=label; return b;
}
function mkMeta(id){
  var d=document.createElement("div"); d.className="meta"; d.id=id; return d;
}
function copyText(txt){
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
  }catch(e){}
  try{
    var ta=document.createElement("textarea"); ta.value=txt; ta.style.position="fixed"; ta.style.opacity="0";
    document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }catch(e){}
}

/* ---------- J9: retry affordance ---------- */
var retryEl=null;
function retryShow(){
  if(!retryEl){
    retryEl=document.createElement("div"); retryEl.className="row"; retryEl.id="zRetry";
    retryEl.style.margin="6px 0 0";
    var b=btn(T("🔁 إعادة المحاولة","🔁 Try again"),"zRetryBtn");
    b.onclick=function(){ retryEl.style.display="none"; try{run()}catch(e){} };
    retryEl.appendChild(b);
    var o=$("out"); if(o&&o.parentNode) o.parentNode.appendChild(retryEl);
  }
  retryEl.style.display="";
}
function retryHide(){ if(retryEl) retryEl.style.display="none" }

/* ---------- J1: offline queue ---------- */
var QK="zpend", pendEl=null, flushing=false;
function qGet(){ try{ var a=JSON.parse(LS.getItem(QK)||"[]"); return Array.isArray(a)?a:[] }catch(e){ return [] } }
function qSet(a){ try{ LS.setItem(QK,JSON.stringify(a.slice(0,20))) }catch(e){} qPaint() }
function qPaint(){
  if(!pendEl){
    pendEl=document.createElement("div"); pendEl.id="zPend"; pendEl.className="warn";
    pendEl.style.cssText="display:flex;gap:8px;align-items:center;flex-wrap:wrap";
    var w=$("warn"); if(w&&w.parentNode) w.parentNode.insertBefore(pendEl,w.nextSibling);
  }
  var n=qGet().length;
  if(!n){ pendEl.style.display="none"; return }
  pendEl.style.display=""; pendEl.textContent="";
  var s=document.createElement("span"); s.style.flex="1"; s.style.fontSize="13px";
  s.textContent=n+" "+T("ترجمة مستنية الشبكة","translation(s) waiting for network");
  var b=btn(T("جرّب دلوقتي","Retry now"),null,"sm");
  b.onclick=function(){ qFlush() };
  pendEl.appendChild(s); pendEl.appendChild(b);
}
function qAdd(q,sl,tl){
  var a=qGet();
  if(a.some(function(x){return x.q===q&&x.sl===sl&&x.tl===tl})) return;
  a.unshift({q:q,sl:sl,tl:tl,at:Date.now()}); qSet(a);
}
async function qFlush(){
  if(flushing) return;
  var a=qGet(); if(!a.length) return;
  if(!navigator.onLine){ qPaint(); return }
  flushing=true;
  var it=a[a.length-1];
  var box=$("src"), f=$("from"), tt=$("to");
  if(box) box.value=it.q;
  if(f&&it.sl) f.value=it.sl;
  if(tt&&it.tl) tt.value=it.tl;
  try{ await run() }catch(e){ flushing=false; return }
  qSet(qGet().filter(function(x){return !(x.q===it.q&&x.sl===it.sl&&x.tl===it.tl)}));
  flushing=false;
  if(qGet().length) setTimeout(qFlush,700);
}
window.addEventListener("online",function(){ if(qGet().length) setTimeout(qFlush,600) });

/* ---------- J7: resume last ---------- */
function lastSave(q,r,sl,tl){
  try{
    if(LS.getItem("zpriv")==="on") return;
    var sv=$("src"); if(!sv||String(sv.value||"").trim()!==String(q||"").trim()) return;
    LS.setItem("zlast",JSON.stringify({q:q,o:(r&&r.text)||"",sl:sl,tl:tl,at:Date.now()}));
  }catch(e){}
}
function resumeInit(){
  var box=$("zResume"); if(!box) return;
  var raw=null; try{ raw=JSON.parse(LS.getItem("zlast")||"null") }catch(e){}
  if(!raw||!raw.q||LS.getItem("zpriv")==="on"){ box.style.display="none"; return }
  box.textContent="";
  var b=btn(T("↩ كمّل آخر ترجمة: ","↩ Resume last: ")+String(raw.q).slice(0,34)+(String(raw.q).length>34?"…":""),"zResumeBtn");
  b.onclick=function(){
    var s=$("src"); if(s) s.value=raw.q;
    var f=$("from"), t2=$("to");
    if(f&&raw.sl) f.value=raw.sl;
    if(t2&&raw.tl) t2.value=raw.tl;
    try{ run() }catch(e){}
  };
  box.appendChild(b); box.style.display="";
}

/* hook the translation call: queue on network failure, remember success */
try{
  var _tr=tr;
  tr=async function(q,sl,tl,sig){
    try{
      var r=await _tr(q,sl,tl,sig);
      retryHide(); lastSave(q,r,sl,tl);
      return r;
    }catch(e){
      var msg=String((e&&(e.message||e.name))||e||"");
      var net=!navigator.onLine||/Failed to fetch|NetworkError|Load failed|network|offline|timeout/i.test(msg);
      if(net&&!/abort|rate/i.test(msg)){ qAdd(q,sl,tl); retryShow(); }
      try{ window.__zLastErr={q:String(q).slice(0,40),msg:msg,net:net,online:navigator.onLine} }catch(_){}
      throw e;
    }
  };
}catch(e){}

/* ---------- J2: tap a word for its meaning ---------- */
var pop=null;
function closePop(){ if(pop){ try{pop.remove()}catch(e){} pop=null } }
function wordAt(x,y){
  var r=null;
  try{
    if(document.caretRangeFromPoint) r=document.caretRangeFromPoint(x,y);
    else if(document.caretPositionFromPoint){ var p=document.caretPositionFromPoint(x,y); if(p){ r=document.createRange(); r.setStart(p.offsetNode,p.offset); r.setEnd(p.offsetNode,p.offset) } }
  }catch(e){}
  if(!r||!r.startContainer||r.startContainer.nodeType!==3) return "";
  var txt=r.startContainer.textContent, i=r.startOffset;
  var isW=function(c){ return /[0-9A-Za-z\u00C0-\u024F\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF']/.test(c) };
  var a=i,b=i;
  while(a>0&&isW(txt.charAt(a-1))) a--;
  while(b<txt.length&&isW(txt.charAt(b))) b++;
  var w=txt.slice(a,b).replace(/^['-]+|['-]+$/g,"");
  return (w.length>0&&w.length<=24)?w:"";
}
function popShow(x,y,word,meaning){
  closePop();
  pop=document.createElement("div"); pop.id="zPop";
  pop.style.cssText="position:fixed;z-index:99;max-width:80vw;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:14px;line-height:1.6";
  var h=document.createElement("div"); h.style.cssText="font-weight:700;margin-bottom:4px"; h.dir="auto"; h.textContent=word;
  var m=document.createElement("div"); m.id="zPopM"; m.style.cssText="direction:auto;white-space:pre-wrap;color:var(--txt)"; m.textContent=meaning;
  var row=document.createElement("div"); row.className="row"; row.style.marginTop="8px";
  var sp=btn("🔊",null,"btn"); sp.onclick=function(){ speakText(word) };
  var cp=btn("⧉",null,"btn"); cp.onclick=function(){ copyText(word) };
  var cl=btn("✕",null,"btn"); cl.onclick=closePop;
  row.appendChild(sp); row.appendChild(cp); row.appendChild(cl);
  pop.appendChild(h); pop.appendChild(m); pop.appendChild(row);
  document.body.appendChild(pop);
  var pw=pop.offsetWidth, ph=pop.offsetHeight;
  var left=Math.min(Math.max(8,x-pw/2), window.innerWidth-pw-8);
  var top=y-ph-14; if(top<8) top=Math.min(y+18, window.innerHeight-ph-8);
  pop.style.left=left+"px"; pop.style.top=Math.max(8,top)+"px";
}
async function wordLookup(word,x,y){
  var f=$("from"), t2=$("to");
  var src=(f&&f.value)||"auto", dst=(t2&&t2.value)||"en";
  /* the tapped word comes from the translation, so look it up back towards the source language */
  var sl=dst, tl;
  if(src==="auto") tl=/[\u0600-\u06FF]/.test(word)?"en":"ar";
  else tl=src;
  if(sl===tl) tl=/[\u0600-\u06FF]/.test(word)?"en":"ar";
  popShow(x,y,word,T("بيدور…","Looking up…"));
  try{
    var d=null; try{ d=await dict(word,sl,tl) }catch(e){}
    var m=$("zPopM"); if(!m) return;
    if(d){ m.textContent=d; return }
    try{
      var r=await tr(word,sl,tl,new AbortController().signal);
      var m2=$("zPopM");
      if(m2) m2.textContent=(r&&r.text)||T("مفيش معنى واضح للكلمة دي.","No clear meaning for this word.");
    }catch(e){
      var msg=String((e&&e.message)||"");
      var m3=$("zPopM"); if(!m3) return;
      if(/identical/i.test(msg)) m3.textContent=T("الكلمة دي زي ما هي في اللغة التانية (اسم أو كلمة دخيلة).","Same in the other language (a name or a loanword).");
      else if(/abort/i.test(msg)) m3.textContent=T("اتلغى البحث.","Lookup cancelled.");
      else m3.textContent=T("معرفة الكلمة محتاجة نت.","Word lookup needs network.");
    }
  }catch(e){}
}

/* ---------- J3: sentence by sentence playback ---------- */
var sOn=false;
function sentences(txt){
  return String(txt||"").replace(/\s+/g," ").split(/(?<=[.!?؟…])\s+/).map(function(s){return s.trim()}).filter(Boolean);
}
function stopSent(){ sOn=false; try{ speechSynthesis.cancel() }catch(e){}; var st=$("zSentSt"); if(st) st.textContent="" }
function speakText(txt){
  try{
    if(!window.speechSynthesis){ try{ showWarn(t("novoice")) }catch(e){} return }
    var u=new SpeechSynthesisUtterance(txt);
    var tl=(($("to")||{}).value)||"en";
    u.lang=tl;
    try{ var v=voiceFor(tl); if(v) u.voice=v }catch(e){}
    u.rate=parseFloat(LS.getItem("zrate")||"1")||1;
    speechSynthesis.speak(u);
  }catch(e){}
}
function playSent(){
  var o=$("out"); if(!o) return;
  if(o.classList.contains("ph")) return;
  var arr=sentences(o.textContent||""); if(!arr.length) return;
  var st=$("zSentSt");
  if(sOn){ stopSent(); return }
  sOn=true; var i=0;
  var tl=(($("to")||{}).value)||"en";
  var step=function(){
    if(!sOn||i>=arr.length){ sOn=false; if(st) st.textContent=""; return }
    var s=arr[i];
    if(st) st.textContent=(i+1)+"/"+arr.length+" · "+s.slice(0,70);
    var u=new SpeechSynthesisUtterance(s);
    u.lang=tl;
    try{ var v=voiceFor(tl); if(v) u.voice=v }catch(e){}
    u.rate=parseFloat(LS.getItem("zrate")||"1")||1;
    u.onend=function(){ i++; setTimeout(step,140) };
    u.onerror=function(){ i++; setTimeout(step,140) };
    try{ speechSynthesis.speak(u) }catch(e){ sOn=false }
  };
  step();
}

/* ---------- J10: second opinion from the other engine ---------- */
async function compareEngines(){
  var s=$("src"), o=$("out");
  var q=(s&&s.value||"").trim();
  if(!q) return;
  var f=$("from"), t2=$("to");
  var sl=(f&&f.value)||"auto", tl=(t2&&t2.value)||"en";
  if(sl==="auto") sl=/[\u0600-\u06FF]/.test(q)?"ar":"en";
  var box=$("zCmpBox");
  if(!box){
    box=document.createElement("div"); box.id="zCmpBox"; box.className="box"; box.style.marginTop="8px";
    var par=o&&o.parentNode;
    if(par&&par.parentNode) par.parentNode.insertBefore(box,par.nextSibling);
  }
  box.textContent=T("بجيب نسخة تانية…","Fetching a second opinion…");
  try{
    var r=null;
    try{ r=await mym(q,sl,tl) }catch(e){ r=await gtx(q,sl,tl,"gtx") }
    var alt=(r&&r.text)||"";
    var cur=(o?o.textContent:"").trim();
    box.textContent="";
    var h=document.createElement("p"); h.className="title"; h.textContent=T("رأي تاني (محرك مختلف)","Second opinion (other engine)");
    var d=document.createElement("div"); d.className="out"; d.style.fontSize="18px"; d.dir="auto"; d.textContent=alt||"—";
    var n=document.createElement("div"); n.className="meta";
    n.textContent=(alt&&cur&&alt.trim()!==cur.trim())?T("النسختين مختلفين — راجع الترجمة قبل ما تعتمدها.","The two engines differ — review before relying on it."):T("النسختين متقاربتين.","Both engines agree closely.");
    box.appendChild(h); box.appendChild(d); box.appendChild(n);
  }catch(e){
    box.textContent=T("المحرك التاني مش متاح دلوقتي.","The second engine isn't available right now.");
  }
}

/* ---------- J4: batch translate ---------- */
function batchInit(){
  var wrap=$("zBatch"); if(!wrap) return;
  var inp=$("zBatchIn"), outB=$("zBatchOut"), st=$("zBatchSt");
  var running=false, stopFlag=false, lines=[], res=[];
  function render(){
    outB.innerHTML="";
    lines.forEach(function(l,i){
      var d=document.createElement("div"); d.className="hist";
      var a=document.createElement("div"); a.className="a"; a.dir="auto"; a.textContent=l;
      var b=document.createElement("div"); b.className="b"; b.dir="auto"; b.textContent=res[i]||"…";
      d.appendChild(a); d.appendChild(b); outB.appendChild(d);
    });
  }
  async function go(){
    if(running) return;
    var raw=(inp.value||"").split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean);
    if(!raw.length){ st.textContent=T("مفيش أسطر.","No lines."); return }
    running=true; stopFlag=false; lines=raw; res=raw.map(function(){return ""});
    render();
    var f=$("from"), t2=$("to");
    var sl=(f&&f.value)||"auto", tl=(t2&&t2.value)||"en";
    var ok=0, bad=0;
    for(var i=0;i<lines.length;i++){
      if(stopFlag) break;
      st.textContent=(i+1)+"/"+lines.length+" …";
      var got="";
      for(var attempt=0;attempt<2&&!got;attempt++){
        try{ var r=await tr(lines[i],sl,tl,new AbortController().signal); got=(r&&r.text)||"" }
        catch(e){ if(attempt===0) await new Promise(function(res){setTimeout(res,900)}) }
      }
      if(got){ res[i]=got; ok++ } else { res[i]=T("(فشلت)","(failed)"); bad++ }
      render();
    }
    running=false;
    st.textContent=T("خلص","done")+": "+ok+(bad?(" · "+bad+" "+T("فشل","failed")):"");
  }
  var goB=$("zBatchGo"); if(goB) goB.onclick=go;
  var stB=$("zBatchStop"); if(stB) stB.onclick=function(){ stopFlag=true; st.textContent=T("بيوقف…","stopping…") };
  var cpB=$("zBatchCopy"); if(cpB) cpB.onclick=function(){
    var txt=lines.map(function(l,i){return l+"\t"+(res[i]||"")}).join("\n");
    copyText(txt); st.textContent=T("اتنسخ ✓","copied ✓");
  };
  var dlB=$("zBatchDl"); if(dlB) dlB.onclick=function(){
    var txt=lines.map(function(l,i){return l+"\t"+(res[i]||"")}).join("\n");
    try{ dlFile("zeko-batch.txt",txt) }catch(e){ copyText(txt) }
  };
}

/* ---------- J5: unified search ---------- */
function searchInit(){
  var hs=$("hsearch"), all=$("zAll");
  function filterExtras(){
    if(!all||!all.checked){
      ["saved","phr"].forEach(function(id){
        var b=$(id); if(!b) return;
        Array.prototype.forEach.call(b.children,function(ch){ ch.style.display="" });
      });
      return;
    }
    var q=(hs&&hs.value||"").trim().toLowerCase();
    ["saved","phr"].forEach(function(id){
      var b=$(id); if(!b) return;
      Array.prototype.forEach.call(b.children,function(ch){
        var hit=!q||(ch.textContent||"").toLowerCase().indexOf(q)>=0;
        ch.style.display=hit?"":"none";
      });
    });
  }
  if(hs) hs.addEventListener("input",filterExtras);
  if(all) all.addEventListener("change",filterExtras);
}

/* ---------- J8: quick text size ---------- */
function fsStep(d){
  var v=parseFloat(LS.getItem("zfont")||"1")||1;
  v=Math.min(1.4,Math.max(0.8,Math.round((v+d)*10)/10));
  LS.setItem("zfont",String(v));
  try{ applyFs() }catch(e){}
  var sel=$("fsSel"); if(sel) sel.value=String(v);
  var st=$("zFsSt"); if(st) st.textContent=Math.round(v*100)+"%";
}

/* ---------- wire the UI ---------- */
function wire(){
  /* result tools */
  var sayB=$("say");
  if(sayB&&sayB.parentNode&&!$("zSent")){
    var row=sayB.parentNode;
    var sB=btn("🔊 "+T("جملة جملة","Sentence by sentence"),"zSent");
    sB.onclick=playSent;
    var bB=btn("⧉ "+T("الأصل + الترجمة","Original + translation"),"zBoth");
    bB.onclick=function(){
      var s=$("src"), o=$("out");
      var a=(s&&s.value||"").trim(), b=(o&&o.textContent||"").trim();
      if(!a&&!b) return;
      copyText(a+"\n\n"+b);
      try{ showWarn(T("اتنسخ الأصل والترجمة ✓","Copied original and translation ✓")); setTimeout(function(){showWarn("")},1600) }catch(e){}
    };
    var cB=btn("⚖️ "+T("رأي تاني","Second opinion"),"zCmp");
    cB.onclick=compareEngines;
    row.appendChild(sB); row.appendChild(bB); row.appendChild(cB);
    var st=mkMeta("zSentSt"); row.parentNode.insertBefore(st,row.nextSibling);
  }
  /* header text size */
  var ui=$("ui");
  if(ui&&ui.parentNode&&!$("zFsUp")){
    var up=btn("A+","zFsUp","chip"), dn=btn("A−","zFsDown","chip");
    up.setAttribute("aria-label",T("تكبير الخط","Bigger text"));
    dn.setAttribute("aria-label",T("تصغير الخط","Smaller text"));
    up.onclick=function(){ fsStep(0.1) };
    dn.onclick=function(){ fsStep(-0.1) };
    ui.parentNode.insertBefore(dn,ui); ui.parentNode.insertBefore(up,ui);
  }
  /* batch mode button + panel */
  var mc=$("mCam");
  if(mc&&mc.parentNode&&!$("mBatch")){
    var mb=btn("📄 "+T("دفعة","Batch"),"mBatch");
    mb.onclick=function(){
      var p=$("zBatch"); if(!p) return;
      var shown=p.style.display!=="none";
      p.style.display=shown?"none":"";
      if(!shown){ var i=$("zBatchIn"); if(i) setTimeout(function(){i.focus()},60) }
    };
    mc.parentNode.insertBefore(mb,mc.nextSibling);
  }
  if(!$("zBatch")){
    var pairs=$("pairs");
    if(pairs&&pairs.parentNode){
      var box=document.createElement("div"); box.className="box"; box.id="zBatch"; box.style.display="none";
      var ti=document.createElement("p"); ti.className="title"; ti.textContent=T("ترجمة دفعة أسطر (سطر لكل جملة)","Batch translate (one sentence per line)");
      var ta=document.createElement("textarea"); ta.id="zBatchIn"; ta.dir="auto"; ta.placeholder=T("اكتب أو الصق كل جملة في سطر","Type or paste one sentence per line");
      var row2=document.createElement("div"); row2.className="row";
      var g=btn(T("ترجم الكل","Translate all"),"zBatchGo","btn pri");
      var s2=btn(T("إيقاف","Stop"),"zBatchStop");
      var c2=btn("⧉ "+T("نسخ النتيجة","Copy results"),"zBatchCopy");
      var d2=btn("⬇ "+T("تنزيل TXT","Download TXT"),"zBatchDl");
      row2.appendChild(g); row2.appendChild(s2); row2.appendChild(c2); row2.appendChild(d2);
      var stt=mkMeta("zBatchSt");
      var outb=document.createElement("div"); outb.className="box"; outb.id="zBatchOut"; outb.style.marginTop="8px";
      box.appendChild(ti); box.appendChild(ta); box.appendChild(row2); box.appendChild(stt); box.appendChild(outb);
      pairs.parentNode.insertBefore(box,pairs.nextSibling);
    }
  }
  /* resume chip */
  if(!$("zResume")){
    var pairs2=$("pairs");
    if(pairs2&&pairs2.parentNode){
      var r=document.createElement("div"); r.className="row"; r.id="zResume"; r.style.cssText="margin:0 0 8px;display:none";
      pairs2.parentNode.insertBefore(r,pairs2.nextSibling);
    }
  }
  /* unified search checkbox */
  var hs=$("hsearch");
  if(hs&&!$("zAll")){
    var lab=document.createElement("label");
    lab.className="meta"; lab.style.cssText="display:flex;gap:8px;align-items:center;margin:-2px 0 8px";
    var cb=document.createElement("input"); cb.type="checkbox"; cb.id="zAll";
    var sp=document.createElement("span"); sp.textContent=T("دوّر في المحفوظات والعبارات كمان","Also search saved and phrases");
    lab.appendChild(cb); lab.appendChild(sp);
    hs.parentNode.insertBefore(lab,hs.nextSibling);
  }
  /* word tap on the result */
  var o=$("out");
  if(o&&!o.dataset.zTap){
    o.dataset.zTap="1";
    o.addEventListener("click",function(e){
      var sel=window.getSelection&&String(window.getSelection().toString()||"");
      if(sel&&sel.length>2) return;
      var w=wordAt(e.clientX,e.clientY);
      if(!w) return;
      wordLookup(w,e.clientX,e.clientY);
    });
  }
  document.addEventListener("click",function(e){
    if(!pop) return;
    if(pop.contains(e.target)) return;
    var o2=$("out");
    if(o2&&o2.contains(e.target)) return;
    closePop();
  },true);
  batchInit(); searchInit(); resumeInit(); qPaint();
  try{ window.__zWordAt=wordAt; window.__zPop=function(){return pop}; window.__zLookup=wordLookup }catch(e){}
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",wire);
else wire();
try{ window.addEventListener("load",function(){ try{wire();qPaint();resumeInit()}catch(e){} }); }catch(e){}
})();
