---
id: LSN-048
title: XSS Output Contexts and Defensive WAF Concepts
level: 2
module: MOD-04
prereqs: [LSN-018, LSN-045]
concepts: [xss-contexts, output-encoding, waf-concepts, defense-in-depth, canonicalization, parser-differential]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021, SRC-0025, SRC-0030, SRC-0031, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-048`: سياقات `XSS` المتقدمة ومفاهيم `WAF` الدفاعية

بعد هذا الدرس ستستطيع التمييز بين **السياقات الخمسة الدقيقة لإخراج البيانات** (`HTML`, `Attribute`, `JavaScript`, `URL`, `CSS`) وتطبيق القاعدة الدقيقة لكل منها، وفهم **مفاهيم عمل جدار تطبيقات الويب (`WAF`)** ولماذا لا يُعدّ الـ `WAF` بديلًا عن إصلاح الكود الجذري (بسبب تباين المحللات والترميز وسلاسل السياق).

## الهدف التعليمي

كثيرًا ما يُطلب منك أثناء مراجعة الكود أو إعادة الاختبار (`Retest`) تقييم إصلاح يقول: "وضعنا قاعدة في الـ `WAF` لمنع `<script>` فأغلقت ثغرة `XSS`!". فهمك لسياقات `XSS` ولمحدودية الـ `WAF` المعمارية يجعلك تقيّم مثل هذه الإصلاحات بدقة وتقدّم توصيات جذرية موثوقة.

## المتطلبات

- إتمام [LSN-018](../../L1_core-web-vulns/L1-06_xss/lesson.md) و[LSN-045](../L2-17_csp-evaluation/lesson.md).

## الشرح النظري

### 1. السياقات الخمسة لإخراج البيانات (`OWASP`, `SRC-0030`)

| السياق | مثال الإدراج | ماذا يجب فعله جذريًا؟ | خطأ شائع |
|---|---|---|---|
| **1. `HTML Body`** | `<p>{data}</p>` | `HTML Entity Encoding` (`<`, `>`, `&`, `"`, `'`) أو `textContent` | استخدام `innerHTML` |
| **2. `HTML Attribute`** | `<input value="{data}">` | وضع علامات اقتباس مزدوجة **دائمًا** + `Attribute Encoding` | ترك السمة بلا اقتباس مثل `value={data}` |
| **3. `URL` داخل `href`/`src`** | `<a href="{data}">` | التحقق من **البروتوكول (`http:`/`https:`)** أولًا ثم `URL Encoding` للمعاملات فقط | الاكتفاء بـ `HTML Encoding` وحده |
| **4. `JavaScript Context`** | `const x = "{data}";` | **تجنب الإدراج داخل `<script>` أصلًا**؛ مرّر البيانات في `<script type="application/json">` أو `data-*` واقرأها بـ `JSON.parse`/`textContent` | استخدام `HTML Encoding` وحده داخل سلسلة `JS` |
| **5. `CSS Context`** | `style="color:{data}"` | قائمة بيضاء صارمة للقيم المسموحة (مثل `#rrggbb`) | قبول نصوص حرة داخل `style` |

```mermaid
flowchart LR
    D["مدخل غير موثوق"] --> W["WAF (طبقة حافة تعتمد تواقيع/قواعد)"]
    W -->|"تباين تحليل أو سياق غير مغطى"| A["خادم التطبيق / المتصفح"]
    A --> FIX{"هل طُبّق الترميز السياقي الدقيق؟"}
    FIX -->|نعم| SAFE["يُعامَل المدخل كبيانات خام آمنة"]
    FIX -->|لا| VULN["XSS قائمة رغم وجود WAF!"]
```

### 2. لماذا لا يغني الـ `WAF` عن إصلاح الكود الجذري؟

| سبب محدودية الـ `WAF` | التفسير المعماري |
|---|---|
| **1. غياب سياق الإخراج الفعلي** | لا يرى الـ `WAF` دائمًا هل سيُدرَج المدخل داخل `HTML` أم `Attribute` أم `JSON` أم `JS` داخل المتصفح |
| **2. تباين المحللات (`Parser Differentials`)** | المتصفح أكثر تسامحًا من قواعد `Regex` في الـ `WAF` عند تفسير بنية `HTML` وترميزاتها |
| **3. انعدام الرؤية لـ `DOM-Based XSS`** | البيانات القادمة من `location.hash` أو `postMessage` أو `localStorage` **لا تمرّ عبر الـ `WAF` أصلًا!** |
| **4. الكسر الوظيفي والإيجابيات الكاذبة** | حظر رموز عادية أو كلمات تقنية يعطّل المستخدمين الشرعيين (مثل منتديات البرمجة!) |
| **5. إمكانية الوصول المباشر للـ `Origin`** | إذا أمكن تجاوز عنوان الـ `CDN`/`WAF` والوصول لعنوان الخادم الأصلي، تسقط كل قواعد الحافة دفعة واحدة |

