/* Interview prompts and self-review rubrics, not hiring predictions. */
(function(root){const bank={
  "professional": [
    {
      "id": "design",
      "en": "Design a service for a tenfold read spike.",
      "ar": "صمّم خدمة تتحمل زيادة القراءة عشرة أضعاف.",
      "criteria_en": [
        "Clarify traffic, latency and availability targets.",
        "Compare caching, replicas and consistency trade-offs.",
        "Describe load tests, failure behavior and monitoring."
      ],
      "criteria_ar": [
        "حدد الحمل والزمن والتوفر.",
        "قارن الكاش والنسخ ومفاضلات الاتساق.",
        "اشرح اختبارات الحمل والفشل والمراقبة."
      ]
    },
    {
      "id": "review",
      "en": "A teammate proposes a large refactor before release. How do you review it?",
      "ar": "يقترح زميل إعادة هيكلة كبيرة قبل الإصدار. كيف تراجعها؟",
      "criteria_en": [
        "Ask for the problem, scope and measurable benefit.",
        "Prefer reversible steps and regression tests.",
        "Document risks, rollout and rollback."
      ],
      "criteria_ar": [
        "حدد المشكلة والنطاق والفائدة القابلة للقياس.",
        "فضّل خطوات قابلة للتراجع واختبارات انحدار.",
        "وثّق المخاطر والنشر والتراجع."
      ]
    }
  ],
  "frontend": [
    {
      "id": "accessibility",
      "en": "How do you make a dynamic form usable with keyboard and screen reader?",
      "ar": "كيف تجعل نموذجًا ديناميكيًا ميسرًا بلوحة المفاتيح وقارئ الشاشة؟",
      "criteria_en": [
        "Use semantic controls and persistent labels.",
        "Provide visible focus and associated errors.",
        "Test keyboard flow and assistive technology."
      ],
      "criteria_ar": [
        "استخدم عناصر دلالية وتسميات دائمة.",
        "وفّر تركيزًا مرئيًا وربطًا للأخطاء.",
        "اختبر التنقل والتقنيات المساعدة."
      ]
    },
    {
      "id": "performance",
      "en": "A dashboard slows down with thousands of rows. Diagnose it.",
      "ar": "تباطأت لوحة تحكم عند آلاف الصفوف. كيف تشخصها؟",
      "criteria_en": [
        "Measure network, rendering and main-thread work.",
        "Consider pagination or virtualization with stable keys.",
        "Verify improvement on representative devices."
      ],
      "criteria_ar": [
        "قس الشبكة والعرض وعمل الخيط الرئيسي.",
        "ادرس التقسيم أو العرض الافتراضي بمفاتيح ثابتة.",
        "تحقق من التحسن على أجهزة ممثلة."
      ]
    }
  ],
  "backend": [
    {
      "id": "authorization",
      "en": "A user accesses another tenant's record by changing an ID. What do you fix?",
      "ar": "يصل مستخدم لسجل مستأجر آخر بتغيير المعرف. ماذا تصلح؟",
      "criteria_en": [
        "Enforce object-level tenant authorization.",
        "Validate identity and permissions on the server.",
        "Add negative cross-tenant tests and access audit."
      ],
      "criteria_ar": [
        "افرض تفويضًا على مستوى السجل والمستأجر.",
        "تحقق من الهوية والصلاحيات في الخادم.",
        "أضف اختبارات عبور سلبية وتدقيق الوصول."
      ]
    },
    {
      "id": "database",
      "en": "An endpoint slows down as orders grow. What is your investigation plan?",
      "ar": "تباطأت API مع نمو الطلبات. ما خطة التحقيق؟",
      "criteria_en": [
        "Inspect query plans and representative workload.",
        "Consider selective indexes and N+1 queries.",
        "Measure reads, write overhead and regressions."
      ],
      "criteria_ar": [
        "افحص خطط الاستعلام والحمل الممثل.",
        "ادرس الفهارس الانتقائية ومشكلة N+1.",
        "قس القراءة وكلفة الكتابة والانحدارات."
      ]
    }
  ],
  "ai-engineer": [
    {
      "id": "rag",
      "en": "A RAG assistant gives fluent but unsupported answers. Improve it.",
      "ar": "يعطي مساعد RAG إجابات طليقة بلا أدلة. كيف تحسنه؟",
      "criteria_en": [
        "Separate retrieval recall from grounding evaluation.",
        "Use held-out cases including unanswerable questions.",
        "Require evidence or abstention; measure accuracy and latency."
      ],
      "criteria_ar": [
        "افصل استدعاء المصادر عن تقييم الاستناد.",
        "استخدم حالات منفصلة تشمل أسئلة لا جواب لها.",
        "اشترط الدليل أو الامتناع وقس الدقة والزمن."
      ]
    },
    {
      "id": "agent",
      "en": "An agent reads customer records and drafts changes. Limit its risk.",
      "ar": "وكيل يقرأ سجلات العملاء ويعد مسودات تغييرات. كيف تحد المخاطر؟",
      "criteria_en": [
        "Use least privilege and validated tool schemas.",
        "Treat retrieved content as untrusted; gate consequential writes.",
        "Add audit logs, budgets and failure tests."
      ],
      "criteria_ar": [
        "استخدم أقل صلاحية ومخططات أدوات محققة.",
        "عامل الاسترجاع كغير موثوق واضبط الكتابات المؤثرة.",
        "أضف سجلات تدقيق وحدودًا واختبارات فشل."
      ]
    }
  ],
  "python": [
    {
      "id": "async",
      "en": "An async Python service stalls under load. What do you inspect?",
      "ar": "تتوقف خدمة Python غير متزامنة تحت الحمل. ماذا تفحص؟",
      "criteria_en": [
        "Find blocking I/O or CPU work on the event loop.",
        "Bound concurrency and enforce deadlines.",
        "Test cancellation, cleanup and latency."
      ],
      "criteria_ar": [
        "ابحث عن I/O حاجب أو عمل حسابي في الحلقة.",
        "حد التزامن وطبّق المهل.",
        "اختبر الإلغاء والتنظيف والزمن."
      ]
    },
    {
      "id": "testing",
      "en": "How do you test a Python CLI that reads files and produces a report?",
      "ar": "كيف تختبر Python CLI تقرأ ملفات وتنتج تقريرًا؟",
      "criteria_en": [
        "Separate pure logic from file I/O.",
        "Use temporary files and invalid or missing inputs.",
        "Check exit codes, output and repeatability."
      ],
      "criteria_ar": [
        "افصل المنطق الصرف عن الملفات.",
        "استخدم ملفات مؤقتة ومدخلات ناقصة أو خاطئة.",
        "تحقق من أكواد الخروج والمخرجات والتكرار."
      ]
    }
  ],
  "devops": [
    {
      "id": "release",
      "en": "A deployment increases errors. How do you respond?",
      "ar": "رفع النشر معدل الأخطاء. كيف تستجيب؟",
      "criteria_en": [
        "Use defined SLOs and version-specific signals.",
        "Stop or roll back according to the release plan.",
        "Verify recovery and document the incident without blame."
      ],
      "criteria_ar": [
        "استخدم SLO وإشارات الإصدار.",
        "أوقف النشر أو تراجع وفق الخطة.",
        "تحقق من التعافي ووثق الحادث بلا لوم."
      ]
    },
    {
      "id": "recovery",
      "en": "How do you prove backups actually protect a service?",
      "ar": "كيف تثبت أن النسخ الاحتياطية تحمي الخدمة؟",
      "criteria_en": [
        "Set recovery point and recovery time objectives.",
        "Restore in an isolated environment and verify data.",
        "Document recovery, access and repeatable drills."
      ],
      "criteria_ar": [
        "حدد أهداف نقطة وزمن التعافي.",
        "استعد في بيئة معزولة وتحقق من البيانات.",
        "وثق التعافي والصلاحيات والتمارين."
      ]
    }
  ],
  "fullstack": [
    {
      "id": "product",
      "en": "Design checkout that remains correct under retries.",
      "ar": "صمم عملية شراء تبقى صحيحة عند التكرار.",
      "criteria_en": [
        "Validate totals and permissions on the server.",
        "Use idempotency and explicit payment states.",
        "Test timeout, duplicates and recovery."
      ],
      "criteria_ar": [
        "تحقق من الإجماليات والصلاحيات على الخادم.",
        "استخدم عدم التكرار وحالات الدفع الصريحة.",
        "اختبر المهلة والتكرار والتعافي."
      ]
    },
    {
      "id": "delivery",
      "en": "What evidence do you provide before releasing a feature?",
      "ar": "ما الأدلة التي تقدمها قبل إطلاق ميزة؟",
      "criteria_en": [
        "Document acceptance criteria and API contracts.",
        "Provide logic, integration and critical UI tests.",
        "Show deployment, monitoring, rollback and limitations."
      ],
      "criteria_ar": [
        "وثق معايير القبول وعقود API.",
        "قدم اختبارات المنطق والتكامل والواجهة الحرجة.",
        "اعرض النشر والمراقبة والتراجع والقيود."
      ]
    }
  ],
  "mobile": [
    {
      "id": "offline",
      "en": "Two devices edit the same record offline. How should sync behave?",
      "ar": "جهازان يعدلان سجلًا واحدًا دون اتصال. كيف تعمل المزامنة؟",
      "criteria_en": [
        "Persist pending operations with stable IDs.",
        "Define conflict policy and server confirmation.",
        "Expose pending and failed states; test reconnect."
      ],
      "criteria_ar": [
        "احفظ العمليات المعلقة بمعرفات ثابتة.",
        "حدد سياسة التعارض وتأكيد الخادم.",
        "اعرض التعليق والفشل واختبر العودة للشبكة."
      ]
    },
    {
      "id": "privacy",
      "en": "Your app needs camera and location permissions. Design the experience.",
      "ar": "يحتاج التطبيق صلاحيات الكاميرا والموقع. صمم التجربة.",
      "criteria_en": [
        "Request necessary permissions in context.",
        "Handle denial with appropriate alternatives.",
        "Minimize retained data and redact sensitive logs."
      ],
      "criteria_ar": [
        "اطلب الضروري في سياقه.",
        "عالج الرفض ببدائل مناسبة.",
        "قلل البيانات المحفوظة واحجب السجلات الحساسة."
      ]
    }
  ],
  "data": [
    {
      "id": "quality",
      "en": "A successful pipeline produces incomplete revenue. Detect and recover.",
      "ar": "أنتج خط بيانات ناجح إيرادات ناقصة. كيف تكتشف وتعالج؟",
      "criteria_en": [
        "Define completeness, freshness and reconciliation checks.",
        "Quarantine or flag invalid batches.",
        "Backfill idempotently and communicate affected metrics."
      ],
      "criteria_ar": [
        "حدد فحوص الاكتمال والحداثة والمطابقة.",
        "اعزل الدفعات غير الصالحة أو علّمها.",
        "أعد التعبئة دون تكرار ووضح المؤشرات المتأثرة."
      ]
    },
    {
      "id": "stream",
      "en": "A consumer processes duplicates after restart. What changes?",
      "ar": "يعالج مستهلك أحداثًا مكررة بعد إعادة التشغيل. ماذا تغير؟",
      "criteria_en": [
        "Explain at-least-once delivery and replay.",
        "Use stable event IDs and idempotent writes.",
        "Test restart, duplicate events and ordering."
      ],
      "criteria_ar": [
        "اشرح التسليم مرة على الأقل والإعادة.",
        "استخدم معرفات ثابتة وكتابات بلا أثر مكرر.",
        "اختبر إعادة التشغيل والتكرار والترتيب."
      ]
    }
  ],
  "android": [
    {
      "id": "state",
      "en": "A form disappears on rotation or process death. Fix it.",
      "ar": "يختفي النموذج عند التدوير أو انتهاء العملية. كيف تصلح؟",
      "criteria_en": [
        "Distinguish configuration changes from process death.",
        "Use ViewModel, saved state or durable storage appropriately.",
        "Test rotation, backgrounding and restoration."
      ],
      "criteria_ar": [
        "ميز تغير الإعدادات عن انتهاء العملية.",
        "استخدم ViewModel أو حالة محفوظة أو تخزينًا دائمًا حسب الحاجة.",
        "اختبر التدوير والخلفية والاستعادة."
      ]
    },
    {
      "id": "concurrency",
      "en": "A slow response overwrites a newer search result. Prevent it.",
      "ar": "تستبدل استجابة بطيئة نتيجة بحث أحدث. كيف تمنعها؟",
      "criteria_en": [
        "Cancel or ignore stale work in lifecycle-aware scopes.",
        "Keep observable UI state and handle errors.",
        "Test out-of-order responses and cancellation."
      ],
      "criteria_ar": [
        "ألغ أو تجاهل العمل القديم بنطاقات تراعي دورة الحياة.",
        "احتفظ بحالة واجهة قابلة للملاحظة وعالج الأخطاء.",
        "اختبر الاستجابات غير المرتبة والإلغاء."
      ]
    }
  ]
};if(typeof module==='object'&&module.exports)module.exports=bank;else root.RoadmapInterviews=bank;})(typeof globalThis==='object'?globalThis:this);
