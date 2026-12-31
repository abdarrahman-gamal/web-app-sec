/* Dual-Track Progressive Onboarding Checklist v2 (Full-Site Coverage + Sliding Window of 5).
 * - Structured track and Realistic track are 100% independent.
 * - Task #1 is active/unlocked; Tasks #2–#5 are strictly disabled/grayed out until #1 completes.
 * - Skip button ("أتقنها بالفعل — تخطَّها") appears strictly on L0 and DIAG-01 tasks.
 * - Evidence-gated completion (proof note >= 12 chars + OPSEC scan) on critical hunting/lab/capstone milestones.
 * - Inline secondary quick-links keep exercises, self-checks, and templates 1 click away inside Card #1.
 * - Multi-specialization selector covers all 12 verticals without losing earlier specialization progress/notes.
 * - Floating non-blocking prompt "هل أنت تائه؟ ابدأ بالمهام" above the dock trigger.
 */
(function () {
  "use strict";

  const S = () => window.WebSecState;
  const WINDOW_SIZE = 5;
  const MIN_PROOF_LEN = 12;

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

  const BUILDER_LABS = [
    { num: 1, title: "Builder Lab #1 — Multi-Tenant Invoices + RBAC + Invite Flow", hint: "ابنِ العيب → اكسره بـ Autorize/IDOR → أصلحه في Flask/SQLite." },
    { num: 2, title: "Builder Lab #2 — Coupons + Wallet + Idempotent Checkout", hint: "ابنِ السباق → اكسره بـ Turbo Intruder → أصلحه بـ Atomic UPDATE/UNIQUE." },
    { num: 3, title: "Builder Lab #3 — File Upload + Presigned Export + Webhook", hint: "ابنِ المعالجة → اكسر SSRF/SVG/Path → أصلحها بالتحقق والعزل." },
    { num: 4, title: "Builder Lab #4 — Minimal OAuth / Session Flow", hint: "ابنِ ربط الحساب → اكسر state/redirect_uri → أصلحها بـ PKCE/Exact Match." },
  ];

  const REPORT_BATCHES = [
    { num: 1, range: "1–14", hint: "تقارير IDOR/AuthZ وSQLi/XSS/SSRF لبناء أول مكتبة أنماط." },
    { num: 2, range: "15–28", hint: "تقارير OAuth/SAML/JWT وWebSockets وHost Header وCache." },
    { num: 3, range: "29–42", hint: "تقارير Request Smuggling وRace Conditions وGraphQL وAPI." },
    { num: 4, range: "43–54", hint: "تقارير DOM Clobbering وPrototype Pollution وpostMessage وTakeover." },
  ];

  let currentGraph = null;
  let completedOpen = false;
  let toastTimer = null;
  let realityPopupTimer = null;
  let realityPopupState = null;

  const DAY_MS = 86400000;
  const REALITY_COOLDOWN_MS = 5 * DAY_MS;
  const REALITY_SNOOZE_MS = 7 * DAY_MS;

  function buildRealityVariants(base) {
    return [
      {
        key: "reports",
        badge: "تذكير واقعي · بناء العين الصيّادة",
        title: "لا تُصنع المهارة من 54 تقريرًا فقط",
        lead: "إنهاء الكورس يضعك على البداية ولا يخرّج مخترقًا متمكّنًا وحده. التمكّن يأتي من:",
        highlightIdx: 1,
        ctaLabel: "افتح مكتبة التقارير (نقطة البداية)",
        ctaUrl: base + "websec-bb-course/07_reference/disclosed-reports-library.html",
      },
      {
        key: "hours",
        badge: "تذكير واقعي · ساعات الميدان",
        title: "الكورس يعطيك الخريطة… الميدان يعطيك الحدس",
        lead: "اجتياز الدروس والمختبرات خطوة أولى فقط — لا مخترقًا متمكّنًا بعد. التمكّن يأتي من:",
        highlightIdx: 0,
        ctaLabel: "اختر شريحة من التخصصات الـ 12",
        ctaUrl: base + "websec-bb-course/07_reference/specializations-and-edge-cases.html",
      },
      {
        key: "friction",
        badge: "تذكير واقعي · الاحتكاك بالسوق",
        title: "الـ Duplicate وInformative وقود الصيّاد المتمكّن",
        lead: "حتى أول تقرير مقبول هو مجرد دخول للسوق. التمكّن الحقيقي يأتي من:",
        highlightIdx: 2,
        ctaLabel: "دليل المجتمعات وTriage",
        ctaUrl: base + "websec-bb-course/06_recon-and-bb/communities-and-peer-review.html",
      },
    ];
  }

  const REALITY_BULLETS = [
    "مئات الساعات على أهداف حية ومتغيرة بعد انتهاء الكورس.",
    "قراءة مئات التقارير المفصح عنها (لا 10–15 ولا 54 فقط).",
    "احتكاك حقيقي مستمر مع Triagers وDuplicates وInformative وتطوير أدواتك وأنماطك الخاصة.",
  ];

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
    toastTimer = setTimeout(() => el.classList.remove("is-open"), 3800);
  }

  function lessonsByLevel(graph, levelSlug) {
    return (graph && graph.lessons ? graph.lessons : []).filter((l) => l.levelSlug === levelSlug);
  }

  function lessonBySlug(graph, slug) {
    return (graph && graph.lessons ? graph.lessons : []).find((l) => l.slug === slug) || null;
  }

  function localLabUrl(base, labId) {
    return base + "websec-bb-course/02_labs/local/" + labId + "/runbook.html";
  }

  function remoteLabUrl(base, labId) {
    return base + "websec-bb-course/02_labs/remote/" + labId + "/brief.html";
  }

  function addStructuredLessonLinks(base, l) {
    const links = [];
    if (l.exercisesUrl) links.push({ label: "التمارين", url: base + l.exercisesUrl });
    if (l.selfCheckUrl) links.push({ label: "الفحص الذاتي", url: base + l.selfCheckUrl });
    return links;
  }

  function buildStructuredTasks(graph) {
    const tasks = [];
    const base = S().siteBaseUrl();
    const push = (t) =>
      tasks.push(Object.assign({ track: "structured", canSkip: false, requireProof: false, autoKind: null, links: [] }, t));

    // Stage 0: Start, Templates, Diagnostic, Core Cheatsheets
    push({
      id: "s:start",
      stage: "البداية",
      title: "اقرأ دليل البدء وقواعد السلامة (00_START_HERE)",
      hint: "أول 30 دقيقة: خريطة الكورس، قواعد Scope/ROE، وقواعد الإثبات غير المدمّر.",
      url: base + "websec-bb-course/00_START_HERE.html",
      links: [{ label: "خريطة الكورس", url: base + "websec-bb-course/COURSE_MAP.html" }],
    });
    push({
      id: "s:templates-setup",
      stage: "البداية",
      title: "جهّز قوالب التتبّع اليومية (progress-log وbudget-tracker)",
      hint: "انسخ القوالب إلى ملاحظاتك الخاصة لتتبّع ساعاتك ونتائجك من اليوم الأول.",
      url: base + "websec-bb-course/08_templates/progress-log.html",
      links: [{ label: "budget-tracker", url: base + "websec-bb-course/08_templates/budget-tracker.html" }],
    });
    push({
      id: "s:diag",
      stage: "التشخيص",
      title: "أجرِ التقييم التشخيصي (DIAG-01)",
      hint: "حدّد فجوات الأساسيات — ويمكنك تخطي ما تتقنه في L0 فقط.",
      url: base + "websec-bb-course/03_assessments/diagnostic/DIAG-01.html",
      canSkip: true,
    });
    push({
      id: "s:cs-http",
      stage: "المراجع السريعة",
      title: "احتفظ بورقة HTTP والرؤوس + Burp/Caido وLinux",
      hint: "مرجع يومي سريع للأوامر والترويسات أثناء كل مختبر.",
      url: base + "websec-bb-course/07_reference/cheatsheets/http-and-headers-cheatsheet.html",
      links: [{ label: "Burp/Caido & Linux", url: base + "websec-bb-course/07_reference/cheatsheets/burp-caido-and-linux-cheatsheet.html" }],
    });

    // Stage 1: L0 (12 lessons + LAB-001/002 + G-L0)
    lessonsByLevel(graph, "L0_foundations").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L0 الأساسيات",
        title: l.lsn + " — " + l.shortTitle,
        hint: "اقرأ الشرح ثم افتح التمارين والفحص الذاتي (≥ 4/5) بالأسفل.",
        url: base + l.lessonUrl,
        links: addStructuredLessonLinks(base, l),
        lsn: l.lsn,
        canSkip: true,
      });
    });
    push({
      id: "s:lab:LAB-001",
      stage: "L0 مختبر محلي",
      title: "شغّل LAB-001 محليًا (Docker خفيف — 127.0.0.1)",
      hint: "اتبع runbook.md ثم verify.sh، وتذكّر أن المختبر معزول على localhost فقط.",
      url: localLabUrl(base, "LAB-001"),
      links: [{ label: "سجل المختبرات", url: base + "websec-bb-course/02_labs/registry.html" }],
      requireProof: true,
    });
    push({
      id: "s:lab:LAB-002",
      stage: "L0 مختبر محلي",
      title: "شغّل LAB-002 محليًا (المتصفح، Cookies، وDOM)",
      hint: "اتبع runbook.md وتحقّق من الاستجابة في DevTools/Proxy.",
      url: localLabUrl(base, "LAB-002"),
      requireProof: true,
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

    // Stage 2: L1 (Playbook + Cheatsheet + 16 lessons + LAB-003 + LAB-004..009 + G-L1 + TeamDesk-Noisy)
    push({
      id: "s:playbook",
      stage: "L1 الأدوات",
      title: "جهّز Playbook أدوات الصيد الفعلية",
      hint: "ثبّت Autorize وTurbo Intruder وParam Miner وCollaborator/Interactsh وffuf.",
      url: base + "websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.html",
      links: [
        { label: "OWASP Cheatsheet", url: base + "websec-bb-course/07_reference/cheatsheets/owasp-web-and-api-cheatsheet.html" },
        { label: "finding-note", url: base + "websec-bb-course/08_templates/finding-note.html" },
      ],
      requireProof: true,
    });
    lessonsByLevel(graph, "L1_core-web-vulns").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L1 الأساسية",
        title: l.lsn + " — " + l.shortTitle,
        hint: "استغلّ في المختبر ← التقط الدليل الخام ← اكتب ملخص Triage.",
        url: base + l.lessonUrl,
        links: addStructuredLessonLinks(base, l),
        lsn: l.lsn,
      });
    });
    push({
      id: "s:lab:LAB-003",
      stage: "L1 مختبر محلي",
      title: "شغّل LAB-003 (Juice Shop) وحلّ تحديات L1 يدويًا",
      hint: "حالة الصورة manual_pull_required: اسحبها يدويًا من runbook.md ثم وثّق دليلًا خامًا.",
      url: localLabUrl(base, "LAB-003"),
      requireProof: true,
    });
    [
      ["LAB-004", "المصادقة والجلسات وJWT (PortSwigger)"],
      ["LAB-005", "SQLi وXSS المحددة (PortSwigger)"],
      ["LAB-006", "SSTI وCommand Injection (PortSwigger)"],
      ["LAB-007", "NoSQLi وPath Traversal وFile Upload (PortSwigger)"],
      ["LAB-008", "CSRF وCORS وClickjacking وOpen Redirect (PortSwigger)"],
      ["LAB-009", "SSRF وBusiness Logic (PortSwigger)"],
    ].forEach(([id, label]) => {
      push({
        id: "s:lab:" + id,
        stage: "L1 مختبر عملي",
        title: "أنجز " + id + ": " + label,
        hint: "وثّق أسماء المختبرات المحلولة (Solved) + ملاحظة الطلب الخام كدليل إنجاز.",
        url: remoteLabUrl(base, id),
        requireProof: true,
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
      hint: "افرز الثغرة الحقيقية وسط الضوضاء واكتب حكمك لكل مسار (A–E) كدليل.",
      url: base + "websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.html",
      requireProof: true,
    });

    // Stage 3: L2 (20 lessons + LAB-010..012,014,015 + 4 Builder Labs + G-L2)
    lessonsByLevel(graph, "L2_advanced-web").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L2 المتقدمة",
        title: l.lsn + " — " + l.shortTitle,
        hint: "درس معمّق (Hunting-First): حلّ المختبر واحفظ الطلب الخام.",
        url: base + l.lessonUrl,
        links: addStructuredLessonLinks(base, l),
        lsn: l.lsn,
      });
    });
    [
      ["LAB-010", "Race Conditions وDeserialization وXXE (PortSwigger)"],
      ["LAB-011", "Smuggling وCache Poisoning/Deception وHost Header"],
      ["LAB-012", "WebSockets وOAuth وSAML Raider وJWT المتقدم"],
      ["LAB-014", "DOM Clobbering وPrototype Pollution وpostMessage وCSP/XSS"],
      ["LAB-015", "الاستطلاع وSubdomain Takeover (TryHackMe/DNS)"],
    ].forEach(([id, label]) => {
      push({
        id: "s:lab:" + id,
        stage: "L2 مختبر عملي",
        title: "أنجز " + id + ": " + label,
        hint: "سجّل المختبرات التي حللتها أو دليل الأداة (Turbo Intruder / Smuggler / DOM Invader).",
        url: remoteLabUrl(base, id),
        requireProof: true,
      });
    });
    BUILDER_LABS.forEach((b) => {
      push({
        id: "s:bld:" + b.num,
        stage: "L2 عقلية الباني",
        title: b.title,
        hint: b.hint,
        url: base + "websec-bb-course/02_labs/builder-labs/index.html",
        requireProof: true,
      });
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

    // Stage 4: L3 + LAB-013/016/017/018 + Stack 2026 + G-L3 + Specialization
    lessonsByLevel(graph, "L3_api-security").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L3 أمن API",
        title: l.lsn + " — " + l.shortTitle,
        hint: "طبّق طلبات REST / GraphQL / gRPC الخام داخل المختبرات.",
        url: base + l.lessonUrl,
        links: addStructuredLessonLinks(base, l),
        lsn: l.lsn,
      });
    });
    push({
      id: "s:lab:LAB-013",
      stage: "L3 مختبر محلي",
      title: "شغّل LAB-013 (DVGA — GraphQL) واختبره بأداة InQL",
      hint: "manual_pull_required: اسحب الصورة من runbook.md ثم وثّق خلل Resolver.",
      url: localLabUrl(base, "LAB-013"),
      requireProof: true,
    });
    push({
      id: "s:lab:LAB-016",
      stage: "L3 مختبر محلي",
      title: "شغّل LAB-016 (OWASP crAPI — BOLA/BOPLA)",
      hint: "manual_pull_required: اختبر Autorize وMass Assignment بين حسابين.",
      url: localLabUrl(base, "LAB-016"),
      requireProof: true,
    });
    push({
      id: "s:lab:LAB-017",
      stage: "L3 مختبر محلي",
      title: "شغّل LAB-017 (VAmPI — BOLA/BFLA/Rate Limit)",
      hint: "manual_pull_required: تحقّق يدويًا (verify.sh يفحص المنفذ فقط).",
      url: localLabUrl(base, "LAB-017"),
      requireProof: true,
    });
    push({
      id: "s:lab:LAB-018",
      stage: "L3 مختبر عملي",
      title: "أنجز LAB-018: API Testing وgRPC/grpcurl",
      hint: "حلّ مختبرات PortSwigger API Testing وراجع ملف .proto بـ grpcurl.",
      url: remoteLabUrl(base, "LAB-018"),
      requireProof: true,
    });
    push({
      id: "s:stack-2026",
      stage: "Stack 2026",
      title: "أتقن أسطح وحدة 2026 Real-World Stack",
      hint: "Next.js/RSC، CVE-2025-29927، Federation، SCIM، Passkeys، وAI/RAG/MCP.",
      url: base + "websec-bb-course/06_modern-stack-2026/index.html",
      requireProof: true,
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
      id: "s:specialization",
      stage: "التخصص العميق",
      title: "اختر شريحتك التخصصية من التخصصات الـ 12 وحالات الحافة",
      hint: "يمكنك تبديل التخصص لاحقًا والعودة للأول دون فقدان أي ملاحظات أو تقدّم.",
      url: base + "websec-bb-course/07_reference/specializations-and-edge-cases.html",
      type: "specialization",
    });

    // Stage 5: L4 + LAB-019 + Recon + Delta Recon + G-L4
    lessonsByLevel(graph, "L4_advanced-research").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L4 الاستطلاع",
        title: l.lsn + " — " + l.shortTitle,
        hint: "استطلاع هادئ ومصرح به + تحليل JS + مقارنة سلوكية.",
        url: base + l.lessonUrl,
        links: addStructuredLessonLinks(base, l),
        lsn: l.lsn,
      });
    });
    push({
      id: "s:lab:LAB-019",
      stage: "L4 مختبر محلي",
      title: "شغّل LAB-019 (Response Diffing & Chaining)",
      hint: "manual_pull_required: وثّق فرق استجابة دالًا وسلسلة غير مضخّمة.",
      url: localLabUrl(base, "LAB-019"),
      requireProof: true,
    });
    push({
      id: "s:recon-guide",
      stage: "L4 الانضباط",
      title: "راجع دليل انضباط الاستطلاع والأتمتة",
      hint: "تجنّب الفحص الصاخب واستخرج أسطحًا فريدة داخل Scope.",
      url: base + "websec-bb-course/06_recon-and-bb/recon-discipline-and-automation.html",
    });
    push({
      id: "s:delta-recon",
      stage: "L4 السبق الزمني",
      title: "شغّل الأتمتة الهادئة وDelta Recon وJS Diffing (RPS=1)",
      hint: "وثّق مخرجات أحد قوالب Python الهادئة على localhost أو نطاق مصرح به.",
      url: base + "websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.html",
      requireProof: true,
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

    // Stage 6: L5 (12 lessons + Recon/Templates + LAB-020 + 4 Report Batches + Market + 4 Peer Reviews + G-L5 + YouTube)
    lessonsByLevel(graph, "L5_bb-operations").forEach((l) => {
      push({
        id: "s:lsn:" + l.lsn,
        stage: "L5 عمليات BB",
        title: l.lsn + " — " + l.shortTitle,
        hint: "انضباط Scope/ROE، فرز Triage، وكتابة تقارير مقبولة.",
        url: base + l.lessonUrl,
        links: addStructuredLessonLinks(base, l),
        lsn: l.lsn,
      });
    });
    push({
      id: "s:ops-guides",
      stage: "L5 الأدلة التشغيلية",
      title: "راجع أدلة Scope واختيار البرامج وTriage والاقتصاد وOPSEC",
      hint: "افتح الأدلة الخمسة من الروابط السريعة وعبّئ مصفوفة اختيار برنامجك.",
      url: base + "websec-bb-course/06_recon-and-bb/program-selection-matrix.html",
      links: [
        { label: "Scope/ROE", url: base + "websec-bb-course/06_recon-and-bb/scope-roe-and-safety.html" },
        { label: "Triage", url: base + "websec-bb-course/06_recon-and-bb/triage-duplicate-reporting.html" },
        { label: "الاقتصاد", url: base + "websec-bb-course/06_recon-and-bb/economics-and-bridge-path.html" },
        { label: "OPSEC", url: base + "websec-bb-course/06_recon-and-bb/opsec-and-methodology-loop.html" },
      ],
    });
    push({
      id: "s:ops-templates",
      stage: "L5 القوالب",
      title: "جهّز قوالب التقرير وRetest وmethodology-loop",
      hint: "استعملها مباشرةً لكل مختبر وبرنامج حي.",
      url: base + "websec-bb-course/08_templates/report.html",
      links: [
        { label: "retest", url: base + "websec-bb-course/08_templates/retest.html" },
        { label: "methodology-loop", url: base + "websec-bb-course/08_templates/methodology-loop.html" },
      ],
    });
    push({
      id: "s:lab:LAB-020",
      stage: "L5 مختبر عملي",
      title: "أنجز LAB-020: محاكاة دورة برنامج VDP كاملة",
      hint: "طبّق الفحص السلمي من قراءة السياسة حتى مسودة التقرير المنقّحة.",
      url: remoteLabUrl(base, "LAB-020"),
      requireProof: true,
    });
    REPORT_BATCHES.forEach((rb) => {
      push({
        id: "s:reports:" + rb.num,
        stage: "مكتبة الـ 54 تقريرًا",
        title: "شَرّح دفعة التقارير " + rb.num + "/4 (التقارير " + rb.range + ")",
        hint: rb.hint + " اكتب نمطًا واحدًا تعلّمته كدليل.",
        url: base + "websec-bb-course/07_reference/disclosed-reports-library.html",
        requireProof: true,
      });
    });
    push({
      id: "s:market-math",
      stage: "L5 السوق والـ AI",
      title: "اقرأ حسابات السوق والتنافس وخارطة الدعوات الخاصة",
      hint: "الواقع الاقتصادي، خندق الاحتكاك البشري، ومسار VDP → Signal → Private.",
      url: base + "websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.html",
    });
    [1, 2, 3, 4].forEach((n) => {
      push({
        id: "s:peer:" + n,
        stage: "التغذية البشرية",
        title: "أتمّ مراجعة أقران بشرية (" + n + "/4) لتقرير مختبر محلي فقط",
        hint: "لا تشارك بيانات برامج حية سرية أبدًا — دوّن خلاصة النقد البشري كدليل.",
        url: base + "websec-bb-course/06_recon-and-bb/communities-and-peer-review.html",
        requireProof: true,
      });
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
    push({
      id: "s:youtube",
      stage: "مرجع إضافي",
      title: "اطّلع على دليل قنوات يوتيوب (24 قناة منتقاة للتعمّق)",
      hint: "مرجع خارجي للتوسّع في شريحتك التخصصية.",
      url: base + "youtube-guide.html",
    });

    // Stage 7: L6 Capstones & Graduation (evidence-gated!)
    push({
      id: "s:cap-01",
      stage: "L6 التخرج",
      title: "أتمّ CAP-01: مراجعة كود مصدري (Source-to-Sink)",
      hint: "اكتب ملخص النتيجة أو رابط ملاحظتك الخاصة (منقّحة).",
      url: base + "websec-bb-course/05_capstones/CAP-01_source-review/index.html",
      requireProof: true,
    });
    push({
      id: "s:cap-02",
      stage: "L6 التخرج",
      title: "أتمّ CAP-02: مراجعة مواصفة RelayDesk المحايدة",
      hint: "12 مكوّنًا / ≥ 10 عائلات / سلسلة عيبَين دون حرق مسبق.",
      url: base + "websec-bb-course/05_capstones/CAP-02_bespoke-target/index.html",
      requireProof: true,
    });
    push({
      id: "s:cap-03-focus",
      stage: "L6 التخرج",
      title: "أكمل 30+ ساعة على برنامج CAP-03 (1 برنامج، 2 ميزة عميقة)",
      hint: "وثّق ساعاتك والميزتَين من budget-tracker.md كدليل.",
      url: base + "websec-bb-course/05_capstones/CAP-03_live-program/index.html",
      links: [{ label: "budget-tracker", url: base + "websec-bb-course/08_templates/budget-tracker.html" }],
      requireProof: true,
    });
    push({
      id: "s:cap-03-live",
      stage: "L6 التخرج",
      title: "احصل على ≥ 1 تقرير حي مقبول (Triaged / Resolved في VDP/BBP)",
      hint: "الشرط الحاسم للتخرج — سجّل رقم/حالة التقرير منقّحًا (بلا أسرار!).",
      url: base + "websec-bb-course/03_assessments/practical/ASM-008_cap-03-graduation.html",
      requireProof: true,
    });
    push({
      id: "s:graduation",
      stage: "التخرج النهائي",
      title: "اجمع حقيبة الـ 6 تقارير + 4 مراجعات أقران واختم التخرج",
      hint: "منها ≥ 4 تقارير بدليل HTTP خام من مختبرات أو برامج حية.",
      url: base + "websec-bb-course/GRADUATION_STANDARD.html",
      requireProof: true,
    });

    return tasks;
  }

  function buildRealisticTasks(graph) {
    const tasks = [];
    const base = S().siteBaseUrl();
    const push = (t) =>
      tasks.push(Object.assign({ track: "realistic", canSkip: false, requireProof: false, autoKind: null, links: [] }, t));

    const earlyMap = [
      { slug: "L5-02_scope-and-roe", hint: "حدود التصريح وSafe Harbor قبل أي فحص حي.", links: [{ label: "Scope/ROE", url: base + "websec-bb-course/06_recon-and-bb/scope-roe-and-safety.html" }] },
      { slug: "L5-10_opsec-and-data-protection", hint: "عزل المتصفح وحماية الأسرار والبيانات.", links: [{ label: "OPSEC Guide", url: base + "websec-bb-course/06_recon-and-bb/opsec-and-methodology-loop.html" }] },
      { slug: "__playbook__" },
      { slug: "L5-04_program-selection-matrix", hint: "اختر برنامج VDP مناسبًا بلا ازدحام.", links: [{ label: "المصفوفة", url: base + "websec-bb-course/06_recon-and-bb/program-selection-matrix.html" }] },
      { slug: "L5-08_acceptable-reporting", hint: "قالب التقرير منذ الشهر الأول.", links: [{ label: "report.md", url: base + "websec-bb-course/08_templates/report.html" }, { label: "finding-note", url: base + "websec-bb-course/08_templates/finding-note.html" }] },
    ];

    // Stage 1: Days 1–3 Early L5, Toolkit, Local Docker Setup
    earlyMap.forEach((entry) => {
      if (entry.slug === "__playbook__") {
        push({
          id: "r:playbook",
          stage: "أيام 1–3: الإعداد",
          title: "جهّز Playbook أدوات الصيد في متصفح معزول",
          hint: "Burp/Caido + Autorize + Turbo Intruder + Param Miner + Collaborator.",
          url: base + "websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.html",
          links: [{ label: "Burp/Caido & Linux", url: base + "websec-bb-course/07_reference/cheatsheets/burp-caido-and-linux-cheatsheet.html" }],
          requireProof: true,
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
            links: entry.links || [],
            alias: l.alias,
            lsn: l.lsn,
          });
        }
      }
    });
    push({
      id: "r:trackers",
      stage: "أيام 1–3: الإعداد",
      title: "جهّز سجلك اليومي (progress-log وbudget-tracker وregistry)",
      hint: "تحقّق من خطوات سحب صور المختبرات الثقيلة يدويًا (manual_pull_required).",
      url: base + "websec-bb-course/02_labs/registry.html",
      links: [
        { label: "progress-log", url: base + "websec-bb-course/08_templates/progress-log.html" },
        { label: "budget-tracker", url: base + "websec-bb-course/08_templates/budget-tracker.html" },
      ],
      requireProof: true,
    });

    // Stage 2: Days 4–10 DIAG-01 + L0 reverse (self-check first!) + LAB-001/002
    push({
      id: "r:diag",
      stage: "أيام 4–10: التشخيص",
      title: "افتح DIAG-01 لتحديد فجوات الأساسيات سريعًا",
      hint: "يمكنك تخطي ما تتقنه بالفعل داخل مهام L0.",
      url: base + "websec-bb-course/03_assessments/diagnostic/DIAG-01.html",
      links: [{ label: "ورقة HTTP والرؤوس", url: base + "websec-bb-course/07_reference/cheatsheets/http-and-headers-cheatsheet.html" }],
      canSkip: true,
    });
    lessonsByLevel(graph, "L0_foundations").forEach((l) => {
      push({
        id: "r:row:" + l.alias,
        stage: "أيام 4–10: L0 العكسي",
        title: l.alias + " — افتح الفحص الذاتي أولًا",
        hint: "إن نجحت ≥ 4/5 فأكمل المهمة أو تخطّها دون قراءة الدرس.",
        url: base + (l.selfCheckUrl || l.lessonUrl),
        links: l.exercisesUrl ? [{ label: "التمارين", url: base + l.exercisesUrl }] : [],
        alias: l.alias,
        lsn: l.lsn,
        canSkip: true,
        autoKind: "row-done",
      });
    });
    push({
      id: "r:lab:LAB-001",
      stage: "أيام 4–10: مختبر",
      title: "شغّل LAB-001 (Docker خفيف محلي)",
      hint: "تحقّق من الاستجابة في Proxy على 127.0.0.1.",
      url: localLabUrl(base, "LAB-001"),
      requireProof: true,
    });
    push({
      id: "r:lab:LAB-002",
      stage: "أيام 4–10: مختبر",
      title: "شغّل LAB-002 (Cookies/DOM/SOP محلي)",
      hint: "اتبع runbook.md ثم سجّل ملاحظة تحقق.",
      url: localLabUrl(base, "LAB-002"),
      requireProof: true,
    });

    // Stage 3: Days 11–35 L1 Blind + LAB-003..009 + TeamDesk-Noisy + Live Gate 6/6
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
      id: "r:lab:LAB-003",
      stage: "أيام 11–35: مختبر",
      title: "طبّق صندوقًا أسود على LAB-003 (Juice Shop بلا فتح لوحة النتائج)",
      hint: "manual_pull_required: وثّق خللًا حقيقيًا بطلب HTTP خام.",
      url: localLabUrl(base, "LAB-003"),
      requireProof: true,
    });
    ["LAB-004", "LAB-005", "LAB-006", "LAB-007", "LAB-008", "LAB-009"].forEach((id) => {
      push({
        id: "r:lab:" + id,
        stage: "أيام 11–35: PortSwigger",
        title: "حلّ مختبرات " + id + " المحددة (Solved + دليل خام)",
        hint: "افتح الموجز لتنفيذ المختبرات المحددة بالاسم واكتب ملاحظة الإثبات.",
        url: remoteLabUrl(base, id),
        links: [{ label: "OWASP Cheatsheet", url: base + "websec-bb-course/07_reference/cheatsheets/owasp-web-and-api-cheatsheet.html" }],
        requireProof: true,
      });
    });
    push({
      id: "r:noisy-td",
      stage: "أيام 11–35: الضوضاء",
      title: "اجتز تحدي TeamDesk-Noisy (قبل لمس VDP نشط)",
      hint: "افرز 200 OK الخادع والإنذارات الكاذبة واكتب حكمك لكل مسار (A–E).",
      url: base + "websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.html",
      requireProof: true,
    });
    push({
      id: "r:live-gate",
      stage: "بوابة الأمان الحية",
      title: "أتمّ بوابة الهدف الحي (6/6 شروط أمان)",
      hint: "تُكتشف تلقائيًا عند تعليم كل الشروط الستة في صفحة البوابة.",
      url: base + "realistic/live-gate-and-rules.html",
      autoKind: "live-gate",
    });

    // Stage 4: Days 36–60 L2 on collision + LAB-010..015 + 4 Builder Labs + 2 Report Batches + Spec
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
    ["LAB-010", "LAB-011", "LAB-012", "LAB-014", "LAB-015"].forEach((id) => {
      push({
        id: "r:lab:" + id,
        stage: "أيام 36–60: مختبرات L2",
        title: "أنجز " + id + " عمليًا مع دليل أداة أو طلب خام",
        hint: "وثّق أسماء المختبرات المحلولة أو نتيجة الأداة.",
        url: remoteLabUrl(base, id),
        requireProof: true,
      });
    });
    BUILDER_LABS.forEach((b) => {
      push({
        id: "r:bld:" + b.num,
        stage: "أيام 36–60: الباني",
        title: b.title,
        hint: b.hint,
        url: base + "websec-bb-course/02_labs/builder-labs/index.html",
        requireProof: true,
      });
    });
    REPORT_BATCHES.slice(0, 2).forEach((rb) => {
      push({
        id: "r:reports:" + rb.num,
        stage: "أيام 36–60: الأنماط",
        title: "شَرّح دفعة التقارير " + rb.num + "/4 (التقارير " + rb.range + ")",
        hint: rb.hint,
        url: base + "websec-bb-course/07_reference/disclosed-reports-library.html",
        requireProof: true,
      });
    });
    push({
      id: "r:specialization",
      stage: "أيام 36–60: التخصص",
      title: "اختر شريحتك التخصصية الأولى من التخصصات الـ 12",
      hint: "يمكنك الانتقال لتخصص آخر في أي وقت دون خسارة ملاحظات أو تقدّم الأول.",
      url: base + "websec-bb-course/07_reference/specializations-and-edge-cases.html",
      type: "specialization",
    });

    // Stage 5: Days 61–80 L3 + LAB-013/016/017/018 + Stack 2026 + L4 Live + LAB-019 + Delta Recon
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
    ["LAB-013", "LAB-016", "LAB-017"].forEach((id) => {
      push({
        id: "r:lab:" + id,
        stage: "أيام 61–80: مختبر API",
        title: "شغّل وافحص " + id + " بلاك-بوكس محليًا",
        hint: "manual_pull_required: وثّق ثغرة API حقيقية منقّحة كدليل.",
        url: localLabUrl(base, id),
        requireProof: true,
      });
    });
    push({
      id: "r:lab:LAB-018",
      stage: "أيام 61–80: مختبر API",
      title: "أنجز LAB-018: API Testing وgRPC/grpcurl",
      hint: "سجّل ما اختبرته من نقاط نهاية أو ملفات .proto.",
      url: remoteLabUrl(base, "LAB-018"),
      requireProof: true,
    });
    push({
      id: "r:stack-2026",
      stage: "أيام 61–80: Stack 2026",
      title: "ادرس وحدة 2026 Real-World Stack وابحث عنها في أهدافك",
      hint: "RSC / CVE-2025-29927 / Federation / SCIM / Passkeys / AI-MCP.",
      url: base + "websec-bb-course/06_modern-stack-2026/index.html",
      requireProof: true,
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
      id: "r:lab:LAB-019",
      stage: "أيام 61–80: مختبر L4",
      title: "شغّل LAB-019 (Response Diffing & Chaining)",
      hint: "manual_pull_required: وثّق سلسلة واقعية غير مضخّمة.",
      url: localLabUrl(base, "LAB-019"),
      requireProof: true,
    });
    push({
      id: "r:recon-guide",
      stage: "أيام 61–80: الانضباط",
      title: "راجع دليل انضباط الاستطلاع والأتمتة",
      hint: "حافظ على هدوء الفحص داخل Scope فقط.",
      url: base + "websec-bb-course/06_recon-and-bb/recon-discipline-and-automation.html",
    });
    push({
      id: "r:delta-recon",
      stage: "أيام 61–80: Delta Recon",
      title: "شغّل سكربت Delta Recon وJS Diffing هادئًا (RPS=1)",
      hint: "وثّق مخرجًا أو فرقًا حقيقيًا من JS Diffing كدليل.",
      url: base + "websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.html",
      requireProof: true,
    });

    // Stage 6: Days 81–90 Remaining L5 + Guides + LAB-020 + Batches 3–4 + Market + 4 Peer Reviews + YouTube + Capstones
    const earlySet = new Set(["L5-02_scope-and-roe", "L5-10_opsec-and-data-protection", "L5-04_program-selection-matrix", "L5-08_acceptable-reporting"]);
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
      id: "r:ops-guides",
      stage: "أيام 81–90: المراجع",
      title: "راجع أدلة Triage والاقتصاد وقوالب retest وmethodology-loop",
      hint: "استفد من الروابط السريعة داخل البطاقة.",
      url: base + "websec-bb-course/06_recon-and-bb/triage-duplicate-reporting.html",
      links: [
        { label: "الاقتصاد", url: base + "websec-bb-course/06_recon-and-bb/economics-and-bridge-path.html" },
        { label: "retest", url: base + "websec-bb-course/08_templates/retest.html" },
        { label: "methodology-loop", url: base + "websec-bb-course/08_templates/methodology-loop.html" },
      ],
    });
    push({
      id: "r:lab:LAB-020",
      stage: "أيام 81–90: مختبر VDP",
      title: "أنجز LAB-020: محاكاة دورة برنامج VDP كاملة",
      hint: "اكتب ملاحظة النتيجة المنقّحة كدليل.",
      url: remoteLabUrl(base, "LAB-020"),
      requireProof: true,
    });
    REPORT_BATCHES.slice(2).forEach((rb) => {
      push({
        id: "r:reports:" + rb.num,
        stage: "أيام 81–90: الأنماط",
        title: "شَرّح دفعة التقارير " + rb.num + "/4 (التقارير " + rb.range + ")",
        hint: rb.hint,
        url: base + "websec-bb-course/07_reference/disclosed-reports-library.html",
        requireProof: true,
      });
    });
    push({
      id: "r:market-math",
      stage: "أيام 81–90: السوق والـ AI",
      title: "راجع حسابات السوق والمنافسة وخارطة الدعوات الخاصة",
      hint: "قارن أرقامك الواقعية بعد أول 80 يومًا وبناء Signal.",
      url: base + "websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.html",
    });
    [1, 2, 3, 4].forEach((n) => {
      push({
        id: "r:peer:" + n,
        stage: "أيام 81–90: التغذية البشرية",
        title: "مراجعة أقران بشرية (" + n + "/4) لتقرير مختبر محلي فقط",
        hint: "شارك في CTBB / NahamSec / مجتمعات عربية دون تسريب أي VDP.",
        url: base + "websec-bb-course/06_recon-and-bb/communities-and-peer-review.html",
        requireProof: true,
      });
    });
    push({
      id: "r:youtube",
      stage: "بعد الأسبوع الثامن",
      title: "استعرض دليل قنوات يوتيوب (يُفك الحظر بعد الأسبوع 8 فقط)",
      hint: "للتوسع في شريحتك التخصصية لا للبدء السلبي.",
      url: base + "youtube-guide.html",
    });
    push({
      id: "r:cap-01",
      stage: "التخرج: CAP-01",
      title: "أتمّ CAP-01: مراجعة كود مصدري لتطبيق مفتوح المصدر",
      hint: "أضف ملخص النتيجة المنقّح كدليل.",
      url: base + "websec-bb-course/05_capstones/CAP-01_source-review/index.html",
      requireProof: true,
    });
    push({
      id: "r:cap-02",
      stage: "التخرج: CAP-02",
      title: "أتمّ CAP-02: مواصفة RelayDesk المحايدة",
      hint: "12 مكوّنًا / ≥ 10 عائلات / سلسلة عيبَين.",
      url: base + "websec-bb-course/05_capstones/CAP-02_bespoke-target/index.html",
      requireProof: true,
    });
    push({
      id: "r:cap-03-focus",
      stage: "التخرج: CAP-03",
      title: "أكمل 30+ ساعة تركيز على برنامج واحد وميزتَين فقط",
      hint: "وثّق ساعاتك والميزتَين كدليل.",
      url: base + "websec-bb-course/05_capstones/CAP-03_live-program/index.html",
      links: [{ label: "budget-tracker", url: base + "websec-bb-course/08_templates/budget-tracker.html" }],
      requireProof: true,
    });
    push({
      id: "r:cap-03-live",
      stage: "التخرج: القبول الحي",
      title: "حقّق ≥ 1 تقرير حي مقبول (Triaged / Resolved في VDP/BBP)",
      hint: "شرط التخرج الحاسم — وثّق حالة التقرير منقّحة.",
      url: base + "websec-bb-course/03_assessments/practical/ASM-008_cap-03-graduation.html",
      requireProof: true,
    });
    push({
      id: "r:graduation",
      stage: "التخرج النهائي",
      title: "اختم حقيبة الـ 6 تقارير + 4 مراجعات أقران",
      hint: "راجع كل بند في معيار التخرج الرسمي.",
      url: base + "websec-bb-course/GRADUATION_STANDARD.html",
      requireProof: true,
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
    const pct = Math.round((doneList.length / (tasks.length || 1)) * 100);
    return { doneList, remaining, total: tasks.length, doneCount: doneList.length, pct };
  }

  function specSummary(bucket) {
    const recs = bucket.specializations || {};
    const ids = Object.keys(recs);
    const completed = ids.filter((id) => recs[id] && recs[id].done).length;
    return { started: ids.length, completed };
  }

  function ensureTriggerAndHint() {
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
      const tourBtn = document.getElementById("rt-tour-trigger");
      if (tourBtn) dock.insertBefore(btn, tourBtn);
      else dock.appendChild(btn);
      btn.addEventListener("click", openDrawer);
    }

    let hint = document.getElementById("ux-cl-lost-hint");
    if (!hint) {
      hint = document.createElement("div");
      hint.id = "ux-cl-lost-hint";
      hint.className = "ux-cl-lost-hint";
      hint.innerHTML =
        '<button type="button" class="ux-cl-lost-btn" id="ux-cl-lost-open">هل أنت تائه؟ ابدأ بالمهام ←</button>' +
        '<button type="button" class="ux-cl-lost-close" id="ux-cl-lost-close" aria-label="إخفاء التذكير">×</button>';
      dock.appendChild(hint);
      document.getElementById("ux-cl-lost-open").onclick = openDrawer;
      document.getElementById("ux-cl-lost-close").onclick = (e) => {
        e.stopPropagation();
        S().dismissChecklistHint(getTrack());
        updateTriggerButton(currentGraph);
      };
    }

    return btn;
  }

  function updateTriggerButton(graph) {
    const btn = ensureTriggerAndHint();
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

    const hint = document.getElementById("ux-cl-lost-hint");
    if (hint) {
      hint.classList.toggle("is-realistic", track === "realistic");
      hint.classList.toggle("is-visible", !bucket.hintDismissed && !bucket.seenTrigger && prog.doneCount === 0);
    }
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
    updateTriggerButton(currentGraph);
  }

  function closeDrawer() {
    const drawer = document.getElementById("ux-checklist-drawer");
    if (drawer) drawer.classList.remove("is-open");
    if (currentGraph) scheduleRealityCheck(500);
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

    document.getElementById("ux-cl-mode-badge").textContent = isReal
      ? "المسار الواقعي (منفصل 100%)"
      : "المسار المنهجي (منفصل 100%)";
    document.getElementById("ux-cl-heading").textContent = isReal
      ? "خارطة الـ 90 يومًا الشاملة والتخرج"
      : "رحلة L0 إلى CAP-03 الشاملة والتخرج";

    const body = document.getElementById("ux-cl-body");
    const footer = document.getElementById("ux-cl-footer");
    const activeTask = prog.remaining[0] || null;
    const spSum = specSummary(bucket);
    const activeSpecObj = bucket.activeSpec ? SPEC_BY_ID[bucket.activeSpec] : null;
    const activeSpecRec = bucket.activeSpec ? bucket.specializations[bucket.activeSpec] : null;

    let html = "";

    html +=
      '<div class="ux-cl-progress-box">' +
      '  <div class="ux-cl-progress-meta">' +
      '    <span><strong>' + (activeTask ? esc(activeTask.stage) : "اكتملت قائمة البداية والتخرج!") + "</strong></span>" +
      '    <span dir="ltr"><strong>' + prog.doneCount + " / " + prog.total + "</strong> (" + prog.pct + "%)</span>" +
      "  </div>" +
      '  <div class="ux-cl-progress-track"><div class="ux-cl-progress-fill" style="width:' + prog.pct + '%"></div></div>' +
      "</div>";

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

    if (prog.doneList.length > 0) {
      html +=
        '<details class="ux-cl-done-box"' + (completedOpen ? " open" : "") + ' id="ux-cl-done-details">' +
        "  <summary>المهام المنجزة والمتخطّاة (" + prog.doneList.length + ")</summary>" +
        '  <ul class="ux-cl-done-list">';
      prog.doneList.slice().reverse().forEach((item) => {
        const isAutoLocked =
          (track === "structured" && item.task.autoKind === "gate-rubric") ||
          (track === "realistic" && item.task.autoKind === "live-gate");
        const pf = bucket.proofs && bucket.proofs[item.task.id];
        html +=
          '<li class="ux-cl-done-item">' +
          '  <div class="ux-cl-done-main">' +
          '    <span class="ux-cl-done-title">' + (item.status === "skipped" ? "↷ " : "✓ ") + esc(item.task.title) +
          (item.status === "skipped" ? ' <em class="ux-cl-skip-tag">تخطٍّ</em>' : "") + "</span>" +
          (pf ? '<div class="ux-cl-done-proof">دليل: ' + esc(pf) + "</div>" : "") +
          "  </div>" +
          (isAutoLocked
            ? ""
            : '<button type="button" class="ux-cl-undo" data-cl-undo="' + esc(item.task.id) + '" title="إعادة فتح المهمة">تراجع</button>') +
          "</li>";
      });
      html += "  </ul></details>";
    }

    if (prog.remaining.length === 0) {
      html +=
        '<div class="ux-cl-complete-card">' +
        '  <div class="ux-cl-trophy">🏆</div>' +
        "  <h4>أتممت مسار " + (isReal ? "الواقعي" : "المنهجي") + " بالكامل!</h4>" +
        "  <p>هذا إنجاز ضخم يضعك داخل السوق بأول قبول حي. وللتحول إلى <strong>متمكن حقيقي</strong> كرّر هذه الحلقة المستمرة:</p>" +
        '  <ul class="ux-cl-mastery-loop">' +
        "    <li>برنامج جديد واحد + ميزتان عميقتان + <strong>100 ساعة</strong></li>" +
        "    <li><strong>50 تقريرًا</strong> جديدًا من Hacktivity في شريحتك</li>" +
        "    <li>تخصص جديد من الـ <strong>12</strong> عبر القائمة بالأعلى</li>" +
        "  </ul>" +
        '  <a class="md-button md-button--primary" href="' + esc(S().siteBaseUrl() + "websec-bb-course/GRADUATION_STANDARD.html") + '">راجع معيار التخرج</a>' +
        "</div>";
    } else {
      html += '<div class="ux-cl-queue-label">النافذة الحالية (تظهر 5 مهام — #1 مفعّلة و#2–#5 مقفلة حتى تنجزها)</div>';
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
      autoNote = '<div class="ux-cl-auto-pill">الحالة في المصفوفة: محاولات <bdi dir="ltr">' + att + "/3</bdi></div>";
    }

    let linksHtml = "";
    if (task.links && task.links.length) {
      linksHtml =
        '<div class="ux-cl-sublinks">' +
        task.links.map((lk) => '<a class="ux-cl-sublink" href="' + esc(lk.url) + '">' + esc(lk.label) + " ↗</a>").join("") +
        "</div>";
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

    let proofBlock = "";
    if (task.requireProof && canManualComplete) {
      const existingProof = (bucket.proofs && bucket.proofs[task.id]) || "";
      proofBlock =
        '<div class="ux-cl-proof-box">' +
        '  <label class="ux-cl-spec-label">دليل الإنجاز المختصر (إلزامي — ' + MIN_PROOF_LEN + '+ حرفًا؛ بلا أسرار أو Cookies!)' +
        '    <textarea id="ux-cl-proof-input" rows="2" placeholder="مثال: حللت 2 لابات Solved / رابط ملاحظتي / ملخص النتيجة المنقّح...">' + esc(existingProof) + "</textarea>" +
        "  </label>" +
        '  <div class="ux-opsec-alert" id="ux-cl-proof-opsec" hidden></div>' +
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
      linksHtml +
      autoNote +
      specBlock +
      proofBlock +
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

    const proofEl = document.getElementById("ux-cl-proof-input");
    const proofOpsec = document.getElementById("ux-cl-proof-opsec");
    if (proofEl && activeTask) {
      const checkOpsec = () => {
        const hits = S().checkOpsecText(proofEl.value);
        if (proofOpsec) {
          if (hits.length) {
            proofOpsec.hidden = false;
            proofOpsec.textContent = "⚠ تحذير OPSEC: رُصد (" + hits.join("، ") + ") — نقّح البيانات الحية قبل الحفظ!";
          } else {
            proofOpsec.hidden = true;
          }
        }
      };
      checkOpsec();
      proofEl.addEventListener("input", checkOpsec);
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
        if (activeTask.requireProof) {
          const val = proofEl ? proofEl.value.trim() : "";
          if (val.length < MIN_PROOF_LEN) {
            showQuestToast("اكتب دليل إنجاز مختصرًا (" + MIN_PROOF_LEN + " حرفًا على الأقل) قبل الإغلاق.");
            if (proofEl) proofEl.focus();
            return;
          }
          S().saveChecklistProof(track, activeTask.id, val);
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

  function stageToRealityVariant(activeTask) {
    if (!activeTask) return 2;
    const stg = String(activeTask.stage || "");
    if (/L5|L6|التخرج|81–90|السوق|البشرية|CAP-|القبول/.test(stg)) return 2;
    if (/L3|L4|Stack 2026|Delta Recon|61–80|التخصص/.test(stg)) return 1;
    return 0;
  }

  function findNewlyPassedGate(track, st, rr) {
    const seen = (rr && rr.seenGates) || {};
    if (track === "structured" && st.gateRubrics) {
      const keys = Object.keys(st.gateRubrics);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        const tag = "s:" + k;
        if (st.gateRubrics[k] && st.gateRubrics[k].passed && !seen[tag]) return tag;
      }
    }
    if (track === "realistic" && S().gateCount().done === 6 && !seen["r:live-gate"]) {
      return "r:live-gate";
    }
    return null;
  }

  function evaluateRealityTrigger(track, graph) {
    if (!graph) return null;
    const st = S().getState();
    const rr = st.realityReminder || { lastShownAt: null, lastShownCount: 0, lastVariant: -1, snoozeUntil: null, seenGates: {} };
    const now = Date.now();
    if (rr.snoozeUntil && now < rr.snoozeUntil) return null;

    const tasks = getTasksForTrack(track, graph);
    const prog = computeProgress(tasks, track, st);
    // Skip first-time zero-progress visit so it never collides with "هل أنت تائه؟"
    if (prog.doneCount === 0) return null;

    const newGate = findNewlyPassedGate(track, st, rr);
    const countDue = prog.doneCount >= 10 && prog.doneCount >= (rr.lastShownCount || 0) + 10;
    const timeDue = rr.lastShownAt ? now - rr.lastShownAt >= REALITY_COOLDOWN_MS : prog.doneCount >= 5;

    if (!newGate && !countDue && !timeDue) return null;

    let variant = stageToRealityVariant(prog.remaining[0] || null);
    if (!newGate && variant === rr.lastVariant) {
      variant = (variant + 1) % 3;
    }
    return { variant, doneCount: prog.doneCount, gateKey: newGate };
  }

  function dismissRealityPopup(snoozeWeek) {
    const popup = document.getElementById("ux-reality-popup");
    if (popup) popup.classList.remove("is-open");
    if (!realityPopupState) return;
    const now = Date.now();
    const patch = {
      lastShownAt: now,
      lastShownCount: realityPopupState.doneCount,
      lastVariant: realityPopupState.variant,
      snoozeUntil: snoozeWeek ? now + REALITY_SNOOZE_MS : null,
    };
    if (realityPopupState.gateKey) patch.markGate = realityPopupState.gateKey;
    realityPopupState = null;
    S().updateRealityReminder(patch);
  }

  function showRealityPopup(variantIdx, meta) {
    const base = S().siteBaseUrl();
    const track = getTrack();
    const variants = buildRealityVariants(base);
    const idx = Math.max(0, Math.min(variants.length - 1, parseInt(variantIdx, 10) || 0));
    const v = variants[idx];
    const doneCount = meta && typeof meta.doneCount === "number" ? meta.doneCount : 0;
    const gateKey = meta && meta.gateKey ? meta.gateKey : null;

    let popup = document.getElementById("ux-reality-popup");
    if (!popup) {
      popup = document.createElement("aside");
      popup.id = "ux-reality-popup";
      popup.className = "ux-reality-popup";
      popup.setAttribute("role", "dialog");
      popup.setAttribute("aria-modal", "false");
      popup.setAttribute("aria-live", "polite");
      document.body.appendChild(popup);
    }

    popup.classList.toggle("is-realistic", track === "realistic");
    const bulletsHtml = REALITY_BULLETS.map((text, i) => {
      return '<li class="' + (i === v.highlightIdx ? "is-highlight" : "") + '">' + esc(text) + "</li>";
    }).join("");

    popup.innerHTML =
      '<div class="ux-rp-head">' +
      '  <span class="ux-rp-badge">' + esc(v.badge) + "</span>" +
      '  <button type="button" class="ux-rp-close" id="ux-rp-close" aria-label="إغلاق التذكير">×</button>' +
      "</div>" +
      '<h4 class="ux-rp-title">' + esc(v.title) + "</h4>" +
      '<p class="ux-rp-lead">' + esc(v.lead) + "</p>" +
      '<ul class="ux-rp-list">' + bulletsHtml + "</ul>" +
      '<div class="ux-rp-actions">' +
      '  <button type="button" class="ux-btn ux-btn-primary" id="ux-rp-ok">فهمت — كمّل</button>' +
      '  <button type="button" class="ux-btn ux-btn-ghost" id="ux-rp-snooze">ذكّرني بعد أسبوع</button>' +
      '  <a class="ux-rp-link" id="ux-rp-cta" href="' + esc(v.ctaUrl) + '">' + esc(v.ctaLabel) + " ←</a>" +
      "</div>";

    realityPopupState = { variant: idx, doneCount, gateKey };
    popup.classList.add("is-open");

    document.getElementById("ux-rp-ok").onclick = () => dismissRealityPopup(false);
    document.getElementById("ux-rp-close").onclick = () => dismissRealityPopup(false);
    document.getElementById("ux-rp-snooze").onclick = () => dismissRealityPopup(true);
    document.getElementById("ux-rp-cta").onclick = () => dismissRealityPopup(false);
  }

  function scheduleRealityCheck(delayMs) {
    if (realityPopupTimer) clearTimeout(realityPopupTimer);
    realityPopupTimer = setTimeout(() => {
      realityPopupTimer = null;
      if (!currentGraph) return;
      const openPopup = document.getElementById("ux-reality-popup");
      if (openPopup && openPopup.classList.contains("is-open")) return;
      const drawer = document.getElementById("ux-checklist-drawer");
      if (drawer && drawer.classList.contains("is-open")) return;
      const r4 = document.getElementById("ux-r4-drawer");
      if (r4 && r4.classList.contains("is-open")) return;
      const hit = evaluateRealityTrigger(getTrack(), currentGraph);
      if (hit) showRealityPopup(hit.variant, hit);
    }, typeof delayMs === "number" ? delayMs : 900);
  }

  function refreshAll() {
    if (!currentGraph) return;
    updateTriggerButton(currentGraph);
    const drawer = document.getElementById("ux-checklist-drawer");
    if (drawer && drawer.classList.contains("is-open")) {
      renderDrawer();
    } else {
      scheduleRealityCheck(1000);
    }
  }

  // Delegated opener for inline "هل أنت تائه؟ ابدأ بالمهام" callouts
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open-checklist]");
    if (!opener) return;
    e.preventDefault();
    openDrawer();
  });

  async function boot() {
    if (!window.WebSecState) return;
    currentGraph = await S().loadCourseGraph();
    if (!currentGraph) return;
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
    showRealityReminder: (idx) => {
      if (!currentGraph) return;
      const st = S().getState();
      const prog = computeProgress(getTasksForTrack(getTrack(), currentGraph), getTrack(), st);
      const v = typeof idx === "number" ? idx : stageToRealityVariant(prog.remaining[0] || null);
      showRealityPopup(v, { doneCount: prog.doneCount, gateKey: null });
    },
  };

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(boot);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
