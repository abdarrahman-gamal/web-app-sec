/* Dual-Track Progressive Onboarding Checklist (Sliding Window of 5 Tasks).
 * - Structured track (97 quests) and Realistic track (91 quests) are 100% independent.
 * - Task #1 is active/unlocked; Tasks #2–#5 are strictly disabled/grayed out until #1 completes.
 * - Skip button ("أتقنها بالفعل — تخطَّها") appears strictly on L0 and DIAG-01 tasks.
 * - Multi-specialization selector covers all 12 verticals without losing earlier specialization progress/notes.
 */
(function () {
  "use strict";

  const S = () => window.WebSecState;
  const WINDOW_SIZE = 5;

  const SPECIALIZATIONS = [
    { id: "spec-01", short: "Multi-Tenant SaaS AuthZ", label: "1. Multi-Tenant SaaS AuthZ & Business Logic" },
    { id: "spec-02", short: "Identity & Federation", label: "2. Identity, Federation & Session (OAuth/OIDC/SAML/JWT)" },
    { id: "spec-03", short: "HTTP Parsing & Caching", label: "3. HTTP Parsing, Proxies, CDNs & Caching" },
    { id: "spec-04", short: "Client-Side & DOM", label: "4. Client-Side, Browser & DOM Security" },
    { id: "spec-05", short: "Server-Side Injection", label: "5. Server-Side Parsing & Injection" },
    { id: "spec-06", short: "SSRF & Cloud Boundaries", label: "6. SSRF, Out-of-Band & Cloud/Network Boundaries" },
    { id: "spec-07", short: "API Protocols & Drift", label: "7. API Protocols & Schema Drift (REST/GraphQL/gRPC/WS)" },
    { id: "spec-08", short: "File Handling & Storage", label: "8. File Handling, Media & Object Storage" },
    { id: "spec-09", short: "Concurrency & Rate Limits", label: "9. Concurrency, Distributed State & Rate-Limit Bypasses" },
    { id: "spec-10", short: "2026 Frameworks & Edge", label: "10. Modern Full-Stack Frameworks, Edge & Serverless (2026)" },
    { id: "spec-11", short: "Delta Recon & Supply Chain", label: "11. Source-Assisted Research, Delta Recon & Supply Chain" },
    { id: "spec-12", short: "AI / LLM & MCP Apps", label: "12. AI / LLM Features Embedded in Web & SaaS (2026)" },
  ];

  const SPEC_BY_ID = SPECIALIZATIONS.reduce((acc, s) => {
    acc[s.id] = s;
    return acc;
  }, {});

  const EARLY_L5_ORDER = [
    { slug: "L5-02_scope-and-roe", hint: "حدود التصريح وSafe Harbor قبل أي فحص حي" },
    { slug: "L5-10_opsec-and-data-protection", hint: "عزل المتصفح وحماية الأسرار والبيانات" },
    { slug: "__playbook__", isCustom: true },
    { slug: "L5-04_program-selection-matrix", hint: "اختيار برنامج VDP مناسب بلا ازدحام" },
    { slug: "L5-08_acceptable-reporting", hint: "قالب التقرير منذ الشهر الأول" },
  ];

  let currentGraph = null;
  let completedOpen = false;
  let toastTimer = null;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showQuestToast(text) {
    let el = document.getElementById("ux-cl-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ux-cl-toast";
      el.className = "ux-cl-toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("is-open");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-open"), 3600);
  }

  function lessonsByLevel(graph, levelSlug) {
    return (graph && graph.lessons ? graph.lessons : []).filter((l) => l.levelSlug === levelSlug);
  }

  function lessonBySlug(graph, slug) {
    return (graph && graph.lessons ? graph.lessons : []).find((l) => l.slug === slug) || null;
  }

  function buildStructuredTasks(graph) {
    const tasks = [];
    const base = S().siteBaseUrl();
    const push = (t) => tasks.push(Object.assign({ track: "structured", canSkip: false, autoKind: null }, t));

    // Stage 0: Start & Diagnostic (2)
    push({
      id: "s:start",
      stage: "البداية",
      title: "اقرأ دليل البدء وقواعد السلامة (00_START_HERE)",
      hint: "أول 30 دقيقة: خريطة الكورس، قواعد Scope/ROE، وقالب التقدم.",
      url: base + "websec-bb-course/00_START_HERE.html",
    });
    push({
      id: "s:diag",
      stage: "التشخيص",
      title: "أجرِ التقييم التشخيصي (DIAG-01)",
      hint: "حدّد نقاط ضعفك في الأساسيات — ويمكنك تخطي ما تتقنه في L0.",
      url: base + "websec-bb-course/03_assessments/diagnostic/DIAG-01.html",
      canSkip: true,
    });

    // Stage 1: L0 (12 lessons + G-L0 = 13)
    lessonsByLevel(graph, "L0_foundations").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L0 الأساسيات",
        title: l.lsn + " — " + l.shortTitle,
        hint: "افهم الدرس ونفّذ التمرين والفحص الذاتي (≥ 4/5).",
        url: base + l.lessonUrl,
        lsn: l.lsn,
        canSkip: true,
      });
    });
    push({
      id: "s:gate:G-L0",
      stage: "بوابة L0",
      title: "اجتز بوابة G-L0 العملية (ASM-001 — Rubric 0–18)",
      hint: "المجموع ≥ 14/18 · الاكتشاف ≥ 4 · الدليل ≥ 4 · السلامة = 2.",
      url: base + "websec-bb-course/03_assessments/gates/G-L0_ASM-001.html",
      autoKind: "gate-rubric",
      gateKey: "websec-bb-course/03_assessments/gates/G-L0_ASM-001.html",
    });

    // Stage 2: L1 (Playbook + 16 lessons + G-L1 + TeamDesk-Noisy = 19)
    push({
      id: "s:playbook",
      stage: "L1 الأدوات",
      title: "جهّز Playbook أدوات الصيد الفعلية",
      hint: "ثبّت Autorize وTurbo Intruder وParam Miner وCollaborator/Interactsh وffuf.",
      url: base + "websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.html",
    });
    lessonsByLevel(graph, "L1_core-web-vulns").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L1 الأساسية",
        title: l.lsn + " — " + l.shortTitle,
        hint: "استغلّ في المختبر ← التقط الدليل الخام ← اكتب ملخص Triage.",
        url: base + l.lessonUrl,
        lsn: l.lsn,
      });
    });
    push({
      id: "s:gate:G-L1",
      stage: "بوابة L1",
      title: "اجتز بوابة G-L1 التأسيسية (TeamDesk — ASM-002)",
      hint: "سجّل نتيجتك في نموذج Rubric 0–18 التفاعلي أسفل صفحة البوابة.",
      url: base + "websec-bb-course/03_assessments/gates/G-L1_ASM-002.html",
      autoKind: "gate-rubric",
      gateKey: "websec-bb-course/03_assessments/gates/G-L1_ASM-002.html",
    });
    push({
      id: "s:noisy-td",
      stage: "L1 ضد الضوضاء",
      title: "أكمل تحدي TeamDesk-Noisy (الإنذارات الكاذبة و200 OK)",
      hint: "افرز الثغرة الحقيقية وسط الضوضاء وتدرّب على Negative Testing.",
      url: base + "websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.html",
    });

    // Stage 3: L2 (20 lessons + Builder Lab + G-L2 = 22)
    lessonsByLevel(graph, "L2_advanced-web").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L2 المتقدمة",
        title: l.lsn + " — " + l.shortTitle,
        hint: "درس معمّق (Hunting-First): حلّ المختبر واحفظ الطلب الخام.",
        url: base + l.lessonUrl,
        lsn: l.lsn,
      });
    });
    push({
      id: "s:builder-labs",
      stage: "L2 الباني",
      title: "ابنِ واكسر مشروعًا واحدًا من مختبرات عقلية الباني",
      hint: "4 مشاريع مصغّرة بـ Flask/SQLite: Build → Attack → Fix.",
      url: base + "websec-bb-course/02_labs/builder-labs/index.html",
    });
    push({
      id: "s:gate:G-L2",
      stage: "بوابة L2",
      title: "اجتز بوابة G-L2 العملية (ASM-003 — Rubric 0–18)",
      hint: "الاكتشاف والدليل الخام = 12/18، والإصلاح بونص اختياري.",
      url: base + "websec-bb-course/03_assessments/gates/G-L2_ASM-003.html",
      autoKind: "gate-rubric",
      gateKey: "websec-bb-course/03_assessments/gates/G-L2_ASM-003.html",
    });

    // Stage 4: L3 + Stack 2026 + Specialization (7 + 1 + 1 + 1 = 10)
    lessonsByLevel(graph, "L3_api-security").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L3 أمن API",
        title: l.lsn + " — " + l.shortTitle,
        hint: "طبّق طلبات REST / GraphQL / gRPC الخام داخل المختبرات.",
        url: base + l.lessonUrl,
        lsn: l.lsn,
      });
    });
    push({
      id: "s:gate:G-L3",
      stage: "بوابة L3",
      title: "اجتز بوابة G-L3 العملية (ASM-004 — Rubric 0–18)",
      hint: "ثبّت نتيجتك في نموذج Rubric أسفل صفحة البوابة.",
      url: base + "websec-bb-course/03_assessments/gates/G-L3_ASM-004.html",
      autoKind: "gate-rubric",
      gateKey: "websec-bb-course/03_assessments/gates/G-L3_ASM-004.html",
    });
    push({
      id: "s:stack-2026",
      stage: "Stack 2026",
      title: "أتقن أسطح وحدة 2026 Real-World Stack",
      hint: "Next.js/RSC، CVE-2025-29927، Federation، SCIM، Passkeys، وAI/RAG/MCP.",
      url: base + "websec-bb-course/06_modern-stack-2026/index.html",
    });
    push({
      id: "s:specialization",
      stage: "التخصص العميق",
      title: "اختر شريحتك التخصصية من التخصصات الـ 12 وحالات الحافة",
      hint: "يمكنك تبديل التخصص لاحقًا والعودة للأول دون فقدان أي ملاحظات أو تقدّم.",
      url: base + "websec-bb-course/07_reference/specializations-and-edge-cases.html",
      type: "specialization",
    });

    // Stage 5: L4 (8 + Delta Recon + G-L4 = 10)
    lessonsByLevel(graph, "L4_advanced-research").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L4 الاستطلاع",
        title: l.lsn + " — " + l.shortTitle,
        hint: "استطلاع هادئ ومصرح به + تحليل JS + مقارنة سلوكية.",
        url: base + l.lessonUrl,
        lsn: l.lsn,
      });
    });
    push({
      id: "s:delta-recon",
      stage: "L4 السبق الزمني",
      title: "جرّب الأتمتة الهادئة وDelta Recon وJS Diffing (RPS=1)",
      hint: "شغّل قوالب Python المخصّصة للسبق الزمني على نطاق مصرح به أو محلي.",
      url: base + "websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.html",
    });
    push({
      id: "s:gate:G-L4",
      stage: "بوابة L4",
      title: "اجتز بوابة G-L4 العملية (ASM-005 — Rubric 0–18)",
      hint: "قيّم نتيجتك في نموذج Rubric أسفل صفحة البوابة.",
      url: base + "websec-bb-course/03_assessments/gates/G-L4_ASM-005.html",
      autoKind: "gate-rubric",
      gateKey: "websec-bb-course/03_assessments/gates/G-L4_ASM-005.html",
    });

    // Stage 6: L5 (12 + 54 reports + Market Math + Communities + G-L5 = 16)
    lessonsByLevel(graph, "L5_bb-operations").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L5 عمليات BB",
        title: l.lsn + " — " + l.shortTitle,
        hint: "انضباط Scope/ROE، فرز Triage، وكتابة تقارير مقبولة.",
        url: base + l.lessonUrl,
        lsn: l.lsn,
      });
    });
    push({
      id: "s:disclosed",
      stage: "L5 الأنماط",
      title: "شَرّح 10–15 تقريرًا من مكتبة الـ 54 تقريرًا المفصح عنها",
      hint: "ابنِ مكتبة أنماط حقيقية وتعلّم كيف تُرفض تقارير N/A.",
      url: base + "websec-bb-course/07_reference/disclosed-reports-library.html",
    });
    push({
      id: "s:market-math",
      stage: "L5 السوق والـ AI",
      title: "اقرأ حسابات السوق والتنافس وخارطة الدعوات الخاصة",
      hint: "الواقع الاقتصادي، خندق الاحتكاك البشري، ومسار VDP → Signal → Private.",
      url: base + "websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.html",
    });
    push({
      id: "s:communities",
      stage: "L5 المجتمع البشري",
      title: "انضم لمجتمع موثوق وأتمّ أول مراجعة بشرية (مطلوب 4 قبل التخرج)",
      hint: "شارك تقارير مختبرات محلية فقط — لا تشارك بيانات برامج حية سرية أبدًا.",
      url: base + "websec-bb-course/06_recon-and-bb/communities-and-peer-review.html",
    });
    push({
      id: "s:gate:G-L5",
      stage: "بوابة L5",
      title: "اجتز بوابة G-L5 العملية (ASM-006 — Rubric 0–18)",
      hint: "آخر بوابة قبل مشاريع التخرج CAP-01..03.",
      url: base + "websec-bb-course/03_assessments/gates/G-L5_ASM-006.html",
      autoKind: "gate-rubric",
      gateKey: "websec-bb-course/03_assessments/gates/G-L5_ASM-006.html",
    });

    // Stage 7: L6 Capstones & Graduation (5)
    push({
      id: "s:cap-01",
      stage: "L6 التخرج",
      title: "أتمّ CAP-01: مراجعة كود مصدري (Source-to-Sink)",
      hint: "تحليل مشروع مفتوح المصدر وتوثيق العيوب بدقة.",
      url: base + "websec-bb-course/05_capstones/CAP-01_source-review/index.html",
    });
    push({
      id: "s:cap-02",
      stage: "L6 التخرج",
      title: "أتمّ CAP-02: مراجعة مواصفة RelayDesk المحايدة",
      hint: "12 مكوّنًا / ≥ 10 عائلات / سلسلة عيبَين دون حرق مسبق.",
      url: base + "websec-bb-course/05_capstones/CAP-02_bespoke-target/index.html",
    });
    push({
      id: "s:cap-03-focus",
      stage: "L6 التخرج",
      title: "أكمل 30+ ساعة على برنامج CAP-03 (1 برنامج، 2 ميزة عميقة)",
      hint: "تركيز عميق في شريحتك التخصصية وسجل ساعات حقيقي.",
      url: base + "websec-bb-course/05_capstones/CAP-03_live-program/index.html",
    });
    push({
      id: "s:cap-03-live",
      stage: "L6 التخرج",
      title: "احصل على ≥ 1 تقرير حي مقبول (Triaged / Resolved في VDP/BBP)",
      hint: "الشرط الحاسم للتخرج — Negative Testing محطة في الطريق لا بديل.",
      url: base + "websec-bb-course/03_assessments/practical/ASM-008_cap-03-graduation.html",
    });
    push({
      id: "s:graduation",
      stage: "التخرج النهائي",
      title: "اجمع حقيبة الـ 6 تقارير + 4 مراجعات أقران واختم التخرج",
      hint: "منها ≥ 4 تقارير بدليل HTTP خام من مختبرات أو برامج حية.",
      url: base + "websec-bb-course/GRADUATION_STANDARD.html",
    });

    return tasks;
  }

  function buildRealisticTasks(graph) {
    const tasks = [];
    const base = S().siteBaseUrl();
    const push = (t) => tasks.push(Object.assign({ track: "realistic", canSkip: false, autoKind: null }, t));

    // Stage 1: Days 1–3 Early L5 & Toolkit (5)
    EARLY_L5_ORDER.forEach((entry) => {
      if (entry.isCustom) {
        push({
          id: "r:playbook",
          stage: "أيام 1–3: الإعداد",
          title: "جهّز Playbook أدوات الصيد في متصفح معزول",
          hint: "Burp/Caido + Autorize + Turbo Intruder + Param Miner + Collaborator.",
          url: base + "websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.html",
        });
      } else {
        const l = lessonBySlug(graph, entry.slug);
        if (l) {
          push({
            id: "r:early:" + l.alias,
            stage: "أيام 1–3: النواة",
            title: l.alias + " — " + l.shortTitle,
            hint: entry.hint,
            url: base + l.lessonUrl,
            alias: l.alias,
            lsn: l.lsn,
          });
        }
      }
    });

    // Stage 2: Days 4–10 DIAG-01 + L0 reverse (self-check first!) (13)
    push({
      id: "r:diag",
      stage: "أيام 4–10: التشخيص",
      title: "افتح DIAG-01 لتحديد فجوات الأساسيات سريعًا",
      hint: "يمكنك تخطي ما تتقنه بالفعل داخل مهام L0.",
      url: base + "websec-bb-course/03_assessments/diagnostic/DIAG-01.html",
      canSkip: true,
    });
    lessonsByLevel(graph, "L0_foundations").forEach((l) => {
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 4–10: L0 العكسي",
        title: l.alias + " — افتح الفحص الذاتي أولًا",
        hint: "إن نجحت ≥ 4/5 فأكمل المهمة أو تخطّها دون قراءة الدرس.",
        url: base + (l.selfCheckUrl || l.lessonUrl),
        alias: l.alias,
        lsn: l.lsn,
        canSkip: true,
        autoKind: "row-done",
      });
    });

    // Stage 3: Days 11–35 L1 Blind + TeamDesk-Noisy + Live Gate 6/6 (18)
    lessonsByLevel(graph, "L1_core-web-vulns").forEach((l) => {
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 11–35: L1 أعمى",
        title: "سطح أعمى " + l.alias + " — طبّق وسجّل في R4",
        hint: "Mystery Lab أو Juice Shop (LAB-003) بلا حرق عنوان الدرس!",
        url: base + "realistic/blind-matrix.html#b-" + l.alias,
        alias: l.alias,
        lsn: l.lsn,
        autoKind: "row-done",
      });
    });
    push({
      id: "r:noisy-td",
      stage: "أيام 11–35: الضوضاء",
      title: "اجتز تحدي TeamDesk-Noisy (قبل لمس VDP نشط)",
      hint: "افرز 200 OK الخادع والإنذارات الكاذبة وNegative Testing.",
      url: base + "websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.html",
    });
    push({
      id: "r:live-gate",
      stage: "بوابة الأمان الحية",
      title: "أتمّ بوابة الهدف الحي (6/6 شروط أمان)",
      hint: "تُكتشف تلقائيًا عند تعليم كل الشروط الستة في صفحة البوابة.",
      url: base + "realistic/live-gate-and-rules.html",
      autoKind: "live-gate",
    });

    // Stage 4: Days 36–60 L2 on collision + Builder + Reports + Specialization (23)
    lessonsByLevel(graph, "L2_advanced-web").forEach((l) => {
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 36–60: L2 أعمى",
        title: "سطح أعمى " + l.alias + " — افتح الدرس عند الاصطدام فقط",
        hint: "لا تقرأ مقدمًا: طبّق ← افشل 3 محاولات في R4 ← افتح المرجع.",
        url: base + "realistic/blind-matrix.html#b-" + l.alias,
        alias: l.alias,
        lsn: l.lsn,
        autoKind: "row-done",
      });
    });
    push({
      id: "r:builder-labs",
      stage: "أيام 36–60: الباني",
      title: "ابنِ واكسر مشروعًا واحدًا من مختبرات الباني (أو ميزة RelayDesk)",
      hint: "افهم كيف تُبنى الثغرة من الداخل ثم اكسرها وأصلحها.",
      url: base + "websec-bb-course/02_labs/builder-labs/index.html",
    });
    push({
      id: "r:disclosed",
      stage: "أيام 36–60: الأنماط",
      title: "اقرأ 10 تقارير حقيقية من مكتبة الـ 54 تقريرًا المفصح عنها",
      hint: "قارن أخطاءك في R4 بكيفية إثبات الأثر لدى Triagers.",
      url: base + "websec-bb-course/07_reference/disclosed-reports-library.html",
    });
    push({
      id: "r:specialization",
      stage: "أيام 36–60: التخصص",
      title: "اختر شريحتك التخصصية الأولى من التخصصات الـ 12",
      hint: "يمكنك الانتقال لتخصص آخر في أي وقت دون خسارة ملاحظات أو تقدّم الأول.",
      url: base + "websec-bb-course/07_reference/specializations-and-edge-cases.html",
      type: "specialization",
    });

    // Stage 5: Days 61–80 L3 + Stack 2026 + L4 Live + Delta Recon (17)
    lessonsByLevel(graph, "L3_api-security").forEach((l) => {
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 61–80: L3 API",
        title: "واجهة API عمياء " + l.alias + " — crAPI / VAmPI / DVGA",
        hint: "اختبر بلا فتح OpenAPI مسبقًا وسجّل كل فرضية في R4.",
        url: base + "realistic/blind-matrix.html#b-" + l.alias,
        alias: l.alias,
        lsn: l.lsn,
        autoKind: "row-done",
      });
    });
    push({
      id: "r:stack-2026",
      stage: "أيام 61–80: Stack 2026",
      title: "ادرس وحدة 2026 Real-World Stack وابحث عنها في أهدافك",
      hint: "RSC / CVE-2025-29927 / Federation / SCIM / Passkeys / AI-MCP.",
      url: base + "websec-bb-course/06_modern-stack-2026/index.html",
    });
    lessonsByLevel(graph, "L4_advanced-research").forEach((l) => {
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 61–80: L4 حي",
        title: "مهمة حيّة " + l.alias + " — على برنامج VDP مصرح به",
        hint: "ركز على شريحتك التخصصية وسجّل الأدلة الخام منقّحة في R4.",
        url: base + "realistic/blind-matrix.html#b-" + l.alias,
        alias: l.alias,
        lsn: l.lsn,
        autoKind: "row-done",
      });
    });
    push({
      id: "r:delta-recon",
      stage: "أيام 61–80: Delta Recon",
      title: "شغّل سكربت Delta Recon وJS Diffing هادئًا (RPS=1)",
      hint: "راقب الميزات الجديدة للسبق الزمني دون إزعاج أو حظر.",
      url: base + "websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.html",
    });

    // Stage 6: Days 81–90 Remaining L5 + Market + Communities + Capstones (15)
    const earlySet = new Set(EARLY_L5_ORDER.filter((e) => !e.isCustom).map((e) => e.slug));
    lessonsByLevel(graph, "L5_bb-operations").forEach((l) => {
      if (earlySet.has(l.slug)) return;
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 81–90: L5 متقدمة",
        title: l.alias + " — " + l.shortTitle,
        hint: "مراجعة بعد خوض أول تجارب VDP وتقارير حقيقية.",
        url: base + "realistic/blind-matrix.html#b-" + l.alias,
        alias: l.alias,
        lsn: l.lsn,
        autoKind: "row-done",
      });
    });
    push({
      id: "r:market-math",
      stage: "أيام 81–90: السوق والـ AI",
      title: "راجع حسابات السوق والمنافسة وخارطة الدعوات الخاصة",
      hint: "قارن أرقامك الواقعية بعد أول 80 يومًا وبناء Signal.",
      url: base + "websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.html",
    });
    push({
      id: "r:communities",
      stage: "أيام 81–90: التغذية البشرية",
      title: "أتمّ 4 مراجعات أقران أسبوعية لتقارير مختبرات محلية فقط",
      hint: "شارك في CTBB / NahamSec / مجتمعات عربية دون تسريب أي VDP.",
      url: base + "websec-bb-course/06_recon-and-bb/communities-and-peer-review.html",
    });
    push({
      id: "r:cap-01",
      stage: "التخرج: CAP-01",
      title: "أتمّ CAP-01: مراجعة كود مصدري لتطبيق مفتوح المصدر",
      hint: "أضف التقرير المنقّح لحقيبة أعمالك.",
      url: base + "websec-bb-course/05_capstones/CAP-01_source-review/index.html",
    });
    push({
      id: "r:cap-02",
      stage: "التخرج: CAP-02",
      title: "أتمّ CAP-02: مواصفة RelayDesk المحايدة",
      hint: "12 مكوّنًا / ≥ 10 عائلات / سلسلة عيبَين.",
      url: base + "websec-bb-course/05_capstones/CAP-02_bespoke-target/index.html",
    });
    push({
      id: "r:cap-03-focus",
      stage: "التخرج: CAP-03",
      title: "أكمل 30+ ساعة تركيز على برنامج واحد وميزتَين فقط",
      hint: "خندق التخصص والعمق بدل التشتت في 10 برامج.",
      url: base + "websec-bb-course/05_capstones/CAP-03_live-program/index.html",
    });
    push({
      id: "r:cap-03-live",
      stage: "التخرج: القبول الحي",
      title: "حقّق ≥ 1 تقرير حي مقبول (Triaged / Resolved في VDP/BBP)",
      hint: "شرط التخرج الحاسم — لا بوابة هروب.",
      url: base + "websec-bb-course/03_assessments/practical/ASM-008_cap-03-graduation.html",
    });
    push({
      id: "r:graduation",
      stage: "التخرج النهائي",
      title: "اختم حقيبة الـ 6 تقارير + 4 مراجعات أقران",
      hint: "راجع كل بند في معيار التخرج الرسمي.",
      url: base + "websec-bb-course/GRADUATION_STANDARD.html",
    });

    return tasks;
  }

  function getTrack() {
    return S().getState().mode === "realistic" ? "realistic" : "structured";
  }

  function getTasksForTrack(track, graph) {
    return track === "realistic" ? buildRealisticTasks(graph) : buildStructuredTasks(graph);
  }

  function isTaskCompleted(task, track, st) {
    const bucket = S().getChecklistBucket(track);
    if (bucket.doneIds[task.id]) return "done";
    if (bucket.skippedIds[task.id]) return "skipped";
    // Strictly isolated auto-detection per track (zero cross-track leakage!)
    if (track === "structured" && task.autoKind === "gate-rubric" && task.gateKey) {
      if (st.gateRubrics && st.gateRubrics[task.gateKey] && st.gateRubrics[task.gateKey].passed) return "done";
    }
    if (track === "realistic") {
      if (task.autoKind === "row-done" && task.alias && st.rows && st.rows[task.alias] && st.rows[task.alias].status === "done") {
        return "done";
      }
      if (task.autoKind === "live-gate" && S().gateCount().done === 6) return "done";
    }
    return null;
  }

  function computeProgress(tasks, track, st) {
    const doneList = [];
    const remaining = [];
    tasks.forEach((t) => {
      const status = isTaskCompleted(t, track, st);
      if (status) doneList.push({ task: t, status });
      else remaining.push(t);
    });
    const total = tasks.length || 1;
    const pct = Math.round((doneList.length / total) * 100);
    return { doneList, remaining, total: tasks.length, doneCount: doneList.length, pct };
  }

  function specSummary(bucket) {
    const recs = bucket.specializations || {};
    const ids = Object.keys(recs);
    const completed = ids.filter((id) => recs[id] && recs[id].done).length;
    return { started: ids.length, completed };
  }

  function ensureTriggerButton() {
    const dock = document.getElementById("rt-fab-dock");
    if (!dock) return null;
    let btn = document.getElementById("ux-checklist-trigger");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "ux-checklist-trigger";
      btn.type = "button";
      btn.className = "ux-cl-trigger";
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-controls", "ux-checklist-drawer");
      // Place neatly right before the tour `?` button
      const tourBtn = document.getElementById("rt-tour-trigger");
      if (tourBtn) dock.insertBefore(btn, tourBtn);
      else dock.appendChild(btn);
      btn.addEventListener("click", openDrawer);
    }
    return btn;
  }

  function updateTriggerButton(graph) {
    const btn = ensureTriggerButton();
    if (!btn || !graph) return;
    const track = getTrack();
    const st = S().getState();
    const bucket = S().getChecklistBucket(track);
    const tasks = getTasksForTrack(track, graph);
    const prog = computeProgress(tasks, track, st);

    btn.classList.toggle("is-realistic", track === "realistic");
    btn.classList.toggle("is-structured", track === "structured");
    btn.classList.toggle("needs-pulse", !bucket.seenTrigger && prog.doneCount < prog.total);
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path fill="currentColor" d="M9 11.17 6.41 8.59 5 10l4 4 8-8-1.41-1.41L9 11.17zM19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>' +
      "</svg>" +
      '<span>المهام (<bdi dir="ltr">' + prog.pct + "%</bdi>)</span>";
    btn.title =
      (track === "realistic" ? "قائمة مهام المسار الواقعي" : "قائمة مهام المسار المنهجي") +
      " — " + prog.doneCount + " / " + prog.total;
  }

  function ensureDrawer() {
    let drawer = document.getElementById("ux-checklist-drawer");
    if (drawer) return drawer;
    drawer = document.createElement("div");
    drawer.id = "ux-checklist-drawer";
    drawer.className = "ux-cl-drawer";
    drawer.innerHTML =
      '<div class="ux-cl-backdrop" id="ux-cl-backdrop"></div>' +
      '<aside class="ux-cl-panel" role="dialog" aria-modal="true" aria-labelledby="ux-cl-heading">' +
      '  <div class="ux-cl-header" id="ux-cl-header">' +
      '    <div>' +
      '      <span class="ux-cl-mode-badge" id="ux-cl-mode-badge"></span>' +
      '      <h3 class="ux-cl-heading" id="ux-cl-heading">قائمة المهام</h3>' +
      "    </div>" +
      '    <button type="button" class="ux-cl-close" id="ux-cl-close" aria-label="إغلاق قائمة المهام">×</button>' +
      "  </div>" +
      '  <div class="ux-cl-body" id="ux-cl-body"></div>' +
      '  <div class="ux-cl-footer" id="ux-cl-footer"></div>' +
      "</aside>";
    document.body.appendChild(drawer);

    document.getElementById("ux-cl-backdrop").onclick = closeDrawer;
    document.getElementById("ux-cl-close").onclick = closeDrawer;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer();
    });
    return drawer;
  }

  function openDrawer() {
    const r4 = document.getElementById("ux-r4-drawer");
    if (r4) r4.classList.remove("is-open");
    const track = getTrack();
    S().markChecklistSeen(track);
    const drawer = ensureDrawer();
    renderDrawer();
    drawer.classList.add("is-open");
  }

  function closeDrawer() {
    const drawer = document.getElementById("ux-checklist-drawer");
    if (drawer) drawer.classList.remove("is-open");
  }

  function buildSpecOptionsHtml(selectedId, bucket) {
    const recs = bucket.specializations || {};
    let html = '<option value="">— اختر شريحة تخصص من الـ 12 —</option>';
    SPECIALIZATIONS.forEach((sp) => {
      const rec = recs[sp.id];
      const tag = rec ? (rec.done ? " ✓" : " •") : "";
      html +=
        '<option value="' + esc(sp.id) + '"' + (sp.id === selectedId ? " selected" : "") + ">" +
        esc(sp.label + tag) +
        "</option>";
    });
    return html;
  }

  function renderDrawer() {
    if (!currentGraph) return;
    const drawer = ensureDrawer();
    const track = getTrack();
    const st = S().getState();
    const bucket = S().getChecklistBucket(track);
    const tasks = getTasksForTrack(track, currentGraph);
    const prog = computeProgress(tasks, track, st);
    const isReal = track === "realistic";

    drawer.classList.toggle("is-realistic", isReal);
    drawer.classList.toggle("is-structured", !isReal);

    const badge = document.getElementById("ux-cl-mode-badge");
    const heading = document.getElementById("ux-cl-heading");
    badge.textContent = isReal ? "المسار الواقعي (منفصل 100%)" : "المسار المنهجي (منفصل 100%)";
    heading.textContent = isReal ? "خارطة الـ 90 يومًا والتخرج" : "رحلة L0 إلى CAP-03 والتخرج";

    const body = document.getElementById("ux-cl-body");
    const footer = document.getElementById("ux-cl-footer");
    const activeTask = prog.remaining[0] || null;
    const spSum = specSummary(bucket);
    const activeSpecObj = bucket.activeSpec ? SPEC_BY_ID[bucket.activeSpec] : null;
    const activeSpecRec = bucket.activeSpec ? bucket.specializations[bucket.activeSpec] : null;

    let html = "";

    // Overall progress bar
    html +=
      '<div class="ux-cl-progress-box">' +
      '  <div class="ux-cl-progress-meta">' +
      '    <span><strong>' + (activeTask ? esc(activeTask.stage) : "اكتمل المسار بالكامل!") + "</strong></span>" +
      '    <span dir="ltr"><strong>' + prog.doneCount + " / " + prog.total + "</strong> (" + prog.pct + "%)</span>" +
      "  </div>" +
      '  <div class="ux-cl-progress-track"><div class="ux-cl-progress-fill" style="width:' + prog.pct + '%"></div></div>' +
      "</div>";

    // Active Specialization Badge & Multi-Spec Switcher (always visible once learner starts any spec)
    if (activeSpecObj) {
      html +=
        '<div class="ux-cl-spec-bar">' +
        '  <div class="ux-cl-spec-top">' +
        '    <span class="ux-cl-spec-pill">تخصصك: <strong>' + esc(activeSpecObj.short) + "</strong>" + (activeSpecRec && activeSpecRec.done ? " ✓" : "") + "</span>" +
        '    <span class="ux-cl-spec-count" dir="ltr">' + spSum.started + "/12 (✓ " + spSum.completed + ")</span>" +
        "  </div>" +
        '  <details class="ux-cl-spec-details">' +
        "    <summary>تبديل أو متابعة تخصص آخر (دون فقدان الأول)</summary>" +
        '    <label class="ux-cl-spec-label">التخصص النشط حاليًا' +
        '      <select id="ux-cl-header-spec-select" class="ux-cl-select">' + buildSpecOptionsHtml(bucket.activeSpec, bucket) + "</select>" +
        "    </label>" +
        '    <label class="ux-cl-spec-label">ملاحظاتك الخاصة بهذا التخصص' +
        '      <textarea id="ux-cl-header-spec-note" rows="2" placeholder="روابط مختبرات، edge cases، أفكار تقارير...">' + esc(activeSpecRec ? activeSpecRec.note : "") + "</textarea>" +
        "    </label>" +
        '    <div class="ux-cl-spec-actions">' +
        '      <button type="button" class="ux-btn ux-btn-ghost" id="ux-cl-header-spec-save">حفظ ملاحظات التخصص</button>' +
        '      <button type="button" class="ux-btn ' + (activeSpecRec && activeSpecRec.done ? "ux-btn-ghost" : "ux-btn-primary") + '" id="ux-cl-header-spec-done">' +
        (activeSpecRec && activeSpecRec.done ? "معلَّم كمكتمل ✓ (تراجع)" : "أتممت هذا التخصص ✓") +
        "</button>" +
        "    </div>" +
        "  </details>" +
        "</div>";
    }

    // Collapsible completed/skipped tasks
    if (prog.doneList.length > 0) {
      html +=
        '<details class="ux-cl-done-box"' + (completedOpen ? " open" : "") + ' id="ux-cl-done-details">' +
        "  <summary>المهام المنجزة والمتخطّاة (" + prog.doneList.length + ")</summary>" +
        '  <ul class="ux-cl-done-list">';
      prog.doneList.slice().reverse().forEach((item) => {
        const isAutoLocked =
          (track === "structured" && item.task.autoKind === "gate-rubric") ||
          (track === "realistic" && item.task.autoKind === "live-gate");
        html +=
          '<li class="ux-cl-done-item">' +
          '  <span class="ux-cl-done-title">' + (item.status === "skipped" ? "↷ " : "✓ ") + esc(item.task.title) +
          (item.status === "skipped" ? ' <em class="ux-cl-skip-tag">تخطٍّ</em>' : "") + "</span>" +
          (isAutoLocked
            ? ""
            : '<button type="button" class="ux-cl-undo" data-cl-undo="' + esc(item.task.id) + '" title="إعادة فتح المهمة">تراجع</button>') +
          "</li>";
      });
      html += "  </ul></details>";
    }

    // Sliding Window of 5 tasks (Task #1 Active, Tasks #2–#5 Strictly Locked & Grayed Out)
    if (prog.remaining.length === 0) {
      html +=
        '<div class="ux-cl-complete-card">' +
        '  <div class="ux-cl-trophy">🏆</div>' +
        "  <h4>أتممت قائمة " + (isReal ? "المسار الواقعي" : "المسار المنهجي") + " بالكامل!</h4>" +
        "  <p>كل خطوة مفعّلة في هذا المسار اكتملت. يمكنك الآن مواصلة التعمّق في تخصصات إضافية من الـ 12 أو مراجعة معيار التخرج الرسمي.</p>" +
        '  <a class="md-button md-button--primary" href="' + esc(S().siteBaseUrl() + "websec-bb-course/GRADUATION_STANDARD.html") + '">افتح معيار التخرج</a>' +
        "</div>";
    } else {
      html += '<div class="ux-cl-queue-label">النافذة الحالية (تُفتح المهام بالترتيب — واحدة تلو الأخرى)</div>';
      html += '<ol class="ux-cl-queue">';
      const slice = prog.remaining.slice(0, WINDOW_SIZE);
      slice.forEach((task, idx) => {
        if (idx === 0) {
          html += renderActiveCard(task, track, st, bucket);
        } else {
          html +=
            '<li class="ux-cl-card is-locked" aria-disabled="true">' +
            '  <div class="ux-cl-card-head">' +
            '    <span class="ux-cl-num">#' + (idx + 1) + "</span>" +
            '    <span class="ux-cl-stage">' + esc(task.stage) + "</span>" +
            '    <span class="ux-cl-lock" aria-label="مقفلة">🔒</span>' +
            "  </div>" +
            '  <div class="ux-cl-title">' + esc(task.title) + "</div>" +
            '  <div class="ux-cl-lock-note">تُفتح تلقائيًا بعد إتمام المهمة #1</div>' +
            "</li>";
        }
      });
      html += "</ol>";
    }

    body.innerHTML = html;

    const afterWindow = Math.max(0, prog.remaining.length - WINDOW_SIZE);
    footer.innerHTML =
      '<div class="ux-cl-footer-meta">' +
      (afterWindow > 0 ? "<span>في الانتظار أسفل القائمة: <strong>" + afterWindow + "</strong> مهمة</span>" : "<span>أنت في نهاية القائمة!</span>") +
      "</div>" +
      '<div class="ux-cl-footer-actions">' +
      '  <button type="button" class="ux-btn ux-btn-ghost" id="ux-cl-export">تصدير JSON</button>' +
      '  <button type="button" class="ux-btn ux-btn-ghost" id="ux-cl-reset">إعادة ضبط هذا المسار</button>' +
      "</div>";

    bindDrawerEvents(track, prog.remaining[0] || null, bucket);
  }

  function renderActiveCard(task, track, st, bucket) {
    let autoNote = "";
    let canManualComplete = true;

    if (track === "structured" && task.autoKind === "gate-rubric" && task.gateKey) {
      const rub = st.gateRubrics && st.gateRubrics[task.gateKey];
      const score = rub ? rub.total : 0;
      autoNote = '<div class="ux-cl-auto-pill">تلقائي عبر Rubric البوابة: <bdi dir="ltr">' + score + " / 18</bdi> (مطلوب ≥ 14 · اكتشاف ≥ 4 · دليل ≥ 4 · سلامة 2)</div>";
      canManualComplete = false;
    } else if (track === "realistic" && task.autoKind === "live-gate") {
      const gc = S().gateCount();
      autoNote = '<div class="ux-cl-auto-pill">تلقائي عبر بوابة الأمان: <bdi dir="ltr">' + gc.done + " / " + gc.total + "</bdi></div>";
      canManualComplete = false;
    } else if (track === "realistic" && task.autoKind === "row-done" && task.alias) {
      const row = st.rows && st.rows[task.alias];
      const att = row ? row.attempts || 0 : 0;
      autoNote = '<div class="ux-cl-auto-pill">الحالة في المصفوفة: محاولات <bdi dir="ltr">' + att + "/3</bdi> (أو علّمها أدناه عند الإنجاز)</div>";
    }

    let specBlock = "";
    if (task.type === "specialization") {
      const curId = bucket.activeSpec || "";
      const curRec = curId ? bucket.specializations[curId] : null;
      specBlock =
        '<div class="ux-cl-card-spec">' +
        '  <label class="ux-cl-spec-label">اختر شريحة تخصصك (يمكنك التبديل لاحقًا دون فقدان ما سبق)' +
        '    <select id="ux-cl-card-spec-select" class="ux-cl-select">' + buildSpecOptionsHtml(curId, bucket) + "</select>" +
        "  </label>" +
        '  <label class="ux-cl-spec-label">ملاحظاتك في هذا التخصص' +
        '    <textarea id="ux-cl-card-spec-note" rows="2" placeholder="اكتب أول فرضيات أو تقارير في هذه الشريحة...">' + esc(curRec ? curRec.note : "") + "</textarea>" +
        "  </label>" +
        "</div>";
    }

    return (
      '<li class="ux-cl-card is-active">' +
      '  <div class="ux-cl-card-head">' +
      '    <span class="ux-cl-num">#1 الآن</span>' +
      '    <span class="ux-cl-stage">' + esc(task.stage) + "</span>" +
      '    <span class="ux-cl-live-dot" aria-hidden="true"></span>' +
      "  </div>" +
      '  <div class="ux-cl-title">' + esc(task.title) + "</div>" +
      (task.hint ? '<div class="ux-cl-hint">' + esc(task.hint) + "</div>" : "") +
      autoNote +
      specBlock +
      '  <div class="ux-cl-actions">' +
      '    <a class="ux-btn ux-btn-primary" id="ux-cl-open-task" href="' + esc(task.url) + '">افتح المهمة ←</a>' +
      (canManualComplete
        ? '<button type="button" class="ux-btn ux-btn-done" id="ux-cl-complete-task" data-cl-id="' + esc(task.id) + '">' +
          (task.type === "specialization" ? "حفظ التخصص وإكمال ✓" : "أنجزت ✓") +
          "</button>"
        : "") +
      (task.canSkip
        ? '<button type="button" class="ux-btn ux-btn-skip" id="ux-cl-skip-task" data-cl-id="' + esc(task.id) + '">أتقنها بالفعل — تخطَّها</button>'
        : "") +
      "  </div>" +
      "</li>"
    );
  }

  function advanceWithFeedback(nextRemainingAfter) {
    renderDrawer();
    updateTriggerButton(currentGraph);
    if (nextRemainingAfter && nextRemainingAfter.length > 0) {
      showQuestToast("✓ تم! انفتحت المهمة التالية: " + nextRemainingAfter[0].title);
    } else {
      showQuestToast("🏆 مبروك! أتممت جميع مهام هذا المسار.");
    }
  }

  function bindDrawerEvents(track, activeTask, bucket) {
    const doneDetails = document.getElementById("ux-cl-done-details");
    if (doneDetails) {
      doneDetails.addEventListener("toggle", () => {
        completedOpen = doneDetails.open;
      });
    }

    const completeBtn = document.getElementById("ux-cl-complete-task");
    if (completeBtn && activeTask) {
      completeBtn.onclick = () => {
        if (activeTask.type === "specialization") {
          const sel = document.getElementById("ux-cl-card-spec-select");
          const noteEl = document.getElementById("ux-cl-card-spec-note");
          const chosen = sel ? sel.value : "";
          if (!chosen) {
            showQuestToast("اختر شريحة تخصص واحدة من القائمة أولًا.");
            if (sel) sel.focus();
            return;
          }
          S().selectChecklistSpecialization(track, chosen);
          if (noteEl) S().updateChecklistSpecialization(track, chosen, { note: noteEl.value.trim() });
        }
        S().setChecklistTaskState(track, activeTask.id, "done");
        const nextProg = computeProgress(getTasksForTrack(track, currentGraph), track, S().getState());
        advanceWithFeedback(nextProg.remaining);
      };
    }

    const skipBtn = document.getElementById("ux-cl-skip-task");
    if (skipBtn && activeTask && activeTask.canSkip) {
      skipBtn.onclick = () => {
        S().setChecklistTaskState(track, activeTask.id, "skipped");
        const nextProg = computeProgress(getTasksForTrack(track, currentGraph), track, S().getState());
        advanceWithFeedback(nextProg.remaining);
      };
    }

    const cardSpecSel = document.getElementById("ux-cl-card-spec-select");
    if (cardSpecSel) {
      cardSpecSel.onchange = () => {
        const noteEl = document.getElementById("ux-cl-card-spec-note");
        const prev = bucket.activeSpec;
        if (prev && noteEl) {
          S().updateChecklistSpecialization(track, prev, { note: noteEl.value.trim() });
        }
        if (cardSpecSel.value) {
          S().selectChecklistSpecialization(track, cardSpecSel.value);
          renderDrawer();
        }
      };
    }

    const hdrSpecSel = document.getElementById("ux-cl-header-spec-select");
    if (hdrSpecSel) {
      hdrSpecSel.onchange = () => {
        const noteEl = document.getElementById("ux-cl-header-spec-note");
        if (bucket.activeSpec && noteEl) {
          S().updateChecklistSpecialization(track, bucket.activeSpec, { note: noteEl.value.trim() });
        }
        if (hdrSpecSel.value) {
          S().selectChecklistSpecialization(track, hdrSpecSel.value);
          renderDrawer();
        }
      };
    }

    const hdrSave = document.getElementById("ux-cl-header-spec-save");
    if (hdrSave && bucket.activeSpec) {
      hdrSave.onclick = () => {
        const noteEl = document.getElementById("ux-cl-header-spec-note");
        S().updateChecklistSpecialization(track, bucket.activeSpec, { note: noteEl ? noteEl.value.trim() : "" });
        showQuestToast("✓ تم حفظ ملاحظات هذا التخصص.");
      };
    }

    const hdrDone = document.getElementById("ux-cl-header-spec-done");
    if (hdrDone && bucket.activeSpec) {
      hdrDone.onclick = () => {
        const curRec = bucket.specializations[bucket.activeSpec];
        const nextDone = !(curRec && curRec.done);
        const noteEl = document.getElementById("ux-cl-header-spec-note");
        S().updateChecklistSpecialization(track, bucket.activeSpec, {
          done: nextDone,
          note: noteEl ? noteEl.value.trim() : curRec ? curRec.note : "",
        });
        renderDrawer();
        showQuestToast(nextDone ? "✓ تم تعليم التخصص كمكتمل — يمكنك بدء تخصص آخر!" : "تمت إعادة فتح التخصص.");
      };
    }

    document.querySelectorAll("[data-cl-undo]").forEach((u) => {
      u.onclick = () => {
        S().setChecklistTaskState(track, u.getAttribute("data-cl-undo"), "open");
        renderDrawer();
        updateTriggerButton(currentGraph);
      };
    });

    const expBtn = document.getElementById("ux-cl-export");
    if (expBtn) expBtn.onclick = () => S().exportStateJSON();

    const resetBtn = document.getElementById("ux-cl-reset");
    if (resetBtn) {
      resetBtn.onclick = () => {
        const label = track === "realistic" ? "المسار الواقعي" : "المسار المنهجي";
        if (window.confirm("إعادة ضبط قائمة مهام " + label + " فقط؟ (لن يتأثر المسار الآخر ولا سجل R4)")) {
          S().resetChecklist(track);
          renderDrawer();
          updateTriggerButton(currentGraph);
        }
      };
    }
  }

  function refreshAll() {
    if (!currentGraph) return;
    updateTriggerButton(currentGraph);
    const drawer = document.getElementById("ux-checklist-drawer");
    if (drawer && drawer.classList.contains("is-open")) {
      renderDrawer();
    }
  }

  async function boot() {
    if (!window.WebSecState) return;
    currentGraph = await S().loadCourseGraph();
    if (!currentGraph) return;
    // Wait a tick if #rt-fab-dock is being created by nav-ux.js
    if (!document.getElementById("rt-fab-dock")) {
      setTimeout(() => updateTriggerButton(currentGraph), 120);
    } else {
      updateTriggerButton(currentGraph);
    }
    refreshAll();
  }

  window.addEventListener("websec:statechange", refreshAll);

  window.WebSecChecklist = {
    open: openDrawer,
    close: closeDrawer,
    refresh: refreshAll,
  };

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(boot);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