### 3. الدور الصحيح والمحترم للـ `WAF` (`Defense in Depth`)

رغم أنه **ليس** إصلاحًا جذريًا، يؤدي الـ `WAF` دورًا مفيدًا كـ **`Virtual Patching` مؤقت** لحماية ثغرة معروفة أثناء إعداد الإصلاح الحقيقي، ولرصد الأنماط الآلية الصاخبة وإبطائها.

### 3.1 مقارنة موجزة: الإصلاح الجذري مقابل `Virtual Patching` بالـ `WAF`

| المعيار | الإصلاح الجذري بالكود | `Virtual Patching` عبر `WAF` |
|---|---|---|
| موقع التنفيذ | داخل دالة التطبيق/القالب/المتصفح | عند حافة الشبكة قبل الخادم |
| تغطية `DOM-Based XSS` | كاملة (`textContent` / تنقية) | **منعدمة** (البيانات لا تمر بالـ `WAF`) |
| الاستمرارية في `Retest` | يُغلق التقرير نهائيًا (`Resolved`) | تخفيف مؤقت فقط حتى يصدر إصلاح الكود |

## كيف تعمل الميزة طبيعيًا؟

يتبع التطبيق السليم مبدأ فصل البيانات عن الشيفرة: يستخدم `Auto-Escaping` وفق السياق، يضع البيانات الموجهة لـ `JavaScript` في سمات `data-*` أو `JSON` مع `textContent`، يفرض `CSP` حديثة (`nonce`), ويبقي `WAF` فقط كطبقة رصد وتخفيف إضافية لا كبديل عن تصحيح الكود الجذري.

## موضع الخلل وسببه

1. افتراض أن `WAF` أمام التطبيق يجعل ترميز المخرجات غير ضروري.
2. استخدام ترميز `HTML` في سياق `JavaScript` أو `URL` (تطابق سياقي خاطئ).
3. تمرير `DOM-XSS` دون أن يراها أي جدار حماية شبكي.

## سيناريو واقعي (مفاهيمي)

عند إعادة اختبار (`Retest`) ثغرة `XSS` داخل سمة `JavaScript` (`const user = "...";`)، أعلن الفريق إغلاقها بعد إضافة قاعدة `WAF` تحظر وسم `<script>`! لكن المراجعة المعمارية السليمة توضح فورًا أن المشكلة داخل سياق `JavaScript` لا تحتاج وسم `<script>` أصلًا، كما أن القاعدة لا تعالج الكود الجذري. الإصلاح الصحيح: نقل القيمة إلى سمة `data-user` (أو عنصر `JSON` مشفر) وقراءتها في `JS` عبر `dataset`/`JSON.parse`.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- استخدم `Canary` غير تنفيذي لرصد السياق الدقيق (`HTML`, `Attribute`, `JS`, `URL`) داخل استجابة المختبر.
- إذا واجهت حظر `WAF` أثناء اختبار مصرح به، **لا تحاول إرسال حمولات صاخبة قد تعطل حسابك أو تخالف `ROE`**؛ في مراجعة الكود أو إعادة الاختبار يكفي تقييم وجود الترميز السياقي الصحيح بالخادم لإثبات أن `WAF` وحده ليس إصلاحًا جذريًا.

## خطوات التطبيق العملية وسير عمل الهروب من السياقات (`LAB-014` — `PortSwigger`)

1. **جدول الخروج من السياق القياسي (للمختبرات المصرح بها في `PortSwigger`):**

| السياق المرصود حول الـ `Canary` | مثال حمولة هروب نظيفة داخل المختبر | لماذا تتجاوز الفلتر البسيط؟ |
|---|---|---|
| **`HTML Body`** (حظر `<script>`) | `<img src=1 onerror=alert(1)>` أو `<svg/onload=alert(1)>` | لا تستخدم `<script>` وتستبدل المسافة بـ `/` |
| **`HTML Attribute`** (اقتباس مزدوج) | `" autofocus onfocus=alert(1) x="` | تهرب من `value="..."` وتُنفذ دون نقر عبر `autofocus` |
| **`JS String`** (مقتطف داخل `<script>`) | `'-alert(1)-'` أو `</script><script>alert(1)</script>` | الأول يظل داخل `JS`؛ الثاني يغلق وسم `<script>` في محلل `HTML` أولًا! |
| **`JS Template Literal`** (`` `Hello ${x}` ``) | `${alert(1)}` | لا يحتاج `'` أو `"` أو `<` أو `>` إطلاقًا! |
| **`href` / `URL`** | `javascript:alert(1)` أو `&#106;avascript:alert(1)` | يُفك `HTML entity` داخل `href` قبل تمرير البروتوكول |
| **`SVG` / `mXSS` (تباين محللات)** | `<svg><animatetransform onbegin=alert(1)>` | وسوم غير تقليدية يغفل عنها فلتر القائمة السوداء |

