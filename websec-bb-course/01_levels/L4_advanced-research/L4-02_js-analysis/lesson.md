---
id: LSN-057
title: Deep JavaScript Bundle Analysis (Endpoints, Source Maps, Auth Hints, and DOM Sinks)
level: 4
module: MOD-06
prereqs: [LSN-007, LSN-013, LSN-044]
concepts: [js-analysis, source-maps, webpack, endpoints, secrets-triage, dom-sinks, graphql-queries]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0022, SRC-0026, SRC-0031, SRC-0061, SRC-0062]
status: complete
verified: 2026-12-30
---

# `LSN-057`: تحليل ملفات وحزم `JavaScript` بعمق

بعد هذا الدرس ستستطيع تحليل حزم `JavaScript` المصغرة (`Minified Bundles`) والـ **`Source Maps` (`.js.map`)** إن نُشرت ضمن النطاق، لاستخراج نقاط نهاية `API` المخفية، والـ `GraphQL Operations`، ومعاملات الطلبات، ومواضع `postMessage`/`DOM Sinks`، مع فرز المفاتيح والأسرار المكتشفة بمهنية دون الوقوع في الإيجابيات الكاذبة.

## الهدف التعليمي

في تطبيقات `SPA` الحديثة (`React`, `Vue`, `Angular`, `Next.js`)، يعيش جزء ضخم من خريطة التطبيق—مسارات `v1`/`admin`، أسماء أدوار، أسماء معاملات غير مستخدمة في شاشتك العادية، وقواعد `postMessage`—داخل ملفات `JS` العامة التي نزّلها متصفحك بالفعل. إتقان تحليلها سلميًا ويدويًا من أعلى مهارات باحث الويب و`API` عائدًا وجودةً.

## المتطلبات

- إتمام [LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md) و[LSN-013](../../L1_core-web-vulns/L1-01_lab-recon/lesson.md) و[LSN-044](../../L2_advanced-web/L2-16_postmessage/lesson.md).

## الشرح النظري

### 1. أربع طبقات لاستكشاف حزم `JavaScript`

```mermaid
flowchart LR
    B["حزمة JS محمّلة بالمتصفح"] --> L1["1. التنسيق (Pretty Print) + رصد الكتل المتأخرة (Lazy Chunks)"]
    L1 --> L2["2. التحقق من وجود Source Maps (.js.map) إن كانت متاحة"]
    L2 --> L3["3. استخراج المسارات + المعاملات + الأدوار + GraphQL"]
    L3 --> L4["4. تتبع Sinks و postMessage وفرز أي مفاتيح مكتشفة بصدق"]
```

### 2. ما الذي تبحث عنه داخل الحزم؟ (جدول فرز عملي)

