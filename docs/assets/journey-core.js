/* Bilingual curated starting journeys; recommendations are not prerequisites or skill certification. */
(function(root){const factory=function createJourney(){
 const goals=[
 {id:"explore",label:["لم أحدد هدفي بعد","I'm exploring"],desc:["ابدأ بفهم البرمجة، ثم اكتشف المجالات قبل التخصص.","Understand coding, then explore fields before specializing."],track:"python",base:["python","syntax"],entry:["python","functions"],mid:["python","collections"],advanced:["professional","clean-code"],specialist:["professional","system-design"],practice:"python",deep:"project",deliver:["برنامج صغير يحسب نتيجة ويعرضها.","A small program that calculates and prints a result."]},
 {id:"python",label:["تعلم البرمجة بلغة بايثون","Learn programming with Python"],desc:["اكتب برامج مفيدة، ثم انتقل إلى الأتمتة أو التطبيقات الخلفية والبيانات.","Write useful programs, then explore automation, backend or data."],track:"python",base:["python","syntax"],entry:["python","functions"],mid:["python","errors"],advanced:["python","pytest"],specialist:["python","perf"],practice:"python",deep:"python",deliver:["برنامج يعالج مدخلات صحيحة وخاطئة مع اختبارات.","A program that handles valid and invalid inputs with tests."]},
 {id:"frontend",label:["بناء وتصميم مواقع الويب","Build and design websites"],desc:["تعلّم كيف تظهر الصفحات وكيف تصبح تفاعلية ومتوافقة مع الهاتف.","Learn how pages render, interact and adapt to mobile."],track:"frontend",base:["frontend","html-basics"],entry:["frontend","css-basics"],mid:["frontend","dom"],advanced:["frontend","testing"],specialist:["frontend","perf"],practice:"lab",deep:"atlas",deliver:["واجهة عربية متجاوبة تحتوي نموذجًا وتحققًا من المدخلات.","A responsive Arabic interface with a form and input validation."]},
 {id:"backend",label:["برمجة الخوادم وقواعد البيانات","Build APIs and databases"],desc:["تعلّم ما يحدث خلف الشاشة: طلبات، بيانات، صلاحيات وأمان.","Learn what happens behind the screen: requests, data, permissions and security."],track:"backend",base:["python","syntax"],entry:["backend","backend-http"],mid:["backend","backend-rest"],advanced:["backend","backend-api-sec"],specialist:["backend","backend-system-design"],practice:"access",deep:"architecture",deliver:["خدمة مهام بواجهات واضحة وعزل وصول واختبارات فشل.","A task API with clear contracts, access isolation and failure tests."]},
 {id:"fullstack",label:["بناء موقع أو تطبيق ويب متكامل","Build a complete web product"],desc:["اربط الواجهة بالخادم وقاعدة البيانات، ثم اختبر المنتج.","Connect the interface, server and database, then verify the product."],track:"fullstack",base:["frontend","html-basics"],entry:["fullstack","html-fs"],mid:["fullstack","api-fs"],advanced:["fullstack","test-fs"],specialist:["fullstack","scale-fs"],practice:"orders",deep:"project",deliver:["لوحة طلبات بسيطة تتعامل مع الأخطاء وتعرض نتائج صحيحة.","A small order dashboard with error handling and correct results."]},
 {id:"ai-engineer",label:["تطوير تطبيقات الذكاء الاصطناعي","Build AI applications"],desc:["تعلّم أساس البرمجة والتعامل مع النماذج، ثم الأدلة والتقييم والأمان.","Learn coding and model integration, then grounding, evaluation and safety."],track:"ai-engineer",base:["python","syntax"],entry:["ai-engineer","api-basics"],mid:["ai-engineer","structured"],advanced:["ai-engineer","eval"],specialist:["ai-engineer","safety"],practice:"ai",deep:"missions",deliver:["مساعد يجيب من مصادر محددة ويرفض الادعاء دون دليل.","An assistant that answers from defined sources and abstains without evidence."]},
 {id:"mobile",label:["تطوير تطبيقات الجوال","Build mobile apps"],desc:["ابدأ بواجهة الجوال والتنقل، ثم التخزين والعمل دون اتصال.","Start with mobile UI and navigation, then local and offline data."],track:"mobile",base:["frontend","js-syntax"],entry:["mobile","mobile-ux"],mid:["mobile","state-mob"],advanced:["mobile","storage-mob"],specialist:["mobile","crash"],practice:"sync",deep:"frame",deliver:["تطبيق مهام يحفظ العمل عند انقطاع الاتصال ويختبر الاستعادة.","A task app that preserves work offline and tests recovery."]},
 {id:"android",label:["تطوير تطبيقات Android الأصلية","Build native Android apps"],desc:["ابدأ بكوتلن، ثم الواجهة ودورة الحياة والتخزين والأداء.","Start with Kotlin, then UI, lifecycle, storage and performance."],track:"android",base:["android","android-kotlin"],entry:["android","android-kotlin-basics"],mid:["android","android-compose"],advanced:["android","android-lifecycle"],specialist:["android","android-benchmark"],practice:"lifecycle",deep:"frame",deliver:["شاشة مهام تستعيد الحالة وتتعامل مع الإغلاق وإعادة الفتح.","A task screen with deliberate state restoration and reopening behavior."]},
 {id:"data",label:["هندسة البيانات وتحليلها","Engineer and analyze data"],desc:["تعلم جمع البيانات وتنظيفها والتحقق منها قبل استخدامها في القرارات.","Learn to collect, clean and validate data before using it in decisions."],track:"data",base:["python","collections"],entry:["data","sql-de"],mid:["data","etl"],advanced:["data","quality"],specialist:["data","gov"],practice:"pipeline",deep:"pipeline",deliver:["خط بيانات ينتج مؤشرات مع فحص التكرار والقيم غير الصالحة.","A pipeline producing metrics with duplicate and invalid-value checks."]},
 {id:"devops",label:["تشغيل الأنظمة ونشر البرامج","Operate and release software"],desc:["تعلم الخوادم والشبكات والنشر ثم المراقبة والتعافي.","Learn servers, networking and releases, then monitoring and recovery."],track:"devops",base:["python","syntax"],entry:["devops","devops-os-concepts"],mid:["devops","devops-docker"],advanced:["devops","devops-slo"],specialist:["devops","devops-incident"],practice:"canary",deep:"reliability",deliver:["خدمة تجريبية لها فحوص صحة وخطة نشر وتراجع موثقة.","A test service with health checks and a documented rollout and rollback plan."]},
 {id:"professional",label:["رفع مستواي في الهندسة البرمجية","Grow as a software engineer"],desc:["ابنِ عادات حل المشكلات والمراجعة والاختبار والتصميم والتسليم.","Build habits in problem solving, review, testing, design and delivery."],track:"professional",base:["python","syntax"],entry:["professional","problem-solving"],mid:["professional","clean-code"],advanced:["professional","code-review"],specialist:["professional","system-design"],practice:"missions",deep:"project",deliver:["مشروع موثق بمعايير قبول واختبارات وقرارات معمارية.","A documented project with acceptance criteria, tests and architecture decisions."]}
 ];
 const levels=[
 {id:"beginner",label:["من الصفر","Starting from zero"],desc:["لم أكتب كودًا أو لا أعرف من أين أبدأ.","I have never coded or don't know where to start."]},
 {id:"medium",label:["أعرف الأساسيات","I know the basics"],desc:["كتبت برامج بسيطة وأريد بناء شيء مفيد.","I have written simple programs and want to build something useful."]},
 {id:"advanced",label:["مطور أمارس البرمجة","Practicing developer"],desc:["أبني تطبيقات وأريد رفع الجودة ومهارات العمل.","I build apps and want stronger engineering skills."]},
 {id:"specialist",label:["متخصص / أتوسع","Specialist / expanding"],desc:["أبحث عن التصميم المتقدم والمفاضلات والأدلة العملية.","I want advanced design, trade-offs and practical evidence."]}
 ];
 const practice={
 python:{href:"./python-lab.html",label:["مختبر بايثون المحلي","Local Python lab"],desc:["تمارين واختبارات على جهاز فيه Python؛ اقرأ الشرح أولًا.","Exercises and tests on a computer with Python; read the instructions first."],mode:"local"},
 lab:{href:"./lab.html?lab=orders",label:["مختبر البرمجة","Coding lab"],desc:["اكتب JavaScript وتحقق من الحالات المعطاة.","Write JavaScript and verify the provided cases."],mode:"browser"},
 access:{href:"./missions.html?m=access",label:["تحدي عزل الوصول","Access isolation mission"],desc:["راجع بدائل التنفيذ واختبر سياسات الوصول على بيانات اصطناعية.","Review implementation candidates and test access policies with synthetic data."],mode:"browser"},
 orders:{href:"./lab.html?lab=orders",label:["اختبار حساب الطلبات","Order totals exercise"],desc:["نفّذ الحساب ثم اختبر المدخلات غير الصالحة والحالات الحدية.","Implement totals and test invalid inputs and edge cases."],mode:"browser"},
 ai:{href:"./learn/ai-rag-agents.html",label:["درس RAG والوكلاء","RAG and agents lesson"],desc:["اقرأ الأمثلة واكتب معيارًا للتحقق من الأدلة.","Read examples and define an evidence-validation criterion."],mode:"reading"},
 sync:{href:"./studio.html#sync",label:["مختبر المزامنة دون اتصال","Offline sync lab"],desc:["جرّب الانقطاع والتكرار واستعادة الاتصال في النموذج.","Explore disconnects, replay and reconnection in the model."],mode:"browser"},
 lifecycle:{href:"./learn.html?lesson=lifecycle",label:["مختبر دورة الحياة","Lifecycle lab"],desc:["قارن الحالة المؤقتة والمحفوظة والدائمة.","Compare temporary, saved and persistent state."],mode:"browser"},
 frame:{href:"./learn.html?lesson=frame",label:["مختبر ميزانية الإطار","Frame budget lab"],desc:["قارن فترات العرض والعمل المفترض؛ ليس قياس أداء جهاز.","Compare nominal display periods and assumed work; not a device benchmark."],mode:"browser"},
 pipeline:{href:"./studio.html#pipeline",label:["مختبر خط البيانات","Data pipeline lab"],desc:["افحص البيانات الاصطناعية والتكرار والتجميع.","Inspect synthetic data, duplicates and aggregation."],mode:"browser"},
 canary:{href:"./learn.html?lesson=canary",label:["مختبر النشر التدريجي","Canary lab"],desc:["قارن معدلات الأخطاء ضمن سياسة تعليمية محددة.","Compare error rates under a defined teaching policy."],mode:"browser"},
 reliability:{href:"./reliability.html",label:["مختبر الموثوقية","Reliability lab"],desc:["حلّل هدف الخدمة والحوادث وحدود الأدلة.","Analyze service objectives, incidents and evidence limits."],mode:"browser"},
 missions:{href:"./missions.html",label:["التحديات الهندسية","Engineering missions"],desc:["راجع خيارات التنفيذ ونتائج اختبارات الحالات.","Review implementation options and fixture outcomes."],mode:"browser"},
 project:{href:"./project.html",label:["محاكي المشروعات","Project simulator"],desc:["وازن متطلبات وسعة وتكلفة وقواعد قبول تعليمية.","Balance requirements, capacity, cost and educational acceptance gates."],mode:"browser"},
 architecture:{href:"./architecture.html",label:["استوديو المعمارية","Architecture studio"],desc:["جرّب سعة النموذج عند تغيير المكونات والأعطال.","Explore modeled capacity with component and failure changes."],mode:"browser"},
 atlas:{href:"./atlas.html?r=frontend",label:["أطلس موضوعات الويب","Web knowledge atlas"],desc:["افحص العلاقات الموثقة وحدد فجوات معرفتك.","Inspect documented relationships and identify knowledge gaps."],mode:"browser"}
 };
 const exercises=[
 {id:"variable",title:["المتغير: خزّن قيمة","Variable: store a value"],explain:["المتغير اسم يشير إلى قيمة. هنا price يحمل 5 وquantity يحمل 3، والنجمة * تعني الضرب.","A variable is a name referring to a value. Here price is 5 and quantity is 3; * means multiplication."],code:"price = 5\nquantity = 3\nprint(price * quantity)",question:["ماذا سيطبع البرنامج؟","What will the program print?"],options:["8","15","53"],answer:1,feedback:["5 × 3 = 15. الدالة print تعرض الناتج، ولا تجمع الأرقام كنصوص هنا.","5 × 3 = 15. print displays the result; the numbers are not strings here."]},
 {id:"condition",title:["الشرط: اتخذ قرارًا","Condition: make a decision"],explain:["if تعني نفّذ هذا الجزء إذا كان الشرط صحيحًا. else تُستخدم إذا لم يتحقق الشرط.","if runs its block when a condition is true. else runs when it is false."],code:'score = 70\nif score >= 60:\n    print("Pass")\nelse:\n    print("Try again")',question:["ماذا يظهر عندما تكون الدرجة 70؟","What appears when the score is 70?"],options:["Try again","60","Pass"],answer:2,feedback:["70 أكبر من أو يساوي 60، لذلك ينفذ الجزء الأول ويطبع Pass.","70 is greater than or equal to 60, so the first block prints Pass."]},
 {id:"loop",title:["التكرار: نفّذ العمل أكثر من مرة","Loop: repeat work"],explain:["for تمر على عناصر المجموعة واحدًا واحدًا. هنا تضيف كل قيمة إلى total.","for visits collection items one by one. Here each value is added to total."],code:"total = 0\nfor n in [2, 4, 6]:\n    total = total + n\nprint(total)",question:["ما الناتج بعد المرور على القيم الثلاث؟","What is the result after visiting all three values?"],options:["12","6","0"],answer:0,feedback:["يصبح المجموع 2 ثم 6 ثم 12. البرنامج يعرض المجموع الأخير.","The total becomes 2, then 6, then 12. The program prints the final sum."]}
 ];
 const topicNames={
  "python/syntax": [
    "الصياغة والأنواع",
    "Syntax, types, control flow"
  ],
  "python/collections": [
    "المجموعات والاختصارات",
    "Collections & comprehensions"
  ],
  "python/functions": [
    "الدوال والإغلاقات",
    "Functions, args, closures"
  ],
  "python/errors": [
    "الاستثناءات ومديري السياق",
    "Exceptions & context managers"
  ],
  "python/perf": [
    "قياس الأداء",
    "Profiling & performance"
  ],
  "python/pytest": [
    "الاختبارات",
    "pytest & coverage"
  ],
  "professional/problem-solving": [
    "حل المشكلات وتفكيكها",
    "Problem Solving & Decomposition"
  ],
  "professional/clean-code": [
    "الكود النظيف والتسمية",
    "Clean Code & Naming"
  ],
  "professional/code-review": [
    "آداب مراجعة الكود",
    "Code Review Etiquette"
  ],
  "professional/system-design": [
    "تصميم الأنظمة",
    "System Design"
  ],
  "frontend/html-basics": [
    "HTML الدلالية",
    "Semantic HTML"
  ],
  "frontend/css-basics": [
    "المحددات ونموذج الصندوق",
    "Selectors, box model"
  ],
  "frontend/js-syntax": [
    "الصياغة وأنواع البيانات",
    "Syntax & data types"
  ],
  "frontend/dom": [
    "التعامل مع DOM",
    "DOM manipulation"
  ],
  "frontend/testing": [
    "الاختبارات",
    "Testing (Vitest, Playwright)"
  ],
  "frontend/perf": [
    "الأداء ومؤشرات الويب",
    "Web performance & Core Web Vitals"
  ],
  "backend/backend-http": [
    "ما هو HTTP؟",
    "What is HTTP?"
  ],
  "backend/backend-rest": [
    "REST",
    "REST"
  ],
  "backend/backend-api-sec": [
    "أفضل ممارسات أمن الـAPI",
    "API security best practices"
  ],
  "backend/backend-system-design": [
    "تصميم الأنظمة",
    "System design"
  ],
  "fullstack/html-fs": [
    "الأساسيات الثلاثة",
    "HTML, CSS, JS"
  ],
  "fullstack/api-fs": [
    "الواجهات ودوال الخادم",
    "REST APIs & server functions"
  ],
  "fullstack/test-fs": [
    "هرم الاختبارات",
    "Testing pyramid"
  ],
  "fullstack/scale-fs": [
    "الكاش والأداء",
    "Caching & performance"
  ],
  "ai-engineer/api-basics": [
    "التعامل مع الواجهات",
    "Working with APIs"
  ],
  "ai-engineer/structured": [
    "المخرجات المهيكلة",
    "Structured output & JSON mode"
  ],
  "ai-engineer/eval": [
    "التقييم وحواجز الأمان",
    "Evaluations & guardrails"
  ],
  "ai-engineer/safety": [
    "العزل والصلاحيات",
    "Sandboxing & permissions"
  ],
  "mobile/mobile-ux": [
    "أنماط تجربة الجوال",
    "Mobile UX patterns"
  ],
  "mobile/state-mob": [
    "الحالة وجلب البيانات",
    "State & data fetching"
  ],
  "mobile/storage-mob": [
    "التخزين والعمل دون اتصال",
    "Local storage & offline"
  ],
  "mobile/crash": [
    "مراقبة الأعطال",
    "Crash & performance monitoring"
  ],
  "android/android-kotlin": [
    "كوتلن (موصى بها)",
    "Kotlin (recommended)"
  ],
  "android/android-kotlin-basics": [
    "أساسيات كوتلن",
    "Basics of Kotlin"
  ],
  "android/android-lifecycle": [
    "دورة حياة النشاط وتغيّر الحالة",
    "Activity lifecycle & state changes"
  ],
  "android/android-compose": [
    "جِت باك كومبوز",
    "Jetpack Compose"
  ],
  "android/android-benchmark": [
    "قياس أداء Jetpack",
    "Jetpack Benchmark"
  ],
  "data/sql-de": [
    "SQL متقدم",
    "Advanced SQL"
  ],
  "data/etl": [
    "ETL مقابل ELT",
    "ETL vs ELT"
  ],
  "data/quality": [
    "جودة البيانات",
    "Data quality & contracts"
  ],
  "data/gov": [
    "الحوكمة والخصوصية",
    "Governance & privacy"
  ],
  "devops/devops-os-concepts": [
    "العمليات والذاكرة وأنظمة الملفات والصلاحيات",
    "Processes, memory, filesystems, permissions"
  ],
  "devops/devops-docker": [
    "دوكر",
    "Docker"
  ],
  "devops/devops-slo": [
    "مؤشرات وأهداف الخدمة وميزانية الأخطاء",
    "SLI / SLO / error budgets"
  ],
  "devops/devops-incident": [
    "الاستجابة للحوادث والتحليل اللاحق",
    "Incident response & postmortems"
  ]
};
 function topic(ref){return {kind:"topic",ref:ref.slice(),label:topicNames[ref.join("/")].slice(),href:"./roadmap.html?r="+encodeURIComponent(ref[0])+"&topic="+encodeURIComponent(ref[1])}}
 function plan(goal,level){const g=goals.find(x=>x.id===goal),l=levels.find(x=>x.id===level);if(!g||!l)return null;
 const tool=id=>({kind:"practice",...practice[id]}),study={kind:"study",href:"./study.html?r="+encodeURIComponent(g.track)},assessment={kind:"assessment",href:"./assessment.html?r="+encodeURIComponent(g.track)},portfolio={kind:"portfolio",href:"./portfolio.html"};
 const steps=level==="beginner"?[topic(g.base),topic(g.entry),study]:level==="medium"?[topic(g.mid),tool(g.practice),study]:level==="advanced"?[topic(g.advanced),tool(g.practice),assessment]:[topic(g.specialist),tool(g.deep),portfolio];
 return {goal:g.id,level:l.id,track:g.track,desc:g.desc,deliver:g.deliver,steps};
 }
 function check(id,choice){const e=exercises.find(x=>x.id===id);if(!e||!Number.isInteger(choice)||choice<0||choice>=e.options.length)return null;return {correct:choice===e.answer,feedback:e.feedback.slice()}}
 return {goals,levels,exercises,plan,check};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapJourneyCore=api;})(typeof globalThis==='object'?globalThis:this);