2. **سير عمل `Intruder` الهادئ داخل مختبر `Reflected XSS into HTML context with most tags and attributes blocked`:**
   - أدخل `<§tag§>` في `Intruder` بقائمة وسوم `PortSwigger XSS Cheat Sheet` المصغّرة (`body`, `svg`, `img`, `details`, `iframe`, `animatetransform`) ثم افلتر الاستجابات التي تعود بـ **`200`** لا `400` (`Tag is not allowed`).
   - كرّر نفس الفحص لسمات الأحداث: `<body §attr§=1>` لمعرفة الحدث غير المحظور (مثل `onresize`!).
   - نفّذ `PoC` عبر **`Exploit Server`** (مثل `<iframe src="https://LAB/?search=<body onresize=print()>" onload="this.style.width='100px'"></iframe>`).
3. **إضافة `DOM Invader` ووصلة `CSPT`:**
   - استخدم **`DOM Invader`** (`Burp Browser`) لرصد أي انعكاس داخل **`Sinks`** في الـ `DOM` مع تفعيل **Show canary**.
   - تذكّر أن كثيرًا من `XSS` الحديثة في `SPAs` (2026) تُحفَظ عبر **`CSPT` (`Client-Side Path Traversal`)** ثم تُستدعى نقطة `API` من نطاقك/تطبيقك فتعود بـ `HTML` أو `SVG` خام — راجع `REF-004` (`Client-Side / DOM` vertical) لربط السلسلة كاملة!
4. **مزلقة `Triage`:** استخدام `<script>alert(1)</script>` على موقع محمي بـ `WAF` والتبليغ «الـ `WAF` أعاد `403`» ليس دليلًا! وعلى العكس، إذا أثبتَّ `XSS` داخل **`sandboxed iframe`** معزول أو **`Self-XSS`** لا يؤثر على ضحية آخر (دون `CSRF`/`Login CSRF`/سلسلة) فغالبًا يُغلق `Informative` — احرص دومًا على `PoC` يعمل تلقائيًا (`Zero/One-Click`) ضد حسابك التجريبي الآخر ويوضّح **الأثر** (`cookie`/`fetch /api/me`/`account action`).
5. **تباين `Client-Side` و`WAF` على أهداف `2026`:** تذكّر أن **مكتبات `Markdown`/`Mermaid`/`AI Chat`** في تطبيقات `SaaS` (`REF-004` شريحة `12`) لا تمر غالبًا عبر `WAF` عندما تُعرض من `JSON` أو `WebSocket`؛ ابحث عن **حذف `http:`/`javascript:` عبر `Regex` ضعيفة** (مثل `java\tscript:` أو `&#x6a;avascript:`) أو **ترميز مزدوج (`mXSS`)** عند انتقال النص بين منقٍّ قديم و`innerHTML`، واختبر في **`Burp Repeater`** باستخدام `DOM Invader` قبل إضاعة وقتك في تخمين حمولات عمياء ضد `Cloudflare`!

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-014` (`PortSwigger Academy — XSS Contexts`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-20.md](../../../04_solutions/SOL-L2-20.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تعيّن السياق الدقيق وتختار دفاعه الصحيح (لا ترميزًا عشوائيًا موحدًا)، وتفسر 4 أسباب معمارية لعدم كفاية `WAF` كإصلاح نهائي.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| قبول قاعدة `WAF` كإغلاق نهائي في `Retest` | `WAF` تخفيف مؤقت (`Virtual Patch`)؛ الإصلاح النهائي هو الترميز السياقي بالكود |
| إغفال أن `WAF` لا يرى `DOM XSS` (`#hash`, `postMessage`) | تعالَج في `JavaScript` بالمتصفح باستخدام `textContent` والتحقق من `origin` |
| استخدام `HTML Encoding` داخل `<a href="...">` | لا يمنع البروتوكولات الضارة؛ افحص `protocol` (`http:`, `https:`) |

## مصادر مرجعية محققة

- `SRC-0021`: [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0030`: [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبرين على الأقل من **`XSS Contexts/WAF`** في [LAB-014](../../../02_labs/remote/LAB-014/brief.md) (`Solved`) — مثل `Template Literal` و`most tags and attributes blocked` عبر `Intruder` — وحفظ الطلب وكود `Exploit Server` الخام، (2) تمييز `HTML`/`Attr`/`JS`/`Template`/`href` و`DOM Invader`، (3) كتابة تقرير موجز يتجنب `Self-XSS` ويثبت أثرًا فعليًا مع رفض `Virtual Patch` في `Retest` *(الترميز السياقي الدقيق إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
