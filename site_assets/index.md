---
title: الرئيسية — مسار أمن تطبيقات الويب و Bug Bounty
hide:
  - navigation
  - toc
---

# مسار أمن تطبيقات الويب و`Bug Bounty` (`web-app-sec`)

<div id="ux-resume-slot"></div>

<div class="ux-lost-banner">
  <span class="ux-lost-text"><strong>هل أنت تائه؟ ابدأ بالمهام</strong> — قائمة متدرجة منفصلة لكل مسار تقودك خطوة بخطوة (5 مهام ظاهرة فقط، تُفتح بالترتيب).</span>
  <button type="button" class="md-button md-button--primary" data-open-checklist="true">ابدأ بالمهام الآن ←</button>
</div>

منصة تعلم ذاتية عربية متكاملة تنقلك من الصفر العملي في أساسيات الويب وحتى العمل المنهجي المستقل على برامج الإفصاح المصرح بها (`VDP` و`Bug Bounty`) — تضم **7 مستويات (`L0`–`L6`)**، **78 درسًا**، **20 مختبرًا**، **9 اختبارات وحدات**، **6 بوابات عملية**، **3 مشاريع تخرج**، إضافةً إلى **دليل قنوات يوتيوب المتخصصة**.

!!! warning "تنبيه السلامة والتصريح"
    جميع الدروس والمختبرات مخصصة للتدريب **المصرح به فقط** (`localhost` عبر `Docker` على جهازك، أو `PortSwigger Academy` / `TryHackMe`، أو برامج `VDP`/`Bug Bounty` ذات `Scope` واضح). يُحظر اختبار أي نظام دون تصريح مكتوب.

---

!!! tip "وضعان للدراسة — اختر طريقتك (أو بدّل بينهما بالزر الجانبي في أي صفحة)"
    - **المسار المنهجي:** ابدأ من `DIAG-01` ثم `L0` إلى `L6` بالترتيب.
    - **المسار الواقعي (`90 يومًا`):** طبّق ← افشل ← اقرأ (مصفوفة بلا حرق عناوين + مؤقت `45/10/5` + مقياس أسبوعي + بوابة `Scope/OPSEC`).

