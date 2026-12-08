/* Bilingual coding exercises; public cases are practice evidence, not certification. */
(function(root){const labs=[
  {
    "id": "orders",
    "track": "fullstack",
    "level": "beginner",
    "ar": "حساب الطلبات بدقة",
    "en": "Reliable order totals",
    "desc_ar": "احسب إجمالي الطلبات الصالحة بالسنتات الصحيحة فقط. أعد null إن كانت أي قيمة غير صالحة، أو تجاوز ناتج الضرب أو الجمع حد الأعداد الصحيحة الآمنة.",
    "desc_en": "Return total integer cents for valid orders. Return null for any invalid value or if multiplication or addition exceeds the safe integer range.",
    "hint_ar": "استخدم Number.isSafeInteger لكل قيمة وناتج، ولا تقبل قيمًا سالبة.",
    "hint_en": "Use Number.isSafeInteger for each value and result, and reject negative values.",
    "starter": "function solve(orders) {\n  // Each order: { priceCents, quantity }\n  return 0;\n}",
    "cases": [
      {
        "name": "Empty cart",
        "ar": "سلة فارغة",
        "input": [
          []
        ],
        "expected": 0
      },
      {
        "name": "Two orders",
        "ar": "طلبان",
        "input": [
          [
            {
              "priceCents": 1250,
              "quantity": 2
            },
            {
              "priceCents": 300,
              "quantity": 3
            }
          ]
        ],
        "expected": 3400
      },
      {
        "name": "Negative quantity",
        "ar": "كمية سالبة",
        "input": [
          [
            {
              "priceCents": 200,
              "quantity": -1
            }
          ]
        ],
        "expected": null
      },
      {
        "name": "Fractional cents",
        "ar": "سنتات كسرية",
        "input": [
          [
            {
              "priceCents": 1.5,
              "quantity": 1
            }
          ]
        ],
        "expected": null
      },
      {
        "name": "Overflow",
        "ar": "تجاوز المجال",
        "input": [
          [
            {
              "priceCents": 9007199254740991,
              "quantity": 2
            }
          ]
        ],
        "expected": null
      },
      {
        "name": "String amount",
        "ar": "مبلغ نصي",
        "input": [
          [
            {
              "priceCents": "12",
              "quantity": 1
            }
          ]
        ],
        "expected": null
      }
    ]
  },
  {
    "id": "access",
    "track": "backend",
    "level": "intermediate",
    "ar": "تفويض الوصول إلى السجلات",
    "en": "Record-level authorization",
    "desc_ar": "أعد true فقط إذا كان المستخدم نشطًا، وينتمي لنفس المستأجر، وهو المالك أو يحمل دور admin. عند نقص أي من tenant أو id أو owner (قيم نصية غير فارغة) ارفض.",
    "desc_en": "Return true only for an active user in the same tenant who owns the record or has role admin. Reject missing tenant, id or owner (non-empty strings).",
    "hint_ar": "طبّق عزل المستأجر قبل فحص دور المدير. لا تعتمد على الدور وحده.",
    "hint_en": "Check tenant isolation before the admin role; do not trust the role alone.",
    "starter": "function solve(user, record) {\n  // user: { id, tenant, role, active }\n  // record: { owner, tenant }\n  return false;\n}",
    "cases": [
      {
        "name": "Owner",
        "ar": "المالك",
        "input": [
          {
            "id": "a",
            "tenant": "t1",
            "role": "member",
            "active": true
          },
          {
            "owner": "a",
            "tenant": "t1"
          }
        ],
        "expected": true
      },
      {
        "name": "Tenant admin",
        "ar": "مدير المستأجر",
        "input": [
          {
            "id": "a",
            "tenant": "t1",
            "role": "admin",
            "active": true
          },
          {
            "owner": "b",
            "tenant": "t1"
          }
        ],
        "expected": true
      },
      {
        "name": "Cross-tenant admin",
        "ar": "مدير مستأجر آخر",
        "input": [
          {
            "id": "a",
            "tenant": "t2",
            "role": "admin",
            "active": true
          },
          {
            "owner": "a",
            "tenant": "t1"
          }
        ],
        "expected": false
      },
      {
        "name": "Different owner",
        "ar": "مالك مختلف",
        "input": [
          {
            "id": "a",
            "tenant": "t1",
            "role": "member",
            "active": true
          },
          {
            "owner": "b",
            "tenant": "t1"
          }
        ],
        "expected": false
      },
      {
        "name": "Inactive account",
        "ar": "حساب غير نشط",
        "input": [
          {
            "id": "a",
            "tenant": "t1",
            "role": "admin",
            "active": false
          },
          {
            "owner": "a",
            "tenant": "t1"
          }
        ],
        "expected": false
      },
      {
        "name": "Missing identity",
        "ar": "هوية ناقصة",
        "input": [
          {
            "tenant": "t1",
            "role": "admin",
            "active": true
          },
          {
            "owner": "a",
            "tenant": "t1"
          }
        ],
        "expected": false
      }
    ]
  },
  {
    "id": "retry",
    "track": "devops",
    "level": "intermediate",
    "ar": "إعادة المحاولة المحدودة",
    "en": "Bounded retry policy",
    "desc_ar": "أعد زمن الانتظار بالميلي ثانية لمحاولة retry رقم attempt بدءًا من 0: base × 2^attempt بحد أقصى cap. بعد محاولة رقم 4 أعد null. افترض أن base وcap عددان صحيحان موجبان آمنان وأن attempt عدد صحيح غير سالب.",
    "desc_en": "Return retry delay in milliseconds for a zero-based attempt: base × 2^attempt, capped at cap. After attempt 4 return null. Assume base and cap are positive safe integers and attempt is a non-negative integer.",
    "hint_ar": "Math.min يطبق الحد الأعلى. لا تسمح بمحاولات بلا نهاية.",
    "hint_en": "Math.min applies the cap. Do not permit unlimited retries.",
    "starter": "function solve(attempt, base, cap) {\n  return base;\n}",
    "cases": [
      {
        "name": "First retry",
        "ar": "المحاولة الأولى",
        "input": [
          0,
          100,
          1000
        ],
        "expected": 100
      },
      {
        "name": "Exponential delay",
        "ar": "تأخير أسي",
        "input": [
          3,
          100,
          1000
        ],
        "expected": 800
      },
      {
        "name": "Capped delay",
        "ar": "الحد الأعلى",
        "input": [
          4,
          100,
          1000
        ],
        "expected": 1000
      },
      {
        "name": "Stop retries",
        "ar": "إيقاف التكرار",
        "input": [
          5,
          100,
          1000
        ],
        "expected": null
      },
      {
        "name": "Cap below base",
        "ar": "حد أقل من الأساس",
        "input": [
          0,
          500,
          250
        ],
        "expected": 250
      }
    ]
  },
  {
    "id": "dedupe",
    "track": "data",
    "level": "intermediate",
    "ar": "منع العد المزدوج للأحداث",
    "en": "Deduplicate event streams",
    "desc_ar": "اجمع amount للأحداث ذات id نصي غير فارغ وamount عدد صحيح غير سالب. تجاهل الأحداث غير الصالحة والأحداث المكررة، مع اعتماد أول حدث صالح لكل id. افترض أن المجموع ضمن المجال الآمن.",
    "desc_en": "Sum amount for events with a non-empty string id and non-negative integer amount. Ignore invalid and duplicate events, using the first valid event per id. Assume the sum is within the safe range.",
    "hint_ar": "استخدم Set للمعرّفات، ولا تسجل المعرّف إلا بعد التحقق من الحدث.",
    "hint_en": "Use a Set of ids; record an id only after validating the event.",
    "starter": "function solve(events) {\n  return 0;\n}",
    "cases": [
      {
        "name": "Replay",
        "ar": "إعادة حدث",
        "input": [
          [
            {
              "id": "a",
              "amount": 20
            },
            {
              "id": "a",
              "amount": 20
            },
            {
              "id": "b",
              "amount": 10
            }
          ]
        ],
        "expected": 30
      },
      {
        "name": "Invalid then valid",
        "ar": "غير صالح ثم صالح",
        "input": [
          [
            {
              "id": "a",
              "amount": -5
            },
            {
              "id": "a",
              "amount": 5
            }
          ]
        ],
        "expected": 5
      },
      {
        "name": "First valid wins",
        "ar": "أول حدث صالح",
        "input": [
          [
            {
              "id": "a",
              "amount": 10
            },
            {
              "id": "a",
              "amount": 90
            }
          ]
        ],
        "expected": 10
      },
      {
        "name": "Bad ids",
        "ar": "معرّفات غير صالحة",
        "input": [
          [
            {
              "id": "",
              "amount": 10
            },
            {
              "id": 3,
              "amount": 10
            }
          ]
        ],
        "expected": 0
      },
      {
        "name": "Empty stream",
        "ar": "تدفق فارغ",
        "input": [
          []
        ],
        "expected": 0
      }
    ]
  },
  {
    "id": "grounding",
    "track": "ai-engineer",
    "level": "advanced",
    "ar": "التحقق من الاستشهادات",
    "en": "Citation gate for an AI assistant",
    "desc_ar": "أعد true فقط إذا كانت كل مطالبة تحتوي على قائمة استشهادات غير فارغة، وكل معرّف استشهاد نصي موجود في قائمة المصادر المسموحة. قائمة مطالبات فارغة تعيد false. هذا فحص بنيوي لا يثبت صحة المحتوى.",
    "desc_en": "Return true only when each claim has a non-empty citations array and each string citation id occurs in allowedSources. An empty claims array returns false. This checks structure, not semantic factuality.",
    "hint_ar": "استخدم every وSet وتحقق من القوائم الفارغة؛ كل المطالبات تحتاج استشهادًا.",
    "hint_en": "Use every and Set, and check empty arrays; each claim needs evidence.",
    "starter": "function solve(claims, allowedSources) {\n  // claim: { text, citations: [sourceId] }\n  return false;\n}",
    "cases": [
      {
        "name": "Known sources",
        "ar": "مصادر معروفة",
        "input": [
          [
            {
              "text": "A",
              "citations": [
                "s1"
              ]
            },
            {
              "text": "B",
              "citations": [
                "s2",
                "s1"
              ]
            }
          ],
          [
            "s1",
            "s2"
          ]
        ],
        "expected": true
      },
      {
        "name": "Unknown source",
        "ar": "مصدر مجهول",
        "input": [
          [
            {
              "text": "A",
              "citations": [
                "s3"
              ]
            }
          ],
          [
            "s1"
          ]
        ],
        "expected": false
      },
      {
        "name": "Missing citations",
        "ar": "استشهادات ناقصة",
        "input": [
          [
            {
              "text": "A"
            }
          ],
          [
            "s1"
          ]
        ],
        "expected": false
      },
      {
        "name": "Empty citations",
        "ar": "استشهادات فارغة",
        "input": [
          [
            {
              "text": "A",
              "citations": []
            }
          ],
          [
            "s1"
          ]
        ],
        "expected": false
      },
      {
        "name": "No claims",
        "ar": "لا مطالبات",
        "input": [
          [],
          [
            "s1"
          ]
        ],
        "expected": false
      }
    ]
  },
  {
    "id": "latency",
    "track": "professional",
    "level": "advanced",
    "ar": "قياس زمن الاستجابة p95",
    "en": "Nearest-rank p95 latency",
    "desc_ar": "احسب p95 بطريقة nearest-rank: رتب قياسات زمن الاستجابة تصاعديًا وأعد العنصر عند ceil(0.95 × n)-1. لا تغير المدخل الأصلي. أعد null للقائمة الفارغة. القياسات أعداد غير سالبة وصالحة.",
    "desc_en": "Compute nearest-rank p95: sort latency measurements ascending and return the item at ceil(0.95 × n)-1. Do not mutate the input. Return null for an empty list. Measurements are valid non-negative numbers.",
    "hint_ar": "انسخ المصفوفة قبل ترتيبها، واستخدم ترتيبًا عدديًا.",
    "hint_en": "Copy the array before sorting and use a numeric comparator.",
    "starter": "function solve(latencies) {\n  return null;\n}",
    "cases": [
      {
        "name": "Single sample",
        "ar": "عينة واحدة",
        "input": [
          [
            42
          ]
        ],
        "expected": 42
      },
      {
        "name": "Unsorted sample",
        "ar": "عينة غير مرتبة",
        "input": [
          [
            100,
            1,
            20,
            2,
            4
          ]
        ],
        "expected": 100
      },
      {
        "name": "Twenty samples",
        "ar": "عشرون عينة",
        "input": [
          [
            20,
            19,
            18,
            17,
            16,
            15,
            14,
            13,
            12,
            11,
            10,
            9,
            8,
            7,
            6,
            5,
            4,
            3,
            2,
            1
          ]
        ],
        "expected": 19
      },
      {
        "name": "Empty",
        "ar": "فارغ",
        "input": [
          []
        ],
        "expected": null
      },
      {
        "name": "Repeated samples",
        "ar": "عينات متكررة",
        "input": [
          [
            5,
            5,
            5
          ]
        ],
        "expected": 5
      }
    ]
  },
  {
    "id": "search",
    "track": "frontend",
    "level": "beginner",
    "ar": "بحث مرن في الواجهة",
    "en": "Robust search filtering",
    "desc_ar": "أعد قائمة الأسماء التي تحتوي كل كلمات البحث دون اعتبار حالة الأحرف، مع تجاهل المسافات الطرفية وتعدد المسافات. حافظ على ترتيب الأسماء الأصلي. البحث الفارغ يعيد جميع الأسماء.",
    "desc_en": "Return names containing every search term, case-insensitively, ignoring leading/trailing and repeated whitespace. Preserve original name order. An empty query returns all names.",
    "hint_ar": "طبّع نص البحث ثم split على المسافات واستخدم every وincludes.",
    "hint_en": "Normalize the query, split on whitespace, then use every and includes.",
    "starter": "function solve(names, query) {\n  return [];\n}",
    "cases": [
      {
        "name": "Multiple words",
        "ar": "كلمات متعددة",
        "input": [
          [
            "React Advanced",
            "React Basics",
            "Advanced Python"
          ],
          "advanced react"
        ],
        "expected": [
          "React Advanced"
        ]
      },
      {
        "name": "Case insensitive",
        "ar": "حالة الأحرف",
        "input": [
          [
            "Python",
            "PYTHON APIs",
            "Go"
          ],
          "python"
        ],
        "expected": [
          "Python",
          "PYTHON APIs"
        ]
      },
      {
        "name": "Repeated whitespace",
        "ar": "مسافات متكررة",
        "input": [
          [
            "AI Agents",
            "AI",
            "Agents"
          ],
          "  ai   agents "
        ],
        "expected": [
          "AI Agents"
        ]
      },
      {
        "name": "Empty search",
        "ar": "بحث فارغ",
        "input": [
          [
            "B",
            "A"
          ],
          "   "
        ],
        "expected": [
          "B",
          "A"
        ]
      },
      {
        "name": "No result",
        "ar": "لا نتائج",
        "input": [
          [
            "A"
          ],
          "z"
        ],
        "expected": []
      }
    ]
  },
  {
    "id": "offline",
    "track": "mobile",
    "level": "intermediate",
    "ar": "طابور المزامنة دون اتصال",
    "en": "Offline synchronization queue",
    "desc_ar": "أعد قائمة العمليات التي لم يؤكدها الخادم. احذف كل عملية معرّفها موجود في acknowledgedIds، واحتفظ بأول عملية لكل id مع ترتيب الوصول. افترض أن كل العمليات لها id نصي صالح.",
    "desc_en": "Return operations not acknowledged by the server. Remove every operation whose id is in acknowledgedIds, keep the first operation per id, and preserve arrival order. All operation ids are valid strings.",
    "hint_ar": "احتفظ بـSet للمعرفات المؤكدة والمشاهدة، ولا تعيد إرسال العمليات المؤكدة.",
    "hint_en": "Keep Sets for acknowledged and seen ids; do not resend confirmed operations.",
    "starter": "function solve(operations, acknowledgedIds) {\n  return [];\n}",
    "cases": [
      {
        "name": "Acknowledged operation",
        "ar": "عملية مؤكدة",
        "input": [
          [
            {
              "id": "a",
              "value": 1
            },
            {
              "id": "b",
              "value": 2
            }
          ],
          [
            "a"
          ]
        ],
        "expected": [
          {
            "id": "b",
            "value": 2
          }
        ]
      },
      {
        "name": "Duplicate operation",
        "ar": "عملية مكررة",
        "input": [
          [
            {
              "id": "a",
              "value": 1
            },
            {
              "id": "a",
              "value": 3
            }
          ],
          []
        ],
        "expected": [
          {
            "id": "a",
            "value": 1
          }
        ]
      },
      {
        "name": "Preserve order",
        "ar": "حفظ الترتيب",
        "input": [
          [
            {
              "id": "z"
            },
            {
              "id": "a"
            },
            {
              "id": "b"
            }
          ],
          [
            "a"
          ]
        ],
        "expected": [
          {
            "id": "z"
          },
          {
            "id": "b"
          }
        ]
      },
      {
        "name": "All acknowledged",
        "ar": "كلها مؤكدة",
        "input": [
          [
            {
              "id": "a"
            }
          ],
          [
            "a"
          ]
        ],
        "expected": []
      },
      {
        "name": "Empty queue",
        "ar": "طابور فارغ",
        "input": [
          [],
          []
        ],
        "expected": []
      }
    ]
  }
];
if(typeof module==='object'&&module.exports)module.exports=labs;else root.RoadmapLabs=labs;})(typeof globalThis==='object'?globalThis:this);
