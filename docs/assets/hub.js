/* Bilingual learning hub v2 — compatible with the existing roadmap and sync engine. */
(function(){
"use strict";
const C=window.RoadmapHubCore;
const $=id=>document.getElementById(id);
function get(k,f){try{return localStorage.getItem(k)??f}catch(_){return f}}
function set(k,v){try{localStorage.setItem(k,v)}catch(_){}}
function json(k,f){try{return JSON.parse(get(k,JSON.stringify(f)))}catch(_){return f}}
let lang=get("rm_lang","ar")==="en"?"en":"ar";
let theme=get("rm_theme","dark")==="light"?"light":"dark";
let items=[],activeCategory="",loaded=false,failed=false;
const L = {
  ar: {
    title: "لا تتعلم عشوائيًا. ابنِ طريقك بوضوح.",
    lead: "مسارات عملية، تقدّم محفوظ، ومصادر مختارة تساعدك على الانتقال من الفضول إلى بناء منتجات حقيقية.",
    eyebrow: "خرائط تفاعلية مجانية بالعربية والإنجليزية",
    primary: "ابدأ من الصفر →", secondary: "استكشف المسارات →",
    paths: "اختر وجهتك", pathsLead: "ابدأ بالمسار الذي يطابق هدفك، ثم تقدّم خطوة واحدة كل مرة.",
    continueTitle: "تابع من حيث توقفت", continueSaved: "تقدّمك محفوظ على هذا الجهاز.", continue: "تابع المسار →",
    search: "ابحث عن مسار… (Frontend، بايثون، الذكاء الاصطناعي)",
    all: "الكل", beginner: "مبتدئ", frontend: "واجهات", backend: "خلفيات", ai: "ذكاء اصطناعي", devops: "DevOps", data: "بيانات",
    topics: "موضوع", stages: "مراحل", start: "ابدأ المسار", easy: "مبتدئ", medium: "متوسط", advanced: "متقدم", featured: "مميز", navPaths: "المسارات", navHow: "كيف تعمل", navAbout: "عن المشروع", roadmapsLabel: "مسارات", topicsLabel: "موضوع", bilingual: "ثنائية اللغة", savedLabel: "تحفظ تقدمك", howEyebrow: "كيف تعمل", howTitle: "تعلم واضح. تقدّم قابل للقياس.", howText: "اختر مسارًا، افتح الموضوع، وحدد حالته. يحفظ الموقع تقدمك محليًا على جهازك، وتبقى المصادر مجانية وقابلة للمراجعة.", aboutEyebrow: "صنعه ماجد السكني", aboutTitle: "أدوات تعلم مفيدة من اليمن إلى العالم.", aboutText: "خرائط عملية بالعربية والإنجليزية تساعد المطورين على بناء أساس قوي، وفهم الصورة الكبيرة، واختيار الخطوة التالية بثقة.", routeLabel: "تابع من حيث توقفت", routeTitle: "مهندس الذكاء الاصطناعي والوكلاء", routeMeta: "45 موضوع · 8 مراحل", pillText: "مسارات عملية<br/>من الصفر إلى الإنتاج"
  },
  en: {
    title: "Don't learn randomly. Build your path with clarity.",
    lead: "Practical paths, saved progress, and curated resources that take you from curiosity to building real products.",
    eyebrow: "Free interactive roadmaps in Arabic and English",
    primary: "Start from zero →", secondary: "Explore roadmaps →",
    paths: "Choose your destination", pathsLead: "Start with the path that matches your goal, then move one clear step at a time.",
    continueTitle: "Continue where you left off", continueSaved: "Your progress is saved on this device.", continue: "Continue path →",
    search: "Search a path… (Frontend, Python, AI)",
    all: "All", beginner: "Beginner", frontend: "Frontend", backend: "Backend", ai: "AI", devops: "DevOps", data: "Data",
    topics: "topics", stages: "stages", start: "Start path", easy: "Beginner", medium: "Intermediate", advanced: "Advanced", featured: "Featured", navPaths: "Roadmaps", navHow: "How it works", navAbout: "About the project", roadmapsLabel: "roadmaps", topicsLabel: "topics", bilingual: "Bilingual", savedLabel: "Progress saved", howEyebrow: "How it works", howTitle: "Clear learning. Measurable progress.", howText: "Choose a path, open a topic, and set its state. Your progress is saved locally on this device, while the resources stay free and reviewable.", aboutEyebrow: "Made by Majid Al-Sakani", aboutTitle: "Useful learning tools from Yemen to the world.", aboutText: "Practical Arabic and English roadmaps that help developers build strong foundations, see the big picture, and choose the next step with confidence.", routeLabel: "Continue where you left off", routeTitle: "AI & Agents Engineer", routeMeta: "45 topics · 8 stages", pillText: "Practical paths<br/>from zero to production"
  }
};

Object.assign(L.ar,{title:"تعلّم البرمجة. ابنِ مستقبلك.",lead:"خرائط طريق تفاعلية بالعربية والإنجليزية، ومصادر تعليمية مجانية، وتقدّم محفوظ لمساعدتك على بناء مهارات هندسية عملية.",primary:"اختر مسارك →",navLearn:"الدروس",navGames:"التحديات",skipLink:"انتقل إلى المحتوى",learnTitle:"أكاديمية المعرفة الهندسية",learnDesc:"دروس بصرية وتجارب تفاعلية وأمثلة تنفيذ.",gamesTitle:"التحديات التعليمية",gamesDesc:"اختبر معرفتك بالأسئلة والبطاقات.",dashLink:"لوحة تقدّمك",dashLinkDesc:"تابع إنجازك عبر المسارات.",dashKicker:"مساحتك التعليمية",dashTitle:"لوحة التقدّم",dashDesc:"ملخّص تقدّمك المحفوظ في هذا المتصفح.",dashAction:"استكشف المسارات",doneLabel:"مواضيع مكتملة",learningLabel:"قيد التعلّم",startedLabel:"مسارات بدأتَها",overallLabel:"الإنجاز الكلي",planKicker:"ابدأ بقرار واضح",planTitle:"صمّم نقطة انطلاقك",planDesc:"اختر هدفك ومستواك الحالي لنقترح عليك ترتيبًا عمليًا للمسارات.",goalLabel:"هدفك المهني",levelLabel:"خبرتك الحالية",searchLabel:"ابحث عن مسار",difficultyLabel:"المستوى",sortLabel:"الترتيب",allLevels:"كل المستويات",defaultSort:"الترتيب المقترح",progressSort:"الأكثر تقدّمًا",nameSort:"حسب الاسم",mobile:"جوال",advancedCategory:"احترافي",beginner:"مبتدئ",medium:"متوسط",advanced:"متقدم",start:"افتح المسار",resume:"تابع المسار",suggested:"ترتيب مقترح",planNote:"الاقتراح نقطة بداية؛ اختر ما يلائم خبرتك، ولا يُعدّ شهادة أو ضمانًا للتوظيف.",result:"مسارات معروضة",empty:"لا توجد مسارات مطابقة. غيّر البحث أو التصنيف.",clear:"مسح الفلاتر",loading:"جارٍ تحميل المسارات…",error:"تعذّر تحميل البيانات التفاعلية. يمكنك استخدام الروابط أدناه.",notStarted:"مسار مقترح للبدء",themeLight:"تفعيل الوضع النهاري",themeDark:"تفعيل الوضع الليلي",primaryNav:"التنقل الرئيسي",filterLabel:"تصنيف المسارات",brand:"ماجد السكني",brandSub:"خرائط تعلّم البرمجة",retry:"إعادة المحاولة"});
Object.assign(L.en,{title:"Learn to code. Build your future.",lead:"Interactive Arabic and English roadmaps, free learning resources, and saved progress to help you build practical engineering skills.",primary:"Find your path →",navLearn:"Lessons",navGames:"Challenges",skipLink:"Skip to content",learnTitle:"Engineering Knowledge Academy",learnDesc:"Visual lessons, interactive experiments and implementation examples.",gamesTitle:"Coding challenges",gamesDesc:"Test your knowledge with quizzes and flashcards.",dashLink:"Your dashboard",dashLinkDesc:"Track progress across roadmaps.",dashKicker:"Your learning space",dashTitle:"Learning dashboard",dashDesc:"A summary of progress saved in this browser.",dashAction:"Explore roadmaps",doneLabel:"Topics completed",learningLabel:"In progress",startedLabel:"Paths started",overallLabel:"Overall completion",planKicker:"Start with clarity",planTitle:"Find your starting point",planDesc:"Choose a career goal and current experience for a suggested sequence of roadmaps.",goalLabel:"Career goal",levelLabel:"Current experience",searchLabel:"Search roadmaps",difficultyLabel:"Difficulty",sortLabel:"Sort",allLevels:"All levels",defaultSort:"Recommended order",progressSort:"Most progress",nameSort:"Name",mobile:"Mobile",advancedCategory:"Professional",beginner:"Beginner",medium:"Intermediate",advanced:"Advanced",start:"Open roadmap",resume:"Continue roadmap",suggested:"Suggested sequence",planNote:"A starting suggestion, not a certificate or a guarantee of employment. Adjust it to your experience.",result:"roadmaps shown",empty:"No matching roadmaps. Try a different search or filter.",clear:"Clear filters",loading:"Loading roadmaps…",error:"Interactive data could not load. The links below remain available.",notStarted:"Suggested starting path",themeLight:"Switch to light theme",themeDark:"Switch to dark theme",primaryNav:"Primary navigation",filterLabel:"Roadmap categories",brand:"Majid Al-Sakani",brandSub:"Developer Roadmaps",retry:"Retry"});
function esc(value){ return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function art(slug){
  const paths = {
    professional: '<path d="M30 118C90 110 86 42 150 59s66 79 133 29c54-40 35-86 99-72 35 8 51 30 80-4"/><g><circle cx="30" cy="118"/><circle cx="150" cy="59"/><circle cx="283" cy="88"/><circle cx="382" cy="16"/><circle cx="462" cy="12"/></g>',
    frontend: '<rect x="36" y="30" width="170" height="105" rx="8"/><rect x="224" y="30" width="140" height="105" rx="8"/><path d="M53 52h91M53 72h132M53 93h90M242 55h98M242 78h80M242 101h60"/>',
    backend: '<ellipse cx="88" cy="51" rx="42" ry="15"/><path d="M46 51v67c0 9 19 16 42 16s42-7 42-16V51M46 84c0 9 19 16 42 16s42-7 42-16"/><rect x="242" y="50" width="105" height="62" rx="8"/><path d="M176 84h66M206 69l24 15-24 15"/>',
    "ai-engineer": '<g><circle cx="216" cy="82" r="20"/><circle cx="86" cy="33" r="13"/><circle cx="86" cy="132" r="13"/><circle cx="350" cy="33" r="13"/><circle cx="350" cy="132" r="13"/></g><path d="M98 39 198 73M98 126l100-34M234 73l104-34M234 91l104 34"/>',
    python: '<path d="M91 115c-35 0-35-44 0-44h83c28 0 28-42 0-42H91c-26 0-26 42 0 42h65c34 0 34 44 0 44H91Z"/><path d="M122 29v86M87 53h90"/><circle cx="112" cy="48" r="4"/><circle cx="140" cy="91" r="4"/>',
    devops: '<path d="M48 118c0-56 35-88 86-88h70M392 32c51 0 86 32 86 88M48 118h430"/><circle cx="48" cy="118" r="15"/><circle cx="220" cy="30" r="15"/><circle cx="478" cy="118" r="15"/><path d="m214 24 12 6-12 6M472 112l12 6-12 6"/>',
    fullstack: '<rect x="42" y="28" width="118" height="76" rx="9"/><rect x="360" y="28" width="118" height="76" rx="9"/><path d="M160 66h200M208 66l18-12m-18 12 18 12M312 66l-18-12m18 12-18 12"/><ellipse cx="260" cy="128" rx="82" ry="24"/><path d="M212 128v22c0 14 96 14 96 0v-22M212 140c0 14 96 14 96 0"/>',
    mobile: '<rect x="202" y="12" width="116" height="136" rx="18"/><rect x="218" y="34" width="84" height="69" rx="7"/><path d="M232 52h56M232 70h43M232 88h50M236 124h48M112 80h58m140 0h58"/><circle cx="260" cy="124" r="5"/><path d="m112 80 14-10m-14 10 14 10m296-10-14-10m14 10-14 10"/>',
    data: '<path d="M42 136h436M66 118V46M66 118l84-48 78 26 94-62 96 40"/><circle cx="66" cy="118" r="9"/><circle cx="150" cy="70" r="9"/><circle cx="228" cy="96" r="9"/><circle cx="322" cy="34" r="9"/><circle cx="418" cy="74" r="9"/><path d="M98 48h72M98 64h42"/>',
    android: '<path d="M208 55c0-22 23-40 52-40s52 18 52 40v68c0 19-23 34-52 34s-52-15-52-34V55Z"/><path d="m224 30-16-18m88 18 16-18M194 82h-32m166 0h32M222 157v20m76-20v20"/><circle cx="240" cy="74" r="6"/><circle cx="280" cy="74" r="6"/><path d="M238 104h44"/>'
  };
  return `<svg viewBox="0 0 520 160" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${paths[slug] || paths.professional}</g></svg>`;
}
function safeColor(value){ return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? value : "#2d8cff"; }

Object.assign(L.ar,{labTitle:"مختبر البرمجة",labDesc:"اكتب JavaScript وشغّل اختبارات هندسية."});
Object.assign(L.en,{labTitle:"Coding lab",labDesc:"Write JavaScript and run engineering tests."});
Object.assign(L.ar,{careerTitle:"مركز التطوير المهني",careerDesc:"مشاريع ومقابلات وأدلة إنجاز."});
Object.assign(L.en,{careerTitle:"Career center",careerDesc:"Projects, interviews and portfolio evidence."});
Object.assign(L.ar,{studyTitle:"خطتي التعليمية",studyDesc:"خطط أسبوعية ومراجعات حسب تقدّمك."});
Object.assign(L.en,{studyTitle:"Study planner",studyDesc:"Weekly plans and personalized reviews."});
Object.assign(L.ar,{curriculumKicker:"جودة المحتوى · CURRICULUM",curriculumTitle:"تعلّم بعمق، واختبر فهمك",curriculumDesc:"نسبة تغطية الاختبارات من محتوى المنصة، وليست درجة إتقان للمتعلم.",curriculumTopicsLabel:"موضوعًا تتضمن اختبارات",curriculumQuestionsLabel:"سؤالًا",curriculumCoverageLabel:"تغطية الاختبارات",pythonLabTitle:"مختبر Python المحلي",pythonLabDesc:"3 تمارين و18 اختبارًا للتنفيذ على جهازك."});
Object.assign(L.en,{curriculumKicker:"Curriculum quality · CURRICULUM",curriculumTitle:"Learn deeply. Test your understanding.",curriculumDesc:"Quiz coverage across the curriculum, not a learner mastery score.",curriculumTopicsLabel:"topics with quizzes",curriculumQuestionsLabel:"questions",curriculumCoverageLabel:"Quiz coverage",pythonLabTitle:"Local Python practice",pythonLabDesc:"3 exercises and 18 tests to run on your device."});
Object.assign(L.ar,{academyTitle:"أكاديمية الهندسة",academyDesc:"تصميم الأنظمة وSQL ودراسات هندسية."});
Object.assign(L.en,{academyTitle:"Engineering academy",academyDesc:"System design, SQL and engineering cases."});
Object.assign(L.ar,{reliabilityTitle:"مختبر الموثوقية والأمن",reliabilityDesc:"ميزانيات الأخطاء ومحاكاة الحوادث والصلاحيات.",professionalTitle:"الهندسة الاحترافية"});
Object.assign(L.en,{reliabilityTitle:"Reliability studio",reliabilityDesc:"Error budgets, incident simulations and access reviews.",professionalTitle:"Professional engineering"});
Object.assign(L.ar,{visualStudioTitle:"أكاديمية البيانات والجوال",visualStudioDesc:"تدفّق البيانات ومحاكي هاتف يعمل دون اتصال.",studioShowcaseKicker:"التطبيق العملي · VISUAL STUDIOS",studioShowcaseTitle:"تجارب هندسية تتجاوز القراءة.",studioShowcaseDesc:"اختبر قراراتك وتعلّم من النتائج، من البيانات إلى تشغيل الأنظمة.",consoleLabel:"مساحة التعلّم",heroCoverageLabel:"تغطية الاختبارات",heroQuestionsLabel:"الأسئلة التعليمية",heroStudioLink:"استكشف المختبرات ↗",coverageRingLabel:"تغطية الاختبارات",completeLabel:"مسارات تغطي الاختبارات جميع موضوعاتها"});
Object.assign(L.en,{visualStudioTitle:"Data & mobile studio",visualStudioDesc:"Data pipeline and offline mobile simulator.",studioShowcaseKicker:"Applied learning · VISUAL STUDIOS",studioShowcaseTitle:"Engineering beyond reading.",studioShowcaseDesc:"Test decisions and learn from results, from data to reliable systems.",consoleLabel:"Learning workspace",heroCoverageLabel:"Quiz coverage",heroQuestionsLabel:"Learning questions",heroStudioLink:"Explore studios ↗",coverageRingLabel:"Quiz coverage",completeLabel:"tracks with quizzes for every topic"});
Object.assign(L.ar,{heroStudioLink:"افتح مساحة التعلّم ↗",dashLink:"مساحة التعلّم",dashLinkDesc:"خريطة مهارات ومراجعات ومشروعات.",dashAction:"افتح مساحة التعلّم"});
Object.assign(L.en,{heroStudioLink:"Open learning workspace ↗",dashLink:"Learning workspace",dashLinkDesc:"Skill map, reviews and projects.",dashAction:"Open learning workspace"});
Object.assign(L.ar,{missionSpotTitle:"تحديات هندسية. قرارات قابلة للتحقق.",missionSpotDesc:"راجع تعديلات برمجية، وشغّل فحوصًا فعلية على سيناريوهات اصطناعية، وافحص الأدلة قبل اعتماد القرار.",missionSpotLink:"ابدأ المهمة الهندسية ↗",missionSpotCases:"تحديات",missionSpotTests:"حالة اختبار"});
Object.assign(L.en,{missionSpotTitle:"Engineering challenges. Verifiable decisions.",missionSpotDesc:"Review candidate patches, run real checks on synthetic scenarios and examine evidence before accepting a decision.",missionSpotLink:"Start an engineering mission ↗",missionSpotCases:"missions",missionSpotTests:"test cases"});
Object.assign(L.ar,{archSpotTitle:"صمّم النظام واختبر مفاضلاته.",archSpotDesc:"جرّب الخوادم والكاش والطوابير، واكشف اختناقات السعة، وقارن تصميمين بتكلفة افتراضية ونتائج واضحة.",archSpotLink:"افتح استوديو المعمارية ↗"});
Object.assign(L.en,{archSpotTitle:"Design the system. Test the trade-offs.",archSpotDesc:"Explore app instances, caches and queues, expose capacity bottlenecks, and compare two designs with illustrative cost and explicit outcomes.",archSpotLink:"Open Architecture Studio ↗"});
Object.assign(L.ar,{assessmentSpotTitle:"اكتشف فجوات معرفتك، وتعلّم بخطوات أوضح.",assessmentSpotDesc:"اختر تخصصًا أو عينة موزعة عبر المسارات، وأجب عن أسئلة فعلية، ثم راجع تقريرًا يوضح الإجابات والتوصيات دون ادعاء إتقان شامل.",assessmentSpotLink:"ابدأ التقييم المعرفي ↗"});
Object.assign(L.en,{assessmentSpotTitle:"Discover knowledge gaps. Learn with clearer next steps.",assessmentSpotDesc:"Choose one track or a balanced cross-track sample, answer real curriculum questions, and review transparent evidence and recommendations.",assessmentSpotLink:"Start knowledge assessment ↗"});
Object.assign(L.ar,{portfolioSpotTitle:"حوّل إنجازاتك إلى ملف أعمال هندسي.",portfolioSpotDesc:"اختر أدلتك الفعلية، واكتب نبذة مهنية، وعاين ملفًا مستقلًا قابلًا للتنزيل والمشاركة بنفسك.",portfolioSpotLink:"افتح استوديو ملف الأعمال ↗"});
Object.assign(L.en,{portfolioSpotTitle:"Turn your work into an engineering portfolio.",portfolioSpotDesc:"Curate existing evidence, add your professional profile, preview a standalone page and download it to share yourself.",portfolioSpotLink:"Open Portfolio Studio ↗"});
Object.assign(L.ar,{projectSpotTitle:"تولّ دور المهندس في مشروع كامل.",projectSpotDesc:"اقرأ المتطلبات، واختر المعمارية وبدائل التنفيذ، واختبر شروط القبول ثم راجع قراراتك بالأدلة.",projectSpotLink:"ابدأ محاكاة المشروع ↗"});
Object.assign(L.en,{projectSpotTitle:"Take the engineering role in a project.",projectSpotDesc:"Review the brief, choose an architecture and implementation candidates, test the acceptance criteria and revise with evidence.",projectSpotLink:"Start project simulation ↗"});
Object.assign(L.ar,{atlasSpotTitle:"استكشف المنهج بأطلس بصري.",atlasSpotDesc:"خرائط المراحل والموضوعات، والعلاقات التعليمية الموثقة، وتغطية الاختبارات والتقدم المحلي.",atlasSpotLink:"افتح الأطلس ↗"});
Object.assign(L.en,{atlasSpotTitle:"Explore the curriculum in a visual atlas.",atlasSpotDesc:"Stage and topic maps, curated learning relationships, quiz coverage and browser-local progress.",atlasSpotLink:"Open Knowledge Atlas ↗"});
Object.assign(L.ar,{"atlasSpotTitle":"أطلس المعرفة","atlasSpotDesc":"استكشف المراحل وعلاقات الموضوعات.","projectSpotTitle":"محاكي المشروعات","projectSpotDesc":"اختر التصميم وراجع التنفيذ وشغّل شروط القبول.","portfolioSpotTitle":"استوديو ملف الأعمال","portfolioSpotDesc":"اختر أدلتك وصدّر ملف أعمال مستقلًا.","assessmentSpotTitle":"التقييم المعرفي","assessmentSpotDesc":"اختبر عينة من المنهج وراجع فجوات المعرفة.","archSpotTitle":"استوديو المعمارية","archSpotDesc":"قارن السعة والتكلفة في نماذج الأنظمة.","missionSpotTitle":"التحديات الهندسية","missionSpotDesc":"راجع بدائل الكود ونتائج الفحوص.","dashLink":"مساحة التعلّم","dashLinkDesc":"تقدمك ومراجعاتك ومساراتك المترابطة.","studioShowcaseKicker":"TOOL DIRECTORY / V19","studioShowcaseTitle":"أدوات هندسية لكل مرحلة","studioShowcaseDesc":"كل الأدوات في مكان واحد. اختر ما تحتاجه بسهولة.","toolNav":"الأدوات","heroStudioLink":"افتح مساحة التعلّم ↗","primary":"استكشف المسارات →","secondary":"خطط لتعلّمك →","learnTools":"التعلّم والتخطيط","practiceTools":"التطبيق والتقييم","designTools":"تصميم الأنظمة","careerTools":"المشروعات والتوثيق"});
Object.assign(L.en,{"atlasSpotTitle":"Knowledge atlas","atlasSpotDesc":"Explore stages and topic relationships.","projectSpotTitle":"Project simulator","projectSpotDesc":"Choose designs, review implementation and run acceptance gates.","portfolioSpotTitle":"Portfolio studio","portfolioSpotDesc":"Curate evidence and export a standalone portfolio.","assessmentSpotTitle":"Knowledge assessment","assessmentSpotDesc":"Sample the curriculum and review knowledge gaps.","archSpotTitle":"Architecture studio","archSpotDesc":"Compare modeled system capacity and cost.","missionSpotTitle":"Engineering missions","missionSpotDesc":"Review code candidates and test evidence.","dashLink":"Learning workspace","dashLinkDesc":"Progress, review priorities and connected paths.","studioShowcaseKicker":"TOOL DIRECTORY / V19","studioShowcaseTitle":"Engineering tools for each stage","studioShowcaseDesc":"All tools in one place. Choose what you need.","toolNav":"Tools","heroStudioLink":"Open learning workspace ↗","primary":"Explore roadmaps →","secondary":"Plan your learning →","learnTools":"Learn & plan","practiceTools":"Practice & assess","designTools":"Design systems","careerTools":"Career & evidence"});
const keys=["atlasSpotTitle","atlasSpotDesc","projectSpotTitle","projectSpotDesc","portfolioSpotTitle","portfolioSpotDesc","assessmentSpotTitle","assessmentSpotDesc","archSpotTitle","archSpotDesc","missionSpotTitle","missionSpotDesc","visualStudioTitle","visualStudioDesc","studioShowcaseKicker","studioShowcaseTitle","studioShowcaseDesc","consoleLabel","heroCoverageLabel","heroQuestionsLabel","heroStudioLink","coverageRingLabel","completeLabel","reliabilityTitle","reliabilityDesc","professionalTitle","academyTitle","academyDesc","curriculumKicker","curriculumTitle","curriculumDesc","pythonLabTitle","pythonLabDesc","studyTitle","studyDesc","careerTitle","careerDesc","labTitle","labDesc","navPaths","navAbout","navLearn","skipLink","learnTitle","learnDesc","gamesTitle","gamesDesc","dashLink","dashLinkDesc","dashKicker","dashTitle","dashDesc","dashAction","doneLabel","learningLabel","startedLabel","overallLabel","planKicker","planTitle","planDesc","goalLabel","levelLabel","searchLabel","difficultyLabel","sortLabel","howEyebrow","howTitle","howText","aboutEyebrow","aboutTitle","aboutText","toolNav","learnTools","practiceTools","designTools","careerTools"];
const t=k=>L[lang][k],title=i=>i[lang],url=i=>"./roadmap.html?r="+encodeURIComponent(i.slug);
const pr=i=>C.progress(i,json("rm_progress_"+i.slug,{}));
function optionLabels(el,labels){Array.from(el.options).forEach((o,i)=>o.textContent=labels[i])}
function shell(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.documentElement.dataset.theme=theme;
 for(const k of keys)$(k).textContent=t(k);
 document.querySelector(".brand-name").textContent=t("brand");document.querySelector(".brand-sub").textContent=t("brandSub");
 $("langBtn").textContent=lang==="ar"?"English":"العربية";
 $("themeBtn").textContent=theme==="dark"?"☀️":"🌙";$("themeBtn").setAttribute("aria-label",t(theme==="dark"?"themeLight":"themeDark"));$("themeBtn").title=$("themeBtn").getAttribute("aria-label");
 $("primaryNav").setAttribute("aria-label",t("primaryNav"));$("filters").setAttribute("aria-label",t("filterLabel"));$("overallBar").setAttribute("aria-label",t("overallLabel"));
 $("h1").innerHTML=lang==="ar"?'تعلّم البرمجة. <span class="accent">ابنِ مستقبلك.</span>':'Learn to code. <span class="accent">Build your future.</span>';
 for(const [id,k] of Object.entries({lead:"lead",eyebrow:"eyebrow",primaryCta:"primary",secondaryCta:"secondary",pathsTitle:"paths",pathsLead:"pathsLead",statRoadmapsLabel:"roadmapsLabel",statTopicsLabel:"topicsLabel",statBilingual:"bilingual",statSaved:"savedLabel",continueTitle:"continueTitle",continueBtn:"continue"}))$(id).textContent=t(k);
 $("search").placeholder=t("search");$("statPillText").innerHTML=t("pillText");
 const labels={"":"all",frontend:"frontend",backend:"backend",ai:"ai",devops:"devops",data:"data",mobile:"mobile",advanced:"advancedCategory"};
 document.querySelectorAll("#filters button").forEach(b=>{const on=b.dataset.filter===activeCategory;b.textContent=t(labels[b.dataset.filter]);b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))});
 optionLabels($("difficultySelect"),[t("allLevels"),t("beginner"),t("medium"),t("advanced")]);
 optionLabels($("levelSelect"),[t("beginner"),t("medium"),t("advanced")]);
 optionLabels($("sortSelect"),[t("defaultSort"),t("progressSort"),t("nameSort")]);
 if(loaded){const value=$("goalSelect").value;$("goalSelect").replaceChildren(...items.map(i=>{const o=document.createElement("option");o.value=i.slug;o.textContent=title(i);return o}));$("goalSelect").value=items.some(i=>i.slug===value)?value:"python";}
 if(!loaded)$("resultCount").textContent=t(failed?"error":"loading");
}
function renderProgress(){
 if(!loaded)return;
 const candidates=items.map(item=>({item,p:pr(item)}));
 const total=items.reduce((s,i)=>s+C.count(i),0),done=candidates.reduce((s,x)=>s+x.p.done,0),learning=candidates.reduce((s,x)=>s+x.p.learning,0);
 const started=candidates.filter(x=>x.p.done+x.p.learning+x.p.skipped>0).length,pct=total?Math.round(done/total*100):0;
 const covered=i=>Math.min(C.count(i),Math.max(0,Number(i.quiz_topic_count)||0)),qCount=i=>Math.max(0,Number(i.quiz_question_count)||0);
 const coveredTotal=items.reduce((s,i)=>s+covered(i),0),questionTotal=items.reduce((s,i)=>s+qCount(i),0);
 $("curriculumPct").textContent=(total?Math.round(coveredTotal/total*1000)/10:0)+"%";{const n=document.createElement("bdi");n.dir="ltr";n.textContent=coveredTotal+" / "+total;$("curriculumTopics").replaceChildren(n,document.createTextNode(" "+t("curriculumTopicsLabel")));}$("curriculumQuestions").textContent=questionTotal+" "+t("curriculumQuestionsLabel");$("curriculumBar").max=Math.max(1,total);$("curriculumBar").value=coveredTotal;$("curriculumBar").setAttribute("aria-label",t("curriculumCoverageLabel"));
 const totalPct=total?Math.round(coveredTotal/total*1000)/10:0;
 $("coverageRing").style.setProperty("--coverage",totalPct+"%");$("heroCoverage").textContent=totalPct+"%";$("heroCoverageBar").style.width=totalPct+"%";$("heroQuestions").textContent=questionTotal;$("consoleTopics").textContent=coveredTotal+" / "+total;$("completeTracks").textContent=items.filter(i=>C.count(i)>0&&covered(i)===C.count(i)).length+" / "+items.length;
 for(const [suffix,slug] of [["Frontend","frontend"],["Fullstack","fullstack"],["AI","ai-engineer"],["Python","python"],["Data","data"],["Mobile","mobile"],["Professional","professional"],["Backend","backend"],["Devops","devops"],["Android","android"]]){const i=items.find(x=>x.slug===slug),bar=$("coverageBar"+suffix),name=$(suffix==="Professional"?"professionalTitle":"coverageName"+suffix);$("curriculum"+suffix).textContent=i?covered(i)+" / "+C.count(i):"—";if(i){name.textContent=title(i);bar.max=Math.max(1,C.count(i));bar.value=covered(i);bar.setAttribute("aria-label",title(i)+" · "+t("curriculumCoverageLabel"));}}
 $("statRoadmaps").textContent=items.length;$("pillCount").textContent=items.length;$("statTopics").textContent=total;
 $("doneCount").textContent=done;$("learningCount").textContent=learning;$("startedCount").textContent=started+" / "+items.length;$("overallPct").textContent=pct+"%";$("overallBar").value=pct;
 const recent=C.resume(candidates,json("rm_activity",[])), hero=recent||candidates.find(x=>x.item.slug==="ai-engineer")||candidates[0];
 $("continuePanel").classList.toggle("on",Boolean(recent));
 if(recent){$("continueText").textContent=title(recent.item)+" · "+recent.p.pct+"% — "+t("continueSaved");$("continueBar").style.width=recent.p.pct+"%";$("continueBtn").href=url(recent.item);}
 if(hero){$("routePanelLabel").textContent=t(recent?"routeLabel":"notStarted");$("routePanelTitle").textContent=title(hero.item);$("routePanelMeta").textContent=C.count(hero.item)+" "+t("topics")+" · "+C.stages(hero.item)+" "+t("stages");$("routePanelPct").textContent=hero.p.pct+"%";$("heroProgressBar").style.width=hero.p.pct+"%";}
}
function renderPlanner(){
 if(!loaded)return;
 const seq=C.recommend($("goalSelect").value,$("levelSelect").value).map(s=>items.find(i=>i.slug===s)).filter(Boolean);
 $("plannerResult").innerHTML='<strong>'+esc(t("suggested"))+'</strong><div class="planner-steps">'+seq.map((i,n)=>'<a href="'+url(i)+'"><span class="step-no">'+(n+1)+'</span><span>'+esc(title(i))+'</span><span aria-hidden="true">↗</span></a>').join("")+'</div><small>'+esc(t("planNote"))+'</small>';
}
function draw(){
 if(!loaded)return;
 const query=$("search").value,level=$("difficultySelect").value,sort=$("sortSelect").value;
 const shown=items.filter(i=>C.match(i,query,activeCategory,level));
 if(sort==="progress")shown.sort((a,b)=>pr(b).pct-pr(a).pct||pr(b).done-pr(a).done);
 if(sort==="name")shown.sort((a,b)=>title(a).localeCompare(title(b),lang));
 $("resultCount").textContent=shown.length+" / "+items.length+" "+t("result");
 $("grid").innerHTML=shown.map(i=>{
   const p=pr(i),difficulty=C.levels[i.slug]||"medium",featured=i.slug==="professional";
   return '<a class="card '+(featured?"featured-card":"")+'" href="'+url(i)+'"><div class="card-art art-'+esc(i.slug)+'" style="--card-accent:'+safeColor(i.color)+'">'+art(i.slug)+(featured?'<span class="featured">★ '+esc(t("featured"))+'</span>':"")+'</div><div class="card-body"><h3>'+esc(title(i))+'<span class="en-name">'+esc(i[lang==="ar"?"en":"ar"])+'</span></h3><p>'+esc(i["desc_"+lang])+'</p><div class="meta"><span>'+C.count(i)+' '+esc(t("topics"))+' · '+C.stages(i)+' '+esc(t("stages"))+'</span><span class="difficulty">'+esc(t(difficulty))+'</span></div><div class="hub-card-progress"><span>'+p.done+' / '+p.total+' '+esc(t("doneLabel"))+'</span><b>'+p.pct+'%</b><progress max="100" value="'+p.pct+'" aria-label="'+esc(t("overallLabel"))+'"></progress></div><div class="card-link">'+esc(t(p.done+p.learning+p.skipped?"resume":"start"))+' <span aria-hidden="true">→</span></div></div></a>';
 }).join("")||'<div class="empty-state"><p>'+esc(t("empty"))+'</p><button class="btn" type="button" id="clearFilters">'+esc(t("clear"))+'</button></div>';
 if($("clearFilters"))$("clearFilters").addEventListener("click",()=>{activeCategory="";$("search").value="";$("difficultySelect").value="";shell();draw();$("search").focus()});
}
function refresh(){renderProgress();draw();renderPlanner()}
$("langBtn").addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";set("rm_lang",lang);window.dispatchEvent(new CustomEvent("rm:language-changed",{detail:{lang}}));shell();refresh()});
$("themeBtn").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";set("rm_theme",theme);shell()});
$("search").addEventListener("input",draw);$("difficultySelect").addEventListener("change",draw);$("sortSelect").addEventListener("change",draw);
document.querySelectorAll("#filters button").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.filter;shell();draw()}));
$("goalSelect").addEventListener("change",renderPlanner);$("levelSelect").addEventListener("change",renderPlanner);
for(const event of ["rm:sync-applied","pageshow","storage"])window.addEventListener(event,()=>{if(loaded)refresh()});
async function load(){
 try{
  let d;for(const path of ["./data/roadmaps.json","./data/index.json"]){try{const r=await fetch(path);if(!r.ok)throw Error("HTTP");const x=await r.json();if(!Array.isArray(x.roadmaps)||!x.roadmaps.length||x.roadmaps.some(i=>!i||!/^[-a-z]+$/.test(i.slug)||typeof i.ar!=="string"||typeof i.en!=="string"))throw Error("catalog");d=x;break}catch(_){}}
  if(!d)throw Error("catalog unavailable");items=d.roadmaps;loaded=true;failed=false;shell();refresh();
 }catch(_){failed=true;shell();}
}
shell();load();
})();