| الفئة | أنماط بحث مفيدة | الهدف الأمني |
|---|---|---|
| **مسارات `API` والإصدارات** | `/api/`, `/v1/`, `/v2/`, `/internal`, `/admin`, `/graphql`, `axios.`, `fetch(` | كشف مسارات غير موثقة أو إصدارات قديمة (`API9:2023`) أو نقاط إدارية (`BFLA`) |
| **ميزات وأدوار مخفية** | `isAdmin`, `role ===`, `featureFlag`, `beta`, `export`, `impersonate` | تحديد وظائف تخفيها الواجهة وتحتاج التحقق من فرض `AuthZ` بالخادم |
| **مصادر ومصبات `DOM`** | `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `location.hash`, `URLSearchParams` | اكتشاف مرشحات `DOM-based XSS` و`Open Redirect` |
| **التواصل عبر الأصول** | `addEventListener("message"`, `postMessage(`, `window.open(` | مراجعة `event.origin` و`targetOrigin` (`LSN-044`) |
| **ملفات مجزّأة (`Code Splitting`)** | قائمة `chunk` / `webpack` داخل الملف الرئيسي | الوصول لمسارات صفحات لا تُحمَّل إلا عند زيارة لوحة الإدارة أو الدفع! |

### 3. **`Source Maps` (`.js.map`)** — التقييم المهني الصادق

إذا نُشرت ملفات `.js.map` عن طريق الخطأ في الإنتاج، فإنها تتيح إعادة قراءة الكود الأصلي لـ **الواجهة (`Frontend`)** بأسماء المتغيرات والتعليقات الكاملة. **تنبيه مهم:**
- وجود `.js.map` وحده **ليس ثغرة `High`/`Critical`** في معظم برامج `Bug Bounty` (وغالبًا يُغلق `Informative`/`N/A`)، لأن كود الواجهة عام بطبيعته!
- تصبح **وسيلة بحث ذهبية** لتسهيل اكتشاف ثغرات حقيقية (مثل `DOM XSS`, `postMessage`, `BFLA` أو مسارات داخلية منسية أو تسريب مفاتيح سرية!).

### 4. فرز المفاتيح والإعدادات داخل `JS` (`Secrets Triage`)

| ما وُجد في `JS` | التصنيف الصحيح غالبًا | ما الخطوة الآمنة؟ |
|---|---|---|
| `PUBLIC_DSN`, `GA_ID`, مفتاح خرائط عام مقيّد بـ `Origin` | **`Informative` / `N/A`** (مصمم ليكون عامًا) | لا تبلّغ عنه كخلل حرج؛ تجاهله أو وثّقه كملاحظة استطلاع |
| مسارات `env` مثل `dev-api.example.invalid` | مرشح استطلاع (إن كان `In-Scope`) | تحقق من سياسة `Scope` قبل أي زيارة |
| مفتاح خاص/سري (`sk_live_`, مفتاح سحابة، رمز وصول `DB`/بريد) | **ثغرة حقيقية (`High`/`Critical`)** | **لا تستخدمه!** أبلغ عنه فورًا بموقعه مع تنقيح قيمته (`<REDACTED>`) |

## كيف تعمل الميزة طبيعيًا؟

في تطبيق `SPA` سليم ومحصّن، تُبنى حزمة الإنتاج دون نشر `.js.map` للعموم (تُحفظ فقط في أداة تتبع الأخطاء الخاصة بالفريق)، ولا تحوي أي مفاتيح سرية، وتستند جميع قرارات الصلاحيات فيها إلى خادم يفرض `AuthZ` لا إلى متغيرات `isAdmin` في `JS`.

## موضع الخلل وسببه

1. حقن أسرار خادم (`Server Secrets`) بالخطأ ضمن متغيرات بناء الواجهة (مثل بادئة `NEXT_PUBLIC_` أو `VITE_`).
2. نسيان مسارات `v1`/الإدارة القديمة داخل حزم `JS` دون إزالتها أو حمايتها بالخادم.
3. الاعتماد على `Code Splitting` أو تصغير الكود (`Minification`) لإخفاء مسارات حساسة (`Security by Obscurity`).

## سيناريو واقعي (مفاهيمي)

أثناء تحليل `main.js` لتطبيق `SaaS` في مختبر مصرح به، عثر باحث على مرجع لحزمة فرعية باسم `admin-chunk.89ab.js` لا تُحمّل للمستخدم العادي، فراجعها واستخلص منها نقطة `POST /api/v1/admin/audit-download`، ليكتشف لاحقًا بالاختبار الهادئ أن الواجهة كانت تخفي الرابط فقط بينما نسي الخادم التحقق من دور `admin` (`BFLA` — `LSN-051`).

## طرق الاكتشاف (المصرح بها)

- استخدم `DevTools -> Sources` (`Ctrl+Shift+F`) و`Burp/Caido HTTP History` لحفظ ملفات `JS` الخاصة بالأصل `In-Scope` فقط ومحليًا.
- استخدم `grep -rnE` محليًا (`LSN-005`) على الملفات المحفوظة للبحث عن المسارات والـ `Sinks` و`postMessage`.
- **تذكّر `OPSEC`:** احفظ نسخ التحليل محليًا فقط ولا ترفع ملفات برامج خاصة لأي منصة خارجية أو مستودع عام.

## خطوات التطبيق العملية

1. خذ مجلد `JS` لتطبيق محلي (مثل `Juice Shop` أو ملف تدريبي) واستخرج منه كل المسارات التي تبدأ بـ `/api/` أو `/rest/`.
2. ابحث عن `postMessage` و`innerHTML` و`localStorage` وقارنها بقائمة التحقق في [LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md).
3. أنشئ جدولًا صغيرًا يفصل بين المسارات العامة المقصودة، والمسارات الإدارية أو القديمة، والأسرار الظاهرية التي تحتاج تحققًا من صلاحيتها قبل أي تصعيد في التقرير.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-015` (تمارين تحليل `JS` في `TryHackMe` و`Juice Shop` محليًا عند تشغيل `Docker` — `SRC-0064`, `SRC-0065`).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L4-02.md](../../../04_solutions/SOL-L4-02.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تستخلص نقاط `API` والـ `Sinks` من حزمة مصغرة، وتميز `Source Maps` والمفاتيح العامة عن الثغرات الفعلية، وتلتزم بعدم استخدام أي مفتاح سري حي يُعثر عليه.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن وجود `.js.map` وحده كثغرة `High` | غالبًا `Informative`/`N/A`؛ القيمة الحقيقية هي ما تكشفه داخلها من ثغرات فعلية |
| التبليغ عن `VITE_PUBLIC_...` أو مفتاح تحليلات عام | فرّق بين العام المقصود والخاص السري قبل الإبلاغ |
| قراءة الحزمة الرئيسية فقط ونسيان الـ `Lazy Chunks` | كثير من المسارات الإدارية والمالية توجد في حزم مؤجلة التحميل |

## مصادر مرجعية محققة

- `SRC-0022`: [MDN — Window.postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage).
- `SRC-0026`: [OWASP WSTG](https://owasp.org/projects/web-security-testing-guide).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).
- `SRC-0061`: [Burp Suite Documentation](https://portswigger.net/burp/documentation).
- `SRC-0062`: [Caido Target & Scope Documentation](https://docs.caido.io/burp-suite/core/target-and-scope.html).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تطبيق استراتيجية فرز حزمة `JS` من 4 خطوات، (2) فرز `Source Maps` والمفاتيح العامة مقابل الأسرار الحقيقية بصدق، (3) استخلاص 3 فرضيات أمنية من مقتطف `JS`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
