/* Bilingual concept lessons; estimated study minutes are editorial guidance. */
(function(root){const lessons=[
  {
    "id": "dns",
    "topic": "backend-dns",
    "number": "01",
    "name": [
      "ذاكرة DNS وتغيير الوجهة",
      "DNS caching & endpoint changes"
    ],
    "tag": [
      "الشبكات",
      "Networking"
    ],
    "minutes": 12,
    "description": [
      "لماذا يستمر بعض العملاء في الوصول إلى الوجهة القديمة بعد تغيير سجل DNS؟ جرّب الخط الزمني بدل التخمين.",
      "Why can clients still reach the old endpoint after a DNS record change? Experiment with a timeline rather than guessing."
    ],
    "concept": [
      "يحتفظ المحلل بالجواب A من لحظة التخزين حتى انتهاء TTL. لا يؤدي تغيير السجل المرجعي إلى B إلى مسح الجواب المخزن. عند انتهاء الصلاحية يعيد المحلل طلب الجواب المرجعي.",
      "The resolver keeps answer A from the cache-fill time until TTL expires. Changing the authoritative record to B does not purge cached A. At expiry, a new lookup retrieves the current authoritative answer."
    ],
    "task": [
      "اضبط وقت الاستعلام قبل انتهاء TTL وبعده، ثم قارن الجواب الذي يراه العميل بالقيمة المرجعية.",
      "Move the query before and after TTL expiry, then compare the client answer with the authoritative value."
    ],
    "limits": [
      "نموذج لمحلل واحد واستعلام لاحق واحد. نفترض تخزين A عند الزمن صفر قبل أي تغيير، وعدم وجود أخطاء أو تمديد للصلاحية أو كاش وسيط. ليست محاكاة انتشار DNS عالميًا.",
      "One resolver and one later query. A is cached at t=0 before any change. No errors, stale-serving policy or intermediary cache. This is not a global propagation simulator."
    ],
    "fields": {
      "ttl": [
        "TTL (ثانية)",
        "TTL (seconds)"
      ],
      "change": [
        "وقت تغيير السجل (ثانية)",
        "Record change (seconds)"
      ],
      "query": [
        "وقت استعلام العميل (ثانية)",
        "Client query (seconds)"
      ]
    },
    "presets": [
      [
        "قبل انتهاء الصلاحية",
        "Before expiry"
      ],
      [
        "عند انتهاء الصلاحية",
        "At expiry"
      ],
      [
        "انتهى قبل التغيير",
        "Expiry before change"
      ]
    ],
    "code": "function lookup(now, cached, origin) {\n  if (now < cached.expiresAt) {\n    return cached.value;\n  }\n  return origin;\n}",
    "codeNote": [
      "مقتطف تعليمي لقرار استخدام الكاش، وليس محلل DNS قابلًا للنشر.",
      "Illustrative cache decision, not a deployable DNS resolver."
    ],
    "question": [
      "إذا كانت TTL تساوي 60 ثانية، وتغير السجل بعد 20 ثانية، فماذا يرجع الاستعلام بعد 40 ثانية؟",
      "With TTL 60s and an origin change at 20s, what does the query at 40s return?"
    ],
    "options": [
      [
        "A — الجواب المخزن",
        "A — cached answer"
      ],
      [
        "B — الجواب المرجعي الجديد",
        "B — new authoritative answer"
      ],
      [
        "لا جواب حتى إعادة التسجيل",
        "No answer until re-registration"
      ]
    ],
    "answer": 0,
    "explanation": [
      "عند 40 ثانية لم تنتهِ صلاحية الجواب A؛ تغيير المرجع لا يبطل هذا الكاش فورًا.",
      "At 40s, cached A has not expired; the authoritative change does not immediately invalidate it."
    ],
    "reference": "https://www.rfc-editor.org/rfc/rfc1034"
  },
  {
    "id": "replay",
    "topic": "backend-sse",
    "number": "02",
    "name": [
      "استعادة تدفق الأحداث",
      "Recovering an event stream"
    ],
    "tag": [
      "واجهات API",
      "APIs"
    ],
    "minutes": 15,
    "description": [
      "اكتشف متى تكفي إعادة الأحداث بعد انقطاع الاتصال، ومتى تحتاج حالة العميل إلى إعادة مزامنة كاملة.",
      "Explore when replay after a disconnect is enough and when client state needs a full resynchronization."
    ],
    "concept": [
      "يمكن للعميل إرسال مؤشر آخر حدث رآه. إذا كان الحدث التالي المطلوب أقدم من بداية التاريخ المحتفظ به، فإعادة الأحداث المتاحة وحدها لا تعيد بناء الحالة الصحيحة. يجب أن يقرر التطبيق مسار التعافي.",
      "A client may send a cursor for its last observed event. If the next required event predates retained history, replaying only available events cannot reconstruct complete state. The application must define a recovery path."
    ],
    "task": [
      "غيّر المؤشر وعدد الأحداث المحتفظ بها. اختبر المؤشر المتأخر جدًا، والمؤشر الذي يقع قبل أول حدث محفوظ مباشرة، والمؤشر الأحدث.",
      "Change the cursor and retention. Try a too-old cursor, one just before the oldest retained event, and the latest cursor."
    ],
    "limits": [
      "معرفات عددية متتالية من 1؛ الخادم يحتفظ بآخر N أحداث. لا ينفذ النموذج اتصال SSE أو مصادقة أو ترتيبًا موزعًا؛ إعادة المزامنة قرار تطبيقي وليست ميزة تلقائية للبروتوكول.",
      "Consecutive numeric IDs from 1; server retains the last N events. No live SSE connection, authentication or distributed ordering. Resynchronization is an application decision, not automatic protocol behavior."
    ],
    "fields": {
      "latest": [
        "معرف أحدث حدث",
        "Latest event ID"
      ],
      "retained": [
        "عدد الأحداث المحتفظ بها",
        "Retention count"
      ],
      "cursor": [
        "آخر حدث لدى العميل",
        "Client's last event ID"
      ]
    },
    "presets": [
      [
        "فجوة في السجل",
        "History gap"
      ],
      [
        "استرجاع كامل",
        "Replay available"
      ],
      [
        "متزامن بالفعل",
        "Already caught up"
      ]
    ],
    "code": "function recovery(cursor, first, latest) {\n  if (cursor > latest) return 'invalid';\n  if (cursor < first - 1) return 'resync';\n  if (cursor === latest) return 'caught-up';\n  return 'replay';\n}",
    "codeNote": [
      "هذا عقد تعليمي لمؤشرات متتالية؛ في الأنظمة الفعلية حدد عقد المؤشر والتفويض وتكرار الأحداث.",
      "Teaching contract for consecutive cursors; real systems need cursor semantics, authorization and duplicate handling."
    ],
    "question": [
      "آخر حدث لدى العميل 3، والمحفوظ 5 إلى 7. ما الإجراء المناسب؟",
      "Client last saw event 3; retained events are 5–7. What is appropriate?"
    ],
    "options": [
      [
        "اعتبار العميل متزامنًا",
        "Treat the client as caught up"
      ],
      [
        "كشف الفجوة واتباع عقد إعادة المزامنة",
        "Detect the gap and follow the resync contract"
      ],
      [
        "تجاهل الحدث المفقود دائمًا",
        "Always ignore the missing event"
      ]
    ],
    "answer": 1,
    "explanation": [
      "الحدث 4 غير متاح. يلزم كشف الفجوة بدل الادعاء بأن الاسترجاع كامل.",
      "Event 4 is unavailable. Detect the gap rather than claiming replay is complete."
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"
  },
  {
    "id": "version",
    "topic": "backend-acid",
    "number": "03",
    "name": [
      "منع ضياع تحديثات البيانات",
      "Preventing lost updates"
    ],
    "tag": [
      "قواعد البيانات",
      "Databases"
    ],
    "minutes": 18,
    "description": [
      "جرّب عمليتين تقرآن نفس القيمة، ثم قارِن الكتابة العمياء والتحقق من الإصدار وإعادة الحساب.",
      "Let two operations read the same value, then compare blind writes with version checks and a fresh calculation."
    ],
    "concept": [
      "إذا قرأت عمليتان نفس الإصدار ثم كتبت كل منهما قيمة محسوبة من القراءة القديمة، قد تضيع مساهمة العملية الأولى. يمكن لشرط تحديث ذري على رقم الإصدار كشف التعارض. لا تُعد المحاولة ناجحة حتى تتأكد من نتيجة التحديث.",
      "If two operations read the same version then write values calculated from stale reads, the first contribution can be lost. An atomic version-conditioned update detects the conflict. Verify the affected rows before claiming success."
    ],
    "task": [
      "غيّر القيمة الابتدائية والتغييرين. لاحظ كيف يختلف التحديث الأخير الأعمى عن تطبيق التغييرين، وما يحدث إذا رفضنا الإصدار القديم ثم أعدنا الحساب.",
      "Change the starting value and both deltas. Compare the last blind write with both changes applied, then reject a stale version and recompute."
    ],
    "limits": [
      "نموذج لقيمة عددية عامة تسمح بالسالب، وليس رصيدًا ماليًا. نفترض أن A ينجح أولًا، وB يقرأ الإصدار القديم، ثم يُعاد حساب B مرة واحدة دون منافس جديد. لا يختبر النموذج معاملات أو قفلًا أو قاعدة بيانات حقيقية.",
      "Generic signed integer counter, not money. A commits first; B read the stale version, then retries once without another competing update. No real transactions, locks or database."
    ],
    "fields": {
      "initial": [
        "القيمة الابتدائية",
        "Initial value"
      ],
      "a": [
        "تغيير العملية A",
        "Operation A delta"
      ],
      "b": [
        "تغيير العملية B",
        "Operation B delta"
      ]
    },
    "presets": [
      [
        "زيادة متزامنة",
        "Concurrent increments"
      ],
      [
        "زيادة ونقصان",
        "Mixed changes"
      ],
      [
        "نقص بعد زيادة",
        "Decrement after increment"
      ]
    ],
    "code": "UPDATE counters\nSET value = :new_value,\n    version = version + 1\nWHERE id = :id\n  AND version = :expected_version;\n-- Check affected rows; on conflict,\n-- read current state and recompute safely.",
    "codeNote": [
      "SQL تصوري بمعاملات ربط. يجب التحقق من التفويض وقيود البيانات وعدد الصفوف المتأثرة، وحدود إعادة المحاولة في التنفيذ الحقيقي.",
      "Illustrative parameterized SQL. Real implementation needs authorization, invariants, affected-row checks and bounded retry policy."
    ],
    "question": [
      "قيمة 10. قرأ A وB نفس الإصدار؛ يضيف A خمسة وB ثلاثة. بعد كتابة A، ماذا يجب أن يفعل B عند فشل شرط الإصدار؟",
      "Value 10. A and B read the same version; A adds 5, B adds 3. After A writes, B's version condition fails. What should B do?"
    ],
    "options": [
      [
        "يكتب 13 دون شرط",
        "Write 13 without a condition"
      ],
      [
        "يعلن النجاح دون تحديث",
        "Report success without updating"
      ],
      [
        "يقرأ 15 ويعيد الحساب إلى 18 وفق سياسة آمنة",
        "Read 15 and recompute 18 under a safe policy"
      ]
    ],
    "answer": 2,
    "explanation": [
      "فشل الشرط يعني عدم تطبيق B في هذا النموذج. إعادة القراءة والحساب تحافظ على التغييرين إذا لم يقع تعارض جديد.",
      "A failed condition means B did not apply in this model. A fresh read and recomputation preserve both deltas if no new conflict occurs."
    ],
    "reference": "https://www.postgresql.org/docs/current/transaction-iso.html"
  },
{
  "id": "canary",
  "topic": "devops-datadog",
  "track": "devops",
  "number": "04",
  "name": [
    "النشر التدريجي وقرار الإصدار",
    "Canary deployment decisions"
  ],
  "tag": [
    "التشغيل والموثوقية",
    "Operations & reliability"
  ],
  "minutes": 15,
  "description": [
    "قارن النسخة المرشحة بالنسخة المرجعية قبل توسيع النشر.",
    "Compare a candidate release with its control before expanding rollout."
  ],
  "concept": [
    "نقارن معدلي الخطأ في عينتين متساويتين. هذه السياسة التعليمية تنتظر 500 طلب لكل مجموعة، وتوصي بالتراجع إذا زاد معدل المرشح عن المرجع بأكثر من نقطة مئوية أو تجاوز 5%.",
    "Compare error rates in equal-sized cohorts. This teaching policy waits for 500 requests per cohort and recommends rollback if candidate errors exceed control by more than one percentage point or exceed 5%."
  ],
  "task": [
    "جرّب زيادة أخطاء المرشح، ثم خفّض حجم العينة ولاحظ الفرق بين الانتظار والتراجع.",
    "Increase candidate errors, then reduce the sample and compare hold with rollback."
  ],
  "limits": [
    "سياسة افتراضية مبسطة وليست اختبار دلالة إحصائية أو توصية إنتاجية. لا تتضمن زمن الاستجابة أو اختلاف توزيع الحمل أو مدة الرصد. قرار التقدم يعني اجتياز هذه القاعدة فقط.",
    "Illustrative policy, not a statistical significance test or production recommendation. It excludes latency, workload mix and observation duration. Advance only means this rule passed."
  ],
  "fields": {
    "control": [
      "أخطاء النسخة المرجعية",
      "Control errors"
    ],
    "candidate": [
      "أخطاء النسخة المرشحة",
      "Candidate errors"
    ],
    "sample": [
      "عدد الطلبات لكل مجموعة",
      "Requests per cohort"
    ]
  },
  "presets": [
    [
      "تراجع واضح",
      "Regression"
    ],
    [
      "اجتياز القاعدة",
      "Rule passes"
    ],
    [
      "عينة صغيرة",
      "Small sample"
    ]
  ],
  "code": "// Equal cohorts; validated integer counts\nif (sample < 500) return 'hold';\nif ((candidate - control) * 100 > sample ||\n    candidate * 100 > sample * 5) return 'rollback';\nreturn 'advance';",
  "codeNote": [
    "لا ينفذ هذا المثال نشرًا أو تراجعًا حقيقيًا.",
    "This example does not execute a deployment or rollback."
  ],
  "question": [
    "في عينة من 1000 طلب لكل مجموعة، أخفق 10 طلبات مرجعية و40 طلبًا مرشحًا. ماذا تقرر القاعدة؟",
    "With 1,000 requests in each cohort, 10 control errors and 40 candidate errors, what does the rule decide?"
  ],
  "options": [
    [
      "توسيع النشر",
      "Advance"
    ],
    [
      "التراجع",
      "Rollback"
    ],
    [
      "لا توجد أخطاء",
      "No errors"
    ]
  ],
  "answer": 1,
  "explanation": [
    "ارتفع المعدل من 1% إلى 4%، بفارق 3 نقاط مئوية يتجاوز حد نقطة واحدة.",
    "The rate rose from 1% to 4%, a 3-percentage-point increase beyond the 1-point limit."
  ],
  "reference": "https://sre.google/workbook/canarying-releases/"
},
{
  "id": "lifecycle",
  "topic": "android-activity",
  "track": "android",
  "number": "05",
  "name": [
    "دورة حياة الشاشة واستعادة الحالة",
    "Screen lifecycle & state restoration"
  ],
  "tag": [
    "Android / إدارة الحالة",
    "Android / state"
  ],
  "minutes": 16,
  "description": [
    "قارن مصير قيمة مؤقتة ومسودة محفوظة عند إعادة إنشاء الشاشة أو إنهاء العملية.",
    "Compare temporary state and a durable draft across screen recreation and process loss."
  ],
  "concept": [
    "تبقى حالة ViewModel في الذاكرة عند تغيير الإعدادات المعتاد، لكنها لا تبقى بعد إنهاء العملية. تساعد الحالة الصغيرة المحفوظة في الاستعادة عند إعادة الإنشاء، بينما يحتاج المحتوى الدائم إلى تخزين مستمر.",
    "An in-memory ViewModel survives ordinary configuration changes, not process death. Small saved state can support recreation; durable content needs persistent storage."
  ],
  "task": [
    "غيّر القيمة الحالية والمثبتة، ثم بدّل الحدث بين الدوران وإنهاء العملية مع استعادة المهمة وإغلاق الشاشة نهائيًا.",
    "Change the current and committed values, then switch between rotation, process death with task restoration, and complete dismissal."
  ],
  "limits": [
    "نفترض إعادة إنشاء عادية، وأن قيمة الحالة الصغيرة حُفظت بنجاح قبل الحدث عند الحاجة، وأن الكتابة الدائمة اكتملت. الشرطات تعني أن طبقة التخزين وحدها لا تستعيد القيمة السابقة، لا أن القيمة تصبح صفرًا. لا يحاكي النموذج كل إصدارات Android أو سلوك التنقل أو توقيت حفظ الحالة.",
    "Assumes ordinary recreation, successful checkpointing of the small saved value before the event when needed, and a committed persistent write. A dash means the layer alone cannot restore its prior value, not a reset to zero. This does not emulate all Android versions, navigation behavior or checkpoint timing."
  ],
  "fields": {
    "current": [
      "القيمة الحالية",
      "Current UI value"
    ],
    "durable": [
      "آخر قيمة مثبتة",
      "Last committed value"
    ],
    "event": [
      "حدث دورة الحياة",
      "Lifecycle event"
    ]
  },
  "choices": {
    "event": [
      [
        "تغيير الإعدادات / الدوران",
        "Configuration change / rotation"
      ],
      [
        "إنهاء العملية واستعادة المهمة",
        "Process death & task restore"
      ],
      [
        "إغلاق نهائي ثم فتح جديد",
        "Complete dismissal & new launch"
      ]
    ]
  },
  "presets": [
    [
      "دوران الشاشة",
      "Rotation"
    ],
    [
      "استعادة المهمة",
      "Task restoration"
    ],
    [
      "فتح جديد",
      "New launch"
    ]
  ],
  "code": "// Small UI state, not a durable business record\nvar selectedId by rememberSaveable { mutableStateOf(0) }\n// A ViewModel can own screen logic across recreation.\n// Persist durable changes in a repository / database.",
  "codeNote": [
    "مقتطف توضيحي من Compose، وليس تطبيق Android قابلًا للبناء.",
    "Illustrative Compose snippet, not a buildable Android app."
  ],
  "question": [
    "أي طبقة تحفظ القيمة المثبتة بعد إغلاق الشاشة نهائيًا ثم فتح جديد؟",
    "Which layer retains the committed value after complete dismissal and a new launch?"
  ],
  "options": [
    [
      "remember فقط",
      "remember alone"
    ],
    [
      "ViewModel في الذاكرة فقط",
      "In-memory ViewModel alone"
    ],
    [
      "التخزين الدائم الذي اكتملت كتابته",
      "Committed persistent storage"
    ]
  ],
  "answer": 2,
  "explanation": [
    "يجب حفظ بيانات الأعمال التي يلزم بقاؤها في تخزين دائم؛ لا تعتمد على حامل حالة الشاشة وحده.",
    "Business data that must survive dismissal belongs in persistent storage, not solely in a screen state holder."
  ],
  "reference": "https://developer.android.com/topic/libraries/architecture/saving-states"
},
{
  "id": "frame",
  "topic": "android-animations",
  "track": "android",
  "number": "06",
  "name": [
    "ميزانية الإطار وأداء الحركة",
    "Frame budget & animation performance"
  ],
  "tag": [
    "Android / الأداء",
    "Android / performance"
  ],
  "minutes": 14,
  "description": [
    "اكتشف لماذا يمكن لنفس مقدار العمل أن يتجاوز فترة الإطار عند رفع معدل التحديث.",
    "Explore why the same work can exceed a nominal frame period at a higher refresh rate."
  ],
  "concept": [
    "فترة العرض الاسمية تساوي 1000 ÷ معدل التحديث بالهرتز. في نموذج متسلسل مبسط نجمع زمن عمل الواجهة وزمن الرسم ونقارنهما بهذه الفترة.",
    "The nominal display period is 1000 divided by refresh rate in hertz. A simplified serial model adds UI and rendering work and compares the sum with that period."
  ],
  "task": [
    "جرّب 60 و120 هرتز مع العمل نفسه، ثم خفّض أحد الزمنين. لاحظ الهامش المتبقي أو التجاوز.",
    "Compare 60 and 120 Hz with the same work, then reduce one duration. Observe remaining margin or overrun."
  ],
  "limits": [
    "هذه ميزانية تعليمية لفترة عرض واحدة وعمل متسلسل مفترض. الرسم الحقيقي قد يتداخل عبر مراحل وخيوط وتوجد قيود جدولة وتزامن؛ لا نستنتج FPS فعليًا أو عدد الإطارات المفقودة أو جودة جهاز من هذه الحسابات.",
    "This is a nominal single display period with assumed serial work. Real rendering can overlap across stages and threads, with scheduling and synchronization constraints. No actual FPS, dropped-frame count or device quality is inferred."
  ],
  "fields": {
    "hz": [
      "معدل التحديث (Hz)",
      "Refresh rate (Hz)"
    ],
    "main": [
      "عمل الواجهة (ms)",
      "UI work (ms)"
    ],
    "render": [
      "عمل الرسم (ms)",
      "Rendering work (ms)"
    ]
  },
  "presets": [
    [
      "60 Hz · ضمن الفترة",
      "60 Hz · within period"
    ],
    [
      "120 Hz · تجاوز",
      "120 Hz · overrun"
    ],
    [
      "120 Hz · عمل أقل",
      "120 Hz · reduced work"
    ]
  ],
  "code": "val periodMs = 1000.0 / refreshHz\nval serialWorkMs = uiMs + renderMs\nval fitsModel = serialWorkMs * refreshHz <= 1000\n// Measure actual frame timing on real devices.",
  "codeNote": [
    "حساب Kotlin تصوري بافتراض مدخلات صحيحة محدودة؛ ليس قياسًا لإطار فعلي.",
    "Illustrative Kotlin calculation with bounded valid inputs, not a measured frame."
  ],
  "question": [
    "عمل متسلسل يستغرق 12 مللي ثانية. عند 120 هرتز، هل يقع ضمن فترة العرض الاسمية؟",
    "Serial work takes 12 ms. At 120 Hz, does it fit the nominal display period?"
  ],
  "options": [
    [
      "نعم، الفترة 120 مللي ثانية",
      "Yes, the period is 120 ms"
    ],
    [
      "لا، الفترة نحو 8.33 مللي ثانية",
      "No, the period is about 8.33 ms"
    ],
    [
      "لا يمكن حساب فترة العرض من الهرتز",
      "Refresh rate cannot determine a display period"
    ]
  ],
  "answer": 1,
  "explanation": [
    "1000 ÷ 120 ≈ 8.33 مللي ثانية؛ يتجاوز العمل المتسلسل المفترض هذه الفترة. يلزم قياس حقيقي لتقييم التقطّع.",
    "1000 / 120 is about 8.33 ms; the assumed serial work exceeds it. Actual jank requires measurement."
  ],
  "reference": "https://developer.android.com/topic/performance/issues/render"
}
];if(typeof module==='object'&&module.exports)module.exports=lessons;else root.RoadmapKnowledgeLessons=lessons;})(typeof globalThis==='object'?globalThis:this);