[:material-compass-outline: افتح المسار الواقعي (90 يومًا)](realistic/index.md){ .md-button .md-button--primary } [:material-book-open-variant: ابدأ المسار المنهجي (`LSN-001`)](websec-bb-course/01_levels/L0_foundations/L0-01_http-https/lesson.md){ .md-button } [:material-help-circle-outline: أعد الجولة التعريفية](#){ .md-button .wt-start-tour }

---

## ابدأ رحلتك الآن

<div class="grid cards" markdown>

-   :material-rocket-launch:{ .lg .middle } **ابدأ من هنا**

    ---

    افهم طريقة الدراسة، شروط السلامة، وأول 30 دقيقة لك في الكورس.

    [:octicons-arrow-left-24: افتح دليل البداية](websec-bb-course/00_START_HERE.md)

-   :material-map-outline:{ .lg .middle } **خريطة الكورس (`L0`–`L6`)**

    ---

    تعرّف على تسلسل المستويات السبعة والوحدات التسع وبوابات الانتقال.

    [:octicons-arrow-left-24: استعرض الخريطة](websec-bb-course/COURSE_MAP.md)

-   :material-clipboard-check-outline:{ .lg .middle } **التقييم التشخيصي (`DIAG-01`)**

    ---

    حدّد مستواك الحالي لتعرف إن كنت بحاجة لمراجعة كل `L0` أم بعض دروسه فقط.

    [:octicons-arrow-left-24: ابدأ التشخيص](websec-bb-course/03_assessments/diagnostic/DIAG-01.md)

-   :material-trophy-outline:{ .lg .middle } **معيار التخرج (`Rubric 0–18`)**

    ---

    لا تخرج بمجرد القراءة: البوابات الست + `CAP-01..03` + `Portfolio` من 6 تقارير.

    [:octicons-arrow-left-24: اطّلع على المعيار](websec-bb-course/GRADUATION_STANDARD.md)

</div>

---

## خريطة المستويات السبعة (`78` درسًا)

<div class="grid cards" markdown>

-   **`L0` — الأساسيات (`12` درسًا)**

    `HTTP/HTTPS`, بنية الويب, `DOM`, `Cookies`, `Linux`, الشبكات, `JS`, `Backend`, `Burp/Caido`, قراءة الكود.

    [:octicons-arrow-left-24: دخول `L0`](websec-bb-course/01_levels/L0_foundations/_module.md)

-   **`L1` — ثغرات الويب الأساسية (`16` درسًا)**

    المصادقة، الجلسات و`JWT`، `IDOR`، الحقن (`SQLi`/`XSS`/`SSTI`/`Cmd`/`NoSQL`)، الملفات، `CSRF`، `CORS`، `SSRF`.

    [:octicons-arrow-left-24: دخول `L1`](websec-bb-course/01_levels/L1_core-web-vulns/_module.md)

-   **`L2` — ثغرات الويب المتقدمة (`20` درسًا)**

    `Business Logic`, `Race Conditions`, `XXE`, `Smuggling`, `Cache`, `WebSockets`, `GraphQL`, `OAuth`, `SAML`, `CSP`.

    [:octicons-arrow-left-24: دخول `L2`](websec-bb-course/01_levels/L2_advanced-web/_module.md)

-   **`L3` — أمن واجهات `API` (`7` دروس)**

    `REST/OpenAPI`, `Mass Assignment`, `BOLA/BFLA`, حدود المعدل، مصادقة `API`, `GraphQL` المتقدم، و`gRPC`.

    [:octicons-arrow-left-24: دخول `L3`](websec-bb-course/01_levels/L3_api-security/_module.md)

-   **`L4` — البحث والاستطلاع المتقدم (`8` دروس)**

    اكتشاف الأصول، تحليل `JS`، تعدين المعاملات، `Response Diffing`، السلاسل، `PoC` آمن، والاختبار بمساعدة الكود.

    [:octicons-arrow-left-24: دخول `L4`](websec-bb-course/01_levels/L4_advanced-research/_module.md)

-   **`L5` — عمليات `Bug Bounty` (`12` درسًا)**

    المنصات، `Scope/ROE`، `VDP`، اختيار البرامج، `Duplicate`، `Triage`، `CVSS/VRT`، التقارير، الاقتصاد الواقعي، و`OPSEC`.

    [:octicons-arrow-left-24: دخول `L5`](websec-bb-course/01_levels/L5_bb-operations/_module.md)

-   **`L6` — مشاريع التخرج (`CAP-01..03`)**

    مراجعة كود مصدري + هدف `RelayDesk` المحلي (`12` مكوّنًا / `≥ 10` عائلات / سلسلة عيبَين) + `CAP-03` (`1 برنامج، 2 ميزة، 30+ ساعة، ≥ 1 خلل حي مقبول`).

    [:octicons-arrow-left-24: دخول `L6`](websec-bb-course/01_levels/L6_capstones/_module.md)

-   **المختبرات والقوالب ودليل يوتيوب**

    سجل المختبرات (`20` مختبرًا)، القوالب الستة الجاهزة، ودليل البحث المقارن لـ `24` قناة يوتيوب عربية وإنجليزية.

    [:octicons-arrow-left-24: سجل المختبرات](websec-bb-course/02_labs/registry.md) · [:octicons-arrow-left-24: دليل يوتيوب](youtube-guide.md)

</div>

---

## ركائز الصيد الحقيقي المضافة (`Hunting-First`) {: #home-hunting-pillars }

<div class="grid cards" markdown>

-   **التخصصات الـ 12 وحالات الحافة**

    الباحث المتوسط يخسر أمام المتخصص في شريحة واحدة ضيّقة يعرف كل `edge case` فيها أعمق من 99% من المنافسين.

    [:octicons-arrow-left-24: اختر شريحتك](websec-bb-course/07_reference/specializations-and-edge-cases.md)

-   **`2026 Real-World Stack`**

    `Next.js/RSC`, `CVE-2025-29927`, `GraphQL Federation`, `SCIM`, `Passkeys`, `Edge`, و`AI/RAG/MCP`.

    [:octicons-arrow-left-24: ادخل الوحدة](websec-bb-course/06_modern-stack-2026/README.md)

-   **مختبرات «عقلية الباني» وأدوات الصيد**

    4 مشاريع `Build → Attack → Fix` + دليل `Autorize`, `Turbo Intruder`, `Param Miner`, `Collaborator`, و`subfinder → httpx → nuclei`.

    [:octicons-arrow-left-24: الباني](websec-bb-course/02_labs/builder-labs/README.md) · [:octicons-arrow-left-24: Playbook الأدوات](websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.md)

-   **مكتبة 54 تقريرًا + المجتمعات البشرية**

    أنماط حقيقية من `HackerOne Hacktivity`، أمثلة ردود `Triage`، وتحدي `TeamDesk-Noisy` ضد الإنذارات الكاذبة.

    [:octicons-arrow-left-24: التقارير](websec-bb-course/07_reference/disclosed-reports-library.md) · [:octicons-arrow-left-24: المجتمعات](websec-bb-course/06_recon-and-bb/communities-and-peer-review.md) · [:octicons-arrow-left-24: TeamDesk-Noisy](websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.md)

</div>

---

## كيف تنفّذ الكورس عمليًا؟

1. **اقرأ وتعلّم من هذا الموقع** بالترتيب (أو ابدأ من `DIAG-01` لتجاوز ما تتقنه)، واستخدم شريط البحث العلوي للوصول الفوري لأي مصطلح عربي أو إنجليزي.
2. **شغّل المختبرات المحلية على جهازك فقط:** هذا الموقع يستضيف الشرح والمراجع، بينما ملفات `docker-compose.yml` والسكربتات (`reset.sh` و`verify.sh`) داخل مجلد `websec-bb-course/02_labs/local/` تُشغَّل على `Docker Desktop` محليًا عبر `127.0.0.1`.
3. **لا تفتح الحلول قبل المحاولة:** جميع الحلول معزولة داخل قسم `الحلول المعزولة` أسفل القائمة الجانبية ومستبعدة من البحث السريع حتى لا تحرق على نفسك التمارين.
4. **استعمل القوالب والأدلة اليومية:** انسخ `progress-log.md` و`finding-note.md` و`report.md` و`methodology-loop.md` و`budget-tracker.md` إلى ملاحظاتك الخاصة.
5. **توقّعات مالية واقعية:** هذا الكورس لا يعد بدخل سريع أو مضمون؛ اقرأ [اقتصاديات Bug Bounty الواقعية ومسار الجسر](websec-bb-course/06_recon-and-bb/economics-and-bridge-path.md) قبل التخطيط المالي.

[:material-github: عرض المستودع على GitHub](https://github.com/abdarrahman-gamal/web-app-sec){ .md-button } [:material-compass-outline: افتح المسار الواقعي](realistic/index.md){ .md-button } [:material-book-open-variant: ابدأ الدرس الأول (`LSN-001`)](websec-bb-course/01_levels/L0_foundations/L0-01_http-https/lesson.md){ .md-button .md-button--primary }
